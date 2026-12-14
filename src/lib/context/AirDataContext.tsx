'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AQICalculationResult, WeatherData, HourlyForecastItem, EnvironmentalReadingStatus } from '../../types/air';
import { useProfile } from './ProfileContext';
import { fetchLiveAirQuality, createUnavailableAirQualityResult, createDemonstrationSample } from '../services/open-meteo';
import { isValidCoordinate } from '../environmental-data/selectors';

export function deriveReadingStatus(
  isLoading: boolean,
  aqiResult: AQICalculationResult | null,
  isDemonstrationData: boolean
): EnvironmentalReadingStatus {
  if (isLoading && !aqiResult) return 'loading';
  if (isDemonstrationData || aqiResult?.isDemonstrationData || aqiResult?.sourceType === 'DEMONSTRATION') {
    return 'demo';
  }
  if (!aqiResult || aqiResult.sourceType === 'UNAVAILABLE' || aqiResult.aqi === null) {
    return 'unavailable';
  }
  if (aqiResult.freshnessStatus === 'STALE' || aqiResult.isCached) {
    return 'stale';
  }
  if (aqiResult.sourceType === 'ATMOSPHERIC_MODEL_GRID' || aqiResult.qualityStatus === 'ESTIMATED') {
    return 'modeled';
  }
  return 'live';
}

interface CachedLocationSnapshot {
  aqiResult: AQICalculationResult;
  weather: WeatherData | null;
  hourly: HourlyForecastItem[];
  retrievedAt: string;
}

/**
 * Headless Air Data Coordinator:
 * Manages asynchronous request lifecycles, abort signals, sequence ordering,
 * per-location last-known stale cache, and truthful unavailable states.
 */
export class AirDataCoordinator {
  private abortController: AbortController | null = null;
  private currentSequence: number = 0;
  private lastKnownByLocation = new Map<string, CachedLocationSnapshot>();

  private getLocationKey(lat: number, lon: number): string {
    return `${lat.toFixed(4)},${lon.toFixed(4)}`;
  }

  public async fetchForLocation(
    lat: number,
    lon: number,
    name: string,
    fetcher: (lat: number, lon: number, name: string, signal?: AbortSignal) => Promise<{
      aqiResult: AQICalculationResult;
      weather: WeatherData | null;
      hourly: HourlyForecastItem[];
      isFallback: boolean;
      error?: string;
    }> = fetchLiveAirQuality
  ): Promise<{
    state: {
      aqiResult: AQICalculationResult;
      weather: WeatherData | null;
      hourly: HourlyForecastItem[];
      isDemonstrationData: boolean;
      error: string | null;
      lastSuccessfulRefreshAt: string | null;
    } | null;
    isStale: boolean;
  }> {
    if (this.abortController) {
      this.abortController.abort();
    }
    const abortCtrl = new AbortController();
    this.abortController = abortCtrl;
    const seq = ++this.currentSequence;
    const locKey = this.getLocationKey(lat, lon);

    const buildUnavailableOrStale = (unavailableResult: AQICalculationResult, reason: string) => {
      const cached = this.lastKnownByLocation.get(locKey);
      if (cached) {
        return {
          state: {
            aqiResult: {
              ...cached.aqiResult,
              freshnessStatus: 'STALE' as const,
              isCached: true,
            },
            weather: cached.weather,
            hourly: cached.hourly,
            isDemonstrationData: false,
            error: `Unable to refresh right now. Showing last known reading from earlier; it may no longer represent current conditions.`,
            lastSuccessfulRefreshAt: cached.retrievedAt,
          },
          isStale: false,
        };
      }

      return {
        state: {
          aqiResult: unavailableResult,
          weather: null,
          hourly: [],
          isDemonstrationData: false,
          error: reason,
          lastSuccessfulRefreshAt: null,
        },
        isStale: false,
      };
    };

    try {
      const res = await fetcher(lat, lon, name, abortCtrl.signal);
      if (seq !== this.currentSequence) {
        return { state: null, isStale: true };
      }

      if (res.aqiResult.sourceType === 'UNAVAILABLE') {
        return buildUnavailableOrStale(
          res.aqiResult,
          res.error || 'Current reading unavailable: upstream air-quality provider could not be reached.'
        );
      }

      const retrievedAt = res.aqiResult.retrievalTime || new Date().toISOString();
      if (res.aqiResult.aqi !== null && !res.aqiResult.isDemonstrationData && !res.isFallback) {
        this.lastKnownByLocation.set(locKey, {
          aqiResult: res.aqiResult,
          weather: res.weather,
          hourly: res.hourly,
          retrievedAt,
        });
      }

      return {
        state: {
          aqiResult: res.aqiResult,
          weather: res.weather,
          hourly: res.hourly,
          isDemonstrationData: res.isFallback || res.aqiResult.isDemonstrationData,
          error: res.isFallback
            ? 'Viewing illustrative demonstration sample (not live).'
            : null,
          lastSuccessfulRefreshAt: res.isFallback ? null : retrievedAt,
        },
        isStale: false,
      };
    } catch (err: unknown) {
      const isAbort =
        abortCtrl.signal.aborted ||
        (err instanceof DOMException && err.name === 'AbortError') ||
        (err instanceof Error && (err.name === 'AbortError' || err.name === 'CanceledError'));

      if (isAbort || seq !== this.currentSequence) {
        return { state: null, isStale: true };
      }

      const reason = 'Current reading unavailable: upstream air-quality provider could not be reached.';
      return buildUnavailableOrStale(
        createUnavailableAirQualityResult(name, lat, lon, reason),
        reason
      );
    }
  }

  public abortCurrent(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    // Invalidate inflight sequence so any outstanding requests treat themselves as stale
    this.currentSequence++;
  }

  public getSequence(): number {
    return this.currentSequence;
  }
}

export interface LocationSearchResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  [key: string]: unknown;
}

interface AirDataContextType {
  aqiResult: AQICalculationResult | null;
  weather: WeatherData | null;
  hourly: HourlyForecastItem[];
  isLoading: boolean;
  isRefreshing: boolean;
  readingStatus: EnvironmentalReadingStatus;
  lastSuccessfulRefreshAt: string | null;
  error: string | null;
  isDemonstrationData: boolean;
  refreshData: () => Promise<void>;
  loadDemoSample: () => void;
  searchLocation: (query: string) => Promise<LocationSearchResult[]>;
  selectLocation: (loc: { name: string; latitude: number; longitude: number; country: string; admin1?: string }) => void;
}

const AirDataContext = createContext<AirDataContextType | undefined>(undefined);

export function AirDataProvider({ children }: { children: React.ReactNode }) {
  const { profile, updateProfile } = useProfile();
  const [aqiResult, setAqiResult] = useState<AQICalculationResult | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [hourly, setHourly] = useState<HourlyForecastItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastSuccessfulRefreshAt, setLastSuccessfulRefreshAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDemonstrationData, setIsDemonstrationData] = useState<boolean>(false);

  const coordinatorRef = useRef<AirDataCoordinator | null>(null);
  const inFlightLocationRef = useRef<string | null>(null);
  const getCoordinator = useCallback(() => {
    if (!coordinatorRef.current) {
      coordinatorRef.current = new AirDataCoordinator();
    }
    return coordinatorRef.current;
  }, []);

  const loadDataForLocation = useCallback(async (lat: number, lon: number, name: string, isManualRefresh = false) => {
    const locKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    if (isManualRefresh && inFlightLocationRef.current === locKey) {
      return;
    }
    inFlightLocationRef.current = locKey;

    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
      setAqiResult(null);
      setWeather(null);
      setHourly([]);
      setIsDemonstrationData(false);
    }
    setError(null);

    const coordinator = getCoordinator();
    const result = await coordinator.fetchForLocation(lat, lon, name);

    if (inFlightLocationRef.current === locKey) {
      inFlightLocationRef.current = null;
    }

    if (result.isStale || !result.state) {
      return;
    }

    setAqiResult(result.state.aqiResult);
    setWeather(result.state.weather);
    setHourly(result.state.hourly);
    setIsDemonstrationData(result.state.isDemonstrationData);
    setError(result.state.error);
    if (result.state.lastSuccessfulRefreshAt) {
      setLastSuccessfulRefreshAt(result.state.lastSuccessfulRefreshAt);
    }
    setIsLoading(false);
    setIsRefreshing(false);
  }, [getCoordinator]);

  useEffect(() => {
    return () => {
      coordinatorRef.current?.abortCurrent();
    };
  }, []);

  useEffect(() => {
    if (isValidCoordinate(profile.location?.latitude, profile.location?.longitude)) {
      queueMicrotask(() => {
        void loadDataForLocation(profile.location.latitude, profile.location.longitude, profile.location.displayName, false);
      });
    }
  }, [profile.location.latitude, profile.location.longitude, profile.location.displayName, loadDataForLocation]);

  const refreshData = useCallback(async () => {
    if (isValidCoordinate(profile.location?.latitude, profile.location?.longitude)) {
      await loadDataForLocation(profile.location.latitude, profile.location.longitude, profile.location.displayName, true);
    }
  }, [profile.location.latitude, profile.location.longitude, profile.location.displayName, loadDataForLocation]);

  const loadDemoSample = useCallback(() => {
    coordinatorRef.current?.abortCurrent();
    const demo = createDemonstrationSample();
    setAqiResult(demo.aqiResult);
    setWeather(demo.weather);
    setHourly(demo.hourly);
    setIsDemonstrationData(true);
    setError('Viewing illustrative demonstration sample (not live local data).');
    setIsLoading(false);
    setIsRefreshing(false);
  }, []);

  const searchLocation = useCallback(async (query: string) => {
    if (!query || query.trim().length < 2) return [];
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`);
      if (!res.ok) return [];
      const json = await res.json();
      return json.results || [];
    } catch (err) {
      console.error('Geocoding search error:', err);
      return [];
    }
  }, []);

  const selectLocation = useCallback((loc: { name: string; latitude: number; longitude: number; country: string; admin1?: string }) => {
    updateProfile({
      location: {
        city: loc.name,
        state: loc.admin1 || '',
        country: loc.country,
        latitude: loc.latitude,
        longitude: loc.longitude,
        displayName: `${loc.name}${loc.admin1 ? `, ${loc.admin1}` : ''}, ${loc.country}`,
        isDetected: false,
      },
    });
  }, [updateProfile]);

  const readingStatus = useMemo(
    () => deriveReadingStatus(isLoading, aqiResult, isDemonstrationData),
    [isLoading, aqiResult, isDemonstrationData]
  );

  const contextValue = useMemo(() => ({
    aqiResult,
    weather,
    hourly,
    isLoading,
    isRefreshing,
    readingStatus,
    lastSuccessfulRefreshAt,
    error,
    isDemonstrationData,
    refreshData,
    loadDemoSample,
    searchLocation,
    selectLocation,
  }), [
    aqiResult,
    weather,
    hourly,
    isLoading,
    isRefreshing,
    readingStatus,
    lastSuccessfulRefreshAt,
    error,
    isDemonstrationData,
    refreshData,
    loadDemoSample,
    searchLocation,
    selectLocation,
  ]);

  return (
    <AirDataContext.Provider value={contextValue}>
      {children}
    </AirDataContext.Provider>
  );
}

export function useAirData() {
  const context = useContext(AirDataContext);
  if (!context) {
    throw new Error('useAirData must be used within an AirDataProvider');
  }
  return context;
}
