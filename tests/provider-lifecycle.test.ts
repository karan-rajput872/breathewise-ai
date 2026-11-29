import { describe, it, expect, vi } from 'vitest';
import { AirDataCoordinator } from '../src/lib/context/AirDataContext';
import { calculateCPCBAQI } from '../src/lib/aqi/cpcb';
import { WeatherData, RawPollutantData } from '../src/types/air';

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
    expect(res.state!.isDemonstrationData).toBe(true);
    expect(res.state!.error).toContain('synthetic demonstration');
  });

  it('4. strictly attributes synthetic fallback with SYNTHETIC_DEMO, DEMONSTRATION, and undefined canonical ID', async () => {
    const coordinator = new AirDataCoordinator();
    const res = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => {
      throw new Error('503 Service Unavailable');
    });

    expect(res.state!.isDemonstrationData).toBe(true);
    expect(res.state!.aqiResult.sourceType).toBe('DEMONSTRATION');
    expect(res.state!.aqiResult.qualityStatus).toBe('SYNTHETIC_DEMO');
    expect(res.state!.aqiResult.freshnessStatus).toBe('OFFLINE');
    expect(res.state!.aqiResult.canonicalLocationId).toBeUndefined();
    expect(res.state!.aqiResult.observationTime).toBeUndefined();
  });

  it('5. recovers seamlessly from synthetic fallback to live data when connectivity returns', async () => {
    const coordinator = new AirDataCoordinator();

    // 1. Initial Failure -> Demonstration Mode
    const failRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => {
      throw new Error('500 Internal Error');
    });
    expect(failRes.state!.isDemonstrationData).toBe(true);
    expect(failRes.state!.error).not.toBeNull();

    // 2. Recovery -> Live Mode
    const recoverRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => ({
      aqiResult: createMockAqiResult(28.6139, 77.2090, 185),
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));
    expect(recoverRes.isStale).toBe(false);
    expect(recoverRes.state!.isDemonstrationData).toBe(false);
    expect(recoverRes.state!.error).toBeNull();
    expect(recoverRes.state!.aqiResult.canonicalLocationId).toBe('28.6139,77.2090');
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
    expect(errRes.state!.error).toContain('Live sensors temporarily unreachable');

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
});
