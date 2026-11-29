'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AQICalculationResult, WeatherData, HourlyForecastItem } from '../../types/air';
import { useProfile } from './ProfileContext';
import { fetchLiveAirQuality, DEMONSTRATION_AIR_DATA, generateDemonstrationHourly } from '../services/open-meteo';
import { calculateCPCBAQI } from '../aqi/cpcb';
import { isValidCoordinate } from '../environmental-data/selectors';

/**
 * Headless Air Data Coordinator:
 * Manages asynchronous request lifecycles, abort signals, sequence ordering,
 * and reliable fallback activation. Reusable across UI context and integration tests.
 */
export class AirDataCoordinator {
  private abortController: AbortController | null = null;
  private currentSequence: number = 0;

  public async fetchForLocation(
    lat: number,
    lon: number,
    name: string,
    fetcher: (lat: number, lon: number, name: string, signal?: AbortSignal) => Promise<{
      aqiResult: AQICalculationResult;
      weather: WeatherData;
      hourly: HourlyForecastItem[];
      isFallback: boolean;
    }> = fetchLiveAirQuality
  ): Promise<{
    state: {
      aqiResult: AQICalculationResult;
      weather: WeatherData;
      hourly: HourlyForecastItem[];
      isDemonstrationData: boolean;
      error: string | null;
    } | null;
    isStale: boolean;
  }> {
    if (this.abortController) {
      this.abortController.abort();
    }
    const abortCtrl = new AbortController();
    this.abortController = abortCtrl;
    const seq = ++this.currentSequence;

    try {
      const res = await fetcher(lat, lon, name, abortCtrl.signal);
      if (seq !== this.currentSequence) {
        return { state: null, isStale: true };
      }
      return {
        state: {
          aqiResult: res.aqiResult,
          weather: res.weather,
          hourly: res.hourly,
          isDemonstrationData: res.isFallback,
          error: res.isFallback
            ? 'Live sensors temporarily unreachable. Displaying synthetic demonstration environmental model.'
            : null,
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

      const fallbackResult = calculateCPCBAQI(
        DEMONSTRATION_AIR_DATA.current,
        {
          dataSource: 'Synthetic Planetary Demonstration Model (Non-Live)',
          sourceType: 'DEMONSTRATION',
          qualityStatus: 'SYNTHETIC_DEMO',
          freshnessStatus: 'OFFLINE',
          isDemo: true,
        }
      );
      fallbackResult.canonicalLocationId = undefined;
      fallbackResult.stationOrGridName = 'Simulated Global Reference Model (Offline)';
      fallbackResult.retrievalTime = new Date().toISOString();
      fallbackResult.observationTime = undefined;

      return {
        state: {
          aqiResult: fallbackResult,
          weather: DEMONSTRATION_AIR_DATA.weather,
          hourly: generateDemonstrationHourly(),
          isDemonstrationData: true,
          error: 'Live sensors temporarily unreachable. Displaying synthetic demonstration environmental model.',
        },
        isStale: false,
      };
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
  error: string | null;
  isDemonstrationData: boolean;
  refreshData: () => Promise<void>;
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
  const [error, setError] = useState<string | null>(null);
  const [isDemonstrationData, setIsDemonstrationData] = useState<boolean>(false);

  const coordinatorRef = useRef<AirDataCoordinator | null>(null);
  const getCoordinator = useCallback(() => {
    if (!coordinatorRef.current) {
      coordinatorRef.current = new AirDataCoordinator();
    }
    return coordinatorRef.current;
  }, []);

  const loadDataForLocation = useCallback(async (lat: number, lon: number, name: string) => {
    setIsLoading(true);
    setError(null);

    const coordinator = getCoordinator();
    const result = await coordinator.fetchForLocation(lat, lon, name);

    if (result.isStale || !result.state) {
      return;
    }

    setAqiResult(result.state.aqiResult);
    setWeather(result.state.weather);
    setHourly(result.state.hourly);
    setIsDemonstrationData(result.state.isDemonstrationData);
    setError(result.state.error);
    setIsLoading(false);
  }, [getCoordinator]);

  useEffect(() => {
    return () => {
      coordinatorRef.current?.abortCurrent();
    };
  }, []);

  useEffect(() => {
    if (isValidCoordinate(profile.location?.latitude, profile.location?.longitude)) {
      queueMicrotask(() => {
        void loadDataForLocation(profile.location.latitude, profile.location.longitude, profile.location.displayName);
      });
    }
  }, [profile.location.latitude, profile.location.longitude, profile.location.displayName, loadDataForLocation]);

  const refreshData = useCallback(async () => {
    if (isValidCoordinate(profile.location?.latitude, profile.location?.longitude)) {
      await loadDataForLocation(profile.location.latitude, profile.location.longitude, profile.location.displayName);
    }
  }, [profile.location.latitude, profile.location.longitude, profile.location.displayName, loadDataForLocation]);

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

  const contextValue = useMemo(() => ({
    aqiResult,
    weather,
    hourly,
    isLoading,
    error,
    isDemonstrationData,
    refreshData,
    searchLocation,
    selectLocation,
  }), [
    aqiResult,
    weather,
    hourly,
    isLoading,
    error,
    isDemonstrationData,
    refreshData,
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
