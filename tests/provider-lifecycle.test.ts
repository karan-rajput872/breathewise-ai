import { describe, it, expect, vi, afterEach } from 'vitest';
import { AirDataCoordinator, deriveReadingStatus } from '../src/lib/context/AirDataContext';
import { fetchLiveAirQuality, createDemonstrationSample } from '../src/lib/services/open-meteo';
import { calculateCPCBAQI, calculateSubIndex, getCategoryFromAQI } from '../src/lib/aqi/cpcb';
import { WeatherData, RawPollutantData } from '../src/types/air';

/**
 * ARCHITECTURAL TEST BOUNDARY SPECIFICATION:
 * 
 * In this production suite, testing is focused directly on the shared request orchestration
 * controller boundary: `AirDataCoordinator` combined with `fetchLiveAirQuality`.
 * 
 * Note on test runner and React boundary:
 * This project uses React 19 and Vitest in a lightweight Node environment without `@testing-library/react`
 * or `jsdom`. Rather than adding heavyweight or unstable test-rendering dependencies, the tests
 * in this file execute directly against the production coordinator class (`AirDataCoordinator`) and
 * service functions (`fetchLiveAirQuality`) that power `AirDataProvider`.
 * 
 * Tests explicitly exercise:
 * 1. AbortController instantiation, propagation, and DOMException AbortError handling.
 * 2. Monotonic request sequencing and stale response rejection (race condition elimination).
 * 3. Network error handling and graceful fallback transitions.
 * 4. Error isolation ensuring aborted requests do NOT trigger synthetic fallbacks or overwrite active state.
 * 5. Lifecycle termination mimicking unmount via `coordinator.abortCurrent()`.
 */
describe('BreatheWise AI — AirDataProvider & Coordinator Real Request Lifecycle Suite', () => {
  const samplePollutants: RawPollutantData = {
    pm2_5: 180.0,
    pm10: 290.0,
    no2: 55.0,
  };

  const createMockAqiResult = (lat: number, lon: number, aqiVal: number) => {
    const res = calculateCPCBAQI(samplePollutants, {
      dataSource: 'CPCB CAAQMS Terrestrial Station',
      sourceType: 'OFFICIAL_CAAQMS_STATION',
    });
    res.aqi = aqiVal;
    res.canonicalLocationId = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    res.observationTime = '2026-11-29T06:00:00Z';
    return res;
  };

  const mockWeather: WeatherData = {
    temperature: 26,
    apparentTemperature: 27,
    humidity: 50,
    dewPoint: 14.8,
    absoluteHumidity: 12.2,
    vaporPressure: 16.8,
    saturationVaporPressure: 33.6,
    wetBulbTemperature: 19.1,
    condensationRisk: 'Low',
    surfaceThermalMargin: 11.2,
    windSpeed: 12.0,
    windDirection: 270,
    precipitation: 0.0,
    weatherCode: 1,
    conditionText: 'Mainly Clear',
    isStagnantAir: false,
    ventilationIndex: 'Moderate',
  };

  it('1. performs initial valid location loading and dispatches request', async () => {
    const coordinator = new AirDataCoordinator();
    const mockFetcher = vi.fn().mockResolvedValue({
      aqiResult: createMockAqiResult(28.6139, 77.2090, 245),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    });

    const res = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', mockFetcher);
    expect(mockFetcher).toHaveBeenCalledTimes(1);
    expect(mockFetcher).toHaveBeenCalledWith(28.6139, 77.2090, 'New Delhi', expect.any(AbortSignal));
    expect(res.isStale).toBe(false);
    expect(res.state).not.toBeNull();
    expect(res.state!.aqiResult.aqi).toBe(245);
  });

  it('2. verifies live success with valid coordinates', async () => {
    const coordinator = new AirDataCoordinator();
    const res = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => ({
      aqiResult: createMockAqiResult(28.6139, 77.2090, 310),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));

    expect(res.isStale).toBe(false);
    expect(res.state!.isDemonstrationData).toBe(false);
    expect(res.state!.error).toBeNull();
    expect(res.state!.aqiResult.canonicalLocationId).toBe('28.6139,77.2090');
    expect(res.state!.aqiResult.sourceType).toBe('OFFICIAL_CAAQMS_STATION');
  });

  it('3. handles network failure gracefully without throwing uncaught exceptions', async () => {
    const coordinator = new AirDataCoordinator();
    const res = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => {
      throw new Error('Network timeout (DNS lookup failure)');
    });

    expect(res.isStale).toBe(false);
    expect(res.state).not.toBeNull();
    expect(res.state!.isDemonstrationData).toBe(false);
    expect(res.state!.aqiResult.sourceType).toBe('UNAVAILABLE');
    expect(res.state!.aqiResult.aqi).toBeNull();
    expect(res.state!.error).toContain('Current reading unavailable');
  });

  it('4. strictly attributes initial outage as UNAVAILABLE (never auto-substituting demo AQI)', async () => {
    const coordinator = new AirDataCoordinator();
    const res = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => {
      throw new Error('503 Service Unavailable');
    });

    expect(res.state!.isDemonstrationData).toBe(false);
    expect(res.state!.aqiResult.sourceType).toBe('UNAVAILABLE');
    expect(res.state!.aqiResult.aqi).toBeNull();
    expect(res.state!.aqiResult.freshnessStatus).toBe('OFFLINE');
    expect(res.state!.aqiResult.observationTime).toBeUndefined();
  });

  it('5. serves cached STALE reading when a previously succeeded location fails refresh, then recovers', async () => {
    const coordinator = new AirDataCoordinator();

    // 1. Initial Success -> cached
    const okRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => ({
      aqiResult: createMockAqiResult(28.6139, 77.2090, 185),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));
    expect(okRes.state!.aqiResult.aqi).toBe(185);
    expect(okRes.state!.error).toBeNull();

    // 2. Subsequent Refresh Failure -> STALE cached reading (same AQI, explicitly marked STALE)
    const staleRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => {
      throw new Error('500 Internal Error');
    });
    expect(staleRes.state!.isDemonstrationData).toBe(false);
    expect(staleRes.state!.aqiResult.aqi).toBe(185);
    expect(staleRes.state!.aqiResult.freshnessStatus).toBe('STALE');
    expect(staleRes.state!.aqiResult.isCached).toBe(true);
    expect(staleRes.state!.error).toContain('last known reading');

    // 3. Recovery -> Fresh data again
    const recoverRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => ({
      aqiResult: createMockAqiResult(28.6139, 77.2090, 172),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));
    expect(recoverRes.isStale).toBe(false);
    expect(recoverRes.state!.aqiResult.aqi).toBe(172);
    expect(recoverRes.state!.aqiResult.isCached).toBeUndefined();
    expect(recoverRes.state!.error).toBeNull();
  });

  it('6. safely handles rapid Delhi-to-Mumbai location changes and cancels prior in-flight request', async () => {
    const coordinator = new AirDataCoordinator();
    let abortedFirst = false;

    // First request: New Delhi (slow)
    const p1 = coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', (lat, lon, name, signal) => {
      return new Promise((resolve, reject) => {
        signal?.addEventListener('abort', () => {
          abortedFirst = true;
          reject(new DOMException('Aborted', 'AbortError'));
        });
        setTimeout(() => {
          resolve({
            aqiResult: createMockAqiResult(lat, lon, 350),
            weather: mockWeather,
            hourly: [],
            isFallback: false,
          });
        }, 100);
      });
    });

    // Second request: Mumbai (dispatched immediately, fast)
    const p2 = coordinator.fetchForLocation(18.9220, 72.8347, 'Mumbai', async (lat, lon) => ({
      aqiResult: createMockAqiResult(lat, lon, 110),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));

    const [res1, res2] = await Promise.all([p1, p2]);

    expect(abortedFirst).toBe(true);
    expect(res1.isStale).toBe(true);
    expect(res1.state).toBeNull();

    expect(res2.isStale).toBe(false);
    expect(res2.state).not.toBeNull();
    expect(res2.state!.aqiResult.aqi).toBe(110);
    expect(res2.state!.aqiResult.canonicalLocationId).toBe('18.9220,72.8347');
  });

  it('7. drops stale response if an older request finishes after a newer request', async () => {
    const coordinator = new AirDataCoordinator();
    type FetchResult = {
      aqiResult: ReturnType<typeof createMockAqiResult>;
      weather: WeatherData;
      hourly: [];
      isFallback: boolean;
    };
    let resolveOldReq: (val: FetchResult) => void;
    const oldPromise = new Promise<FetchResult>((resolve) => {
      resolveOldReq = resolve;
    });

    // Start request 1 (simulating delay without aborting fetcher)
    const p1 = coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi', () => oldPromise);

    // Start request 2 (completes immediately)
    const p2 = coordinator.fetchForLocation(18.9220, 72.8347, 'Mumbai', async (lat, lon) => ({
      aqiResult: createMockAqiResult(lat, lon, 95),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));

    const res2 = await p2;
    expect(res2.isStale).toBe(false);
    expect(res2.state!.aqiResult.aqi).toBe(95);

    // Old request completes late
    resolveOldReq!({
      aqiResult: createMockAqiResult(28.6139, 77.2090, 400),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    });
    const res1 = await p1;

    // Must be marked stale and return null state to prevent overwriting active UI
    expect(res1.isStale).toBe(true);
    expect(res1.state).toBeNull();
  });

  it('8. does not trigger demonstration fallback when aborting an old request', async () => {
    const coordinator = new AirDataCoordinator();

    const p1 = coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi', (lat, lon, name, signal) => {
      return new Promise((_, reject) => {
        signal?.addEventListener('abort', () => {
          reject(new DOMException('The user aborted a request.', 'AbortError'));
        });
      });
    });

    // Immediately trigger request 2 which aborts request 1
    const p2 = coordinator.fetchForLocation(18.9220, 72.8347, 'Mumbai', async (lat, lon) => ({
      aqiResult: createMockAqiResult(lat, lon, 80),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));

    const [res1, res2] = await Promise.all([p1, p2]);

    expect(res1.isStale).toBe(true);
    expect(res1.state).toBeNull(); // NOT fallback state!
    expect(res2.isStale).toBe(false);
    expect(res2.state!.isDemonstrationData).toBe(false);
  });

  it('9. aborts in-flight request when provider unmounts via abortCurrent()', async () => {
    const coordinator = new AirDataCoordinator();
    let aborted = false;

    const p = coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi', (lat, lon, name, signal) => {
      return new Promise((_, reject) => {
        signal?.addEventListener('abort', () => {
          aborted = true;
          reject(new DOMException('Aborted', 'AbortError'));
        });
      });
    });

    // Simulate component unmount cleanup
    coordinator.abortCurrent();
    const res = await p;

    expect(aborted).toBe(true);
    expect(res.isStale).toBe(true);
    expect(res.state).toBeNull();
  });

  it('10. verifies sequence numbers advance monotonically with every request', () => {
    const coordinator = new AirDataCoordinator();
    expect(coordinator.getSequence()).toBe(0);

    coordinator.fetchForLocation(28.6139, 77.2090, 'A', async () => ({
      aqiResult: createMockAqiResult(28.6139, 77.2090, 100),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));
    expect(coordinator.getSequence()).toBe(1);

    coordinator.fetchForLocation(18.9220, 72.8347, 'B', async () => ({
      aqiResult: createMockAqiResult(18.9220, 72.8347, 100),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));
    expect(coordinator.getSequence()).toBe(2);
  });

  it('11. verifies error state is properly set on non-abort failure and cleared on success', async () => {
    const coordinator = new AirDataCoordinator();

    const errRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi', async () => {
      throw new Error('HTTP 502 Bad Gateway');
    });
    expect(errRes.state!.error).toContain('Current reading unavailable');

    const okRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi', async () => ({
      aqiResult: createMockAqiResult(28.6139, 77.2090, 150),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));
    expect(okRes.state!.error).toBeNull();
  });

  it('12. ensures latest location coordinates and AQI remain synchronized', async () => {
    const coordinator = new AirDataCoordinator();

    const locations = [
      { lat: 28.6139, lon: 77.2090, name: 'Delhi', aqi: 280 },
      { lat: 19.0760, lon: 72.8777, name: 'Mumbai', aqi: 130 },
      { lat: 13.0827, lon: 80.2707, name: 'Chennai', aqi: 75 },
    ];

    for (const loc of locations) {
      const res = await coordinator.fetchForLocation(loc.lat, loc.lon, loc.name, async (lat, lon) => ({
        aqiResult: createMockAqiResult(lat, lon, loc.aqi),
        weather: mockWeather,
        hourly: [],
        isFallback: false,
      }));
      expect(res.state!.aqiResult.aqi).toBe(loc.aqi);
      expect(res.state!.aqiResult.canonicalLocationId).toBe(`${loc.lat.toFixed(4)},${loc.lon.toFixed(4)}`);
    }
  });

  describe('Real Production Request Path & Abort Propagation Suite', () => {
    const mockAqiJson = {
      current: {
        time: '2026-11-29T12:00',
        pm2_5: 78.5,
        pm10: 142.0,
        nitrogen_dioxide: 35.0,
        ozone: 25.0,
        sulphur_dioxide: 10.0,
        carbon_monoxide: 800.0,
      },
      hourly: {
        time: ['2026-11-29T12:00'],
        pm2_5: [78.5],
        pm10: [142.0],
        nitrogen_dioxide: [35.0],
        ozone: [25.0],
      },
    };

    const mockWeatherJson = {
      current: {
        temperature_2m: 24.5,
        relative_humidity_2m: 55,
        dew_point_2m: 15.0,
        apparent_temperature: 25.0,
        precipitation: 0.0,
        weather_code: 1,
        wind_speed_10m: 10.5,
        wind_direction_10m: 280,
      },
      hourly: {
        temperature_2m: [24.5],
        relative_humidity_2m: [55],
        dew_point_2m: [15.0],
        wind_speed_10m: [10.5],
      },
    };

    const createSuccessResponse = (data: unknown) =>
      new Response(JSON.stringify(data), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('13. detects abort inside real fetchLiveAirQuality and rethrows AbortError instead of activating fallback', async () => {
      const abortCtrl = new AbortController();
      const mockFetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        return new Promise((_, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('This operation was aborted', 'AbortError'));
          });
        });
      });
      vi.stubGlobal('fetch', mockFetch);

      const fetchPromise = fetchLiveAirQuality(28.6139, 77.2090, 'Delhi', abortCtrl.signal);
      abortCtrl.abort();

      await expect(fetchPromise).rejects.toThrow();
      try {
        await fetchPromise;
      } catch (err: unknown) {
        expect((err as Error).name).toBe('AbortError');
      }
    });

    it('14. verifies production coordinator with real fetchLiveAirQuality emits no fallback state on abort', async () => {
      const coordinator = new AirDataCoordinator();
      const mockFetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        return new Promise((_, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('This operation was aborted', 'AbortError'));
          });
        });
      });
      vi.stubGlobal('fetch', mockFetch);

      // Start request using production default fetcher (fetchLiveAirQuality)
      const promise = coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi');
      coordinator.abortCurrent();
      const result = await promise;

      expect(result.isStale).toBe(true);
      expect(result.state).toBeNull(); // Crucial: must NOT be fallback state!
    });

    it('15. verifies genuine network failure with real fetchLiveAirQuality returns UNAVAILABLE without fabricating AQI', async () => {
      const coordinator = new AirDataCoordinator();
      const mockFetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch (DNS / Network Unreachable)'));
      vi.stubGlobal('fetch', mockFetch);

      const result = await coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi');

      expect(result.isStale).toBe(false);
      expect(result.state).not.toBeNull();
      expect(result.state!.isDemonstrationData).toBe(false);
      expect(result.state!.aqiResult.sourceType).toBe('UNAVAILABLE');
      expect(result.state!.aqiResult.aqi).toBeNull();
      expect(result.state!.error).toContain('Current reading unavailable');
    });

    it('16. verifies subsequent successful request recovers from unavailable to modeled data', async () => {
      const coordinator = new AirDataCoordinator();

      // Step 1: Initial network failure
      const mockFailFetch = vi.fn().mockRejectedValue(new TypeError('Network Error'));
      vi.stubGlobal('fetch', mockFailFetch);
      const failResult = await coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi');
      expect(failResult.state!.aqiResult.sourceType).toBe('UNAVAILABLE');
      expect(failResult.state!.aqiResult.aqi).toBeNull();

      // Step 2: Connectivity restores
      const mockSuccessFetch = vi.fn().mockImplementation((url: string) => {
        if (url.includes('air-quality')) return Promise.resolve(createSuccessResponse(mockAqiJson));
        return Promise.resolve(createSuccessResponse(mockWeatherJson));
      });
      vi.stubGlobal('fetch', mockSuccessFetch);
      const okResult = await coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi');

      expect(okResult.isStale).toBe(false);
      expect(okResult.state!.isDemonstrationData).toBe(false);
      expect(okResult.state!.error).toBeNull();
      expect(okResult.state!.aqiResult.qualityStatus).toBe('ESTIMATED');
      expect(okResult.state!.aqiResult.standardDisplayName).toContain('Estimated CPCB AQI');
      expect(okResult.state!.aqiResult.canonicalLocationId).toBe('28.6139,77.2090');
    });

    it('17. verifies rapid Delhi-to-Mumbai switching with deferred real fetch responses', async () => {
      const coordinator = new AirDataCoordinator();
      let resolveMumbaiAqi: (res: Response) => void;
      let resolveMumbaiWeather: (res: Response) => void;

      const mumbaiAqiPromise = new Promise<Response>((resolve) => { resolveMumbaiAqi = resolve; });
      const mumbaiWeatherPromise = new Promise<Response>((resolve) => { resolveMumbaiWeather = resolve; });

      const mockFetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        // Delhi request: slow, listens to abort signal
        if (url.includes('latitude=28.6139')) {
          return new Promise((_, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('This operation was aborted', 'AbortError'));
            });
          });
        }
        // Mumbai request: uses deferred promises
        if (url.includes('air-quality')) return mumbaiAqiPromise;
        return mumbaiWeatherPromise;
      });
      vi.stubGlobal('fetch', mockFetch);

      // 1. Dispatch Delhi request (real fetchLiveAirQuality)
      const delhiPromise = coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi');

      // 2. Dispatch Mumbai request immediately (aborts Delhi)
      const mumbaiPromise = coordinator.fetchForLocation(18.9220, 72.8347, 'Mumbai');

      // Resolve Mumbai
      resolveMumbaiAqi!(createSuccessResponse({
        ...mockAqiJson,
        current: { ...mockAqiJson.current, pm2_5: 45.0, pm10: 95.0 },
      }));
      resolveMumbaiWeather!(createSuccessResponse(mockWeatherJson));

      const [delhiResult, mumbaiResult] = await Promise.all([delhiPromise, mumbaiPromise]);

      expect(delhiResult.isStale).toBe(true);
      expect(delhiResult.state).toBeNull(); // Old request dropped, no fallback emitted

      expect(mumbaiResult.isStale).toBe(false);
      expect(mumbaiResult.state).not.toBeNull();
      expect(mumbaiResult.state!.aqiResult.canonicalLocationId).toBe('18.9220,72.8347');
      expect(mumbaiResult.state!.isDemonstrationData).toBe(false);
    });

    it('18. verifies provider request controller state machine: loading and errors belong to latest request only', async () => {
      // NOTE: This test exercises the shared-controller state orchestration model that
      // directly powers AirDataProvider. Rather than rendering a mock React component without jsdom,
      // it verifies that the coordinator's stale-drop and abort lifecycle guarantees that stale
      // responses cannot update state or prematurely clear loading flags.
      const coordinator = new AirDataCoordinator();

      // State store representing AirDataProvider state update semantics
      let isLoading = false;
      let error: string | null = null;
      let aqiResult: unknown = null;

      const loadDataForLocation = async (lat: number, lon: number, name: string) => {
        isLoading = true;
        error = null;

        const result = await coordinator.fetchForLocation(lat, lon, name);
        if (result.isStale || !result.state) {
          // Stale or aborted responses MUST NOT mutate React state or clear loading
          return;
        }

        aqiResult = result.state.aqiResult;
        error = result.state.error;
        isLoading = false;
      };

      // Mock fetch with delay for request 1 (Delhi)
      let resolveDelhi: (res: Response) => void;
      const delhiFetch = new Promise<Response>((resolve) => { resolveDelhi = resolve; });

      const mockFetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (url.includes('latitude=28.6139')) {
          return new Promise((resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'));
            });
            delhiFetch.then(resolve);
          });
        }
        if (url.includes('air-quality')) return Promise.resolve(createSuccessResponse(mockAqiJson));
        return Promise.resolve(createSuccessResponse(mockWeatherJson));
      });
      vi.stubGlobal('fetch', mockFetch);

      // Start Delhi
      const p1 = loadDataForLocation(28.6139, 77.2090, 'Delhi');
      expect(isLoading).toBe(true);

      // Immediately switch to Mumbai
      const p2 = loadDataForLocation(18.9220, 72.8347, 'Mumbai');

      await p2;
      expect(isLoading).toBe(false);
      expect(error).toBeNull();
      expect((aqiResult as { canonicalLocationId?: string })?.canonicalLocationId).toBe('18.9220,72.8347');

      // Delhi finishes afterwards
      resolveDelhi!(createSuccessResponse(mockAqiJson));
      await p1;

      // Must remain Mumbai's data; Delhi must NOT overwrite state or flip loading
      expect(isLoading).toBe(false);
      expect((aqiResult as { canonicalLocationId?: string })?.canonicalLocationId).toBe('18.9220,72.8347');
    });

    it('19. verifies unmount cleanup invalidates sequence and prevents post-unmount updates', async () => {
      const coordinator = new AirDataCoordinator();
      let stateUpdated = false;

      const mockFetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        return new Promise((resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('This operation was aborted', 'AbortError'));
          });
        });
      });
      vi.stubGlobal('fetch', mockFetch);

      const requestPromise = coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi').then((res) => {
        if (!res.isStale && res.state) {
          stateUpdated = true;
        }
        return res;
      });

      // Simulate React unmount
      coordinator.abortCurrent();
      const res = await requestPromise;

      expect(res.isStale).toBe(true);
      expect(stateUpdated).toBe(false);
    });

    it('20. verifies abortCurrent is safe and idempotent across repeated invocations', () => {
      const coordinator = new AirDataCoordinator();
      expect(() => {
        coordinator.abortCurrent();
        coordinator.abortCurrent();
        coordinator.abortCurrent();
      }).not.toThrow();
    });
  });

  describe('Status Discrimination & CPCB Boundary / Rounding Rules', () => {
    it('21. discriminates all 6 environmental reading states cleanly', () => {
      expect(deriveReadingStatus(true, null, false)).toBe('loading');
      expect(deriveReadingStatus(false, null, false)).toBe('unavailable');

      const demo = createDemonstrationSample();
      expect(deriveReadingStatus(false, demo.aqiResult, true)).toBe('demo');
      expect(demo.aqiResult.sourceType).toBe('DEMONSTRATION');

      const modeled = calculateCPCBAQI(samplePollutants, {
        sourceType: 'ATMOSPHERIC_MODEL_GRID',
        qualityStatus: 'ESTIMATED',
        freshnessStatus: 'RECENT',
      });
      expect(deriveReadingStatus(false, modeled, false)).toBe('modeled');
      expect(modeled.standardDisplayName).toContain('Estimated CPCB AQI');

      const stale = { ...modeled, freshnessStatus: 'STALE' as const, isCached: true };
      expect(deriveReadingStatus(false, stale, false)).toBe('stale');

      const live = calculateCPCBAQI(samplePollutants, {
        sourceType: 'OFFICIAL_CAAQMS_STATION',
        qualityStatus: 'VERIFIED',
        freshnessStatus: 'LIVE',
      });
      expect(deriveReadingStatus(false, live, false)).toBe('live');
    });

    it('22. enforces CPCB 2014 category boundaries, rounding, and missing/invalid pollutant rules', () => {
      expect(getCategoryFromAQI(null)).toBe('Insufficient Data');
      expect(getCategoryFromAQI(0)).toBe('Good');
      expect(getCategoryFromAQI(50)).toBe('Good');
      expect(getCategoryFromAQI(51)).toBe('Satisfactory');
      expect(getCategoryFromAQI(100)).toBe('Satisfactory');
      expect(getCategoryFromAQI(101)).toBe('Moderate');
      expect(getCategoryFromAQI(200)).toBe('Moderate');
      expect(getCategoryFromAQI(201)).toBe('Poor');
      expect(getCategoryFromAQI(300)).toBe('Poor');
      expect(getCategoryFromAQI(301)).toBe('Very Poor');
      expect(getCategoryFromAQI(400)).toBe('Very Poor');
      expect(getCategoryFromAQI(401)).toBe('Severe');
      expect(getCategoryFromAQI(500)).toBe('Severe');

      // Invalid / negative / NaN pollutant concentrations return null subIndex
      expect(calculateSubIndex('pm2_5', -5)).toEqual({ subIndex: null, category: null });
      expect(calculateSubIndex('pm2_5', Number.NaN)).toEqual({ subIndex: null, category: null });
      expect(calculateSubIndex('pm2_5', null)).toEqual({ subIndex: null, category: null });

      // Sub-index linear interpolation rounds to nearest integer
      const midPm25 = calculateSubIndex('pm2_5', 45);
      expect(midPm25.subIndex).toBe(75);
      expect(midPm25.category).toBe('Satisfactory');

      // Missing particulate matter or <3 pollutants yields null composite AQI
      const noPm = calculateCPCBAQI({ no2: 40, o3: 50, so2: 20 });
      expect(noPm.aqi).toBeNull();
      expect(noPm.category).toBe('Insufficient Data');

      const twoPollutants = calculateCPCBAQI({ pm2_5: 55, pm10: 90 });
      expect(twoPollutants.aqi).toBeNull();
      expect(twoPollutants.category).toBe('Insufficient Data');
    });
  });
});
