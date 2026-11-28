'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AQICalculationResult, WeatherData, HourlyForecastItem } from '../../types/air';
import { useProfile } from './ProfileContext';
import { fetchLiveAirQuality, DEMONSTRATION_AIR_DATA, generateDemonstrationHourly } from '../services/open-meteo';
import { calculateCPCBAQI } from '../aqi/cpcb';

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

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestSequenceRef = useRef<number>(0);

  const loadDataForLocation = useCallback(async (lat: number, lon: number, name: string) => {
    // 1. Cancel any prior in-flight fetch to eliminate race conditions
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const currentSequence = ++requestSequenceRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetchLiveAirQuality(lat, lon, name, abortController.signal);

      // If a newer request was dispatched while this was pending, drop stale response
      if (currentSequence !== requestSequenceRef.current) {
        return;
      }

      setAqiResult(res.aqiResult);
      setWeather(res.weather);
      setHourly(res.hourly);
      setIsDemonstrationData(res.isFallback);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (currentSequence !== requestSequenceRef.current) {
        return;
      }
      console.error('Error fetching live air data, falling back to demonstration state:', err);
      const fallbackResult = calculateCPCBAQI(
        DEMONSTRATION_AIR_DATA.current,
        {
          dataSource: 'Synthetic Planetary Demonstration Model (Non-Live)',
          sourceType: 'UNAVAILABLE',
          qualityStatus: 'CALIBRATED_FALLBACK',
          freshnessStatus: 'OFFLINE',
          isDemo: true,
        }
      );
      // Strictly do not attribute demo readings to the real-world requested coordinates
      fallbackResult.canonicalLocationId = undefined;
      fallbackResult.stationOrGridName = 'Simulated Global Reference Model (Offline)';
      fallbackResult.retrievalTime = new Date().toISOString();
      fallbackResult.observationTime = undefined;
      setAqiResult(fallbackResult);
      setWeather(DEMONSTRATION_AIR_DATA.weather);
      setHourly(generateDemonstrationHourly());
      setIsDemonstrationData(true);
      setError('Live sensors temporarily unreachable. Displaying synthetic demonstration environmental model.');
    } finally {
      if (currentSequence === requestSequenceRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (profile.location?.latitude && profile.location?.longitude) {
      queueMicrotask(() => {
        void loadDataForLocation(profile.location.latitude, profile.location.longitude, profile.location.displayName);
      });
    }
  }, [profile.location.latitude, profile.location.longitude, profile.location.displayName, loadDataForLocation]);

  const refreshData = useCallback(async () => {
    if (profile.location?.latitude && profile.location?.longitude) {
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
