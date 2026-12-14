import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchLiveAirQuality, interpretWeatherCode } from '../src/lib/services/open-meteo';

describe('BreatheWise AI — Real Open-Meteo Fetch & Telemetry Parser Regression Suite', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  const createMockResponses = (aqiOverrides = {}, weatherOverrides = {}) => {
    const defaultAqi = {
      current: {
        time: '2026-11-29T06:00',
        pm2_5: 45.2,
        pm10: 88.0,
        nitrogen_dioxide: 22.1,
        ozone: 35.0,
        sulphur_dioxide: 12.0,
        carbon_monoxide: 650, // µg/m³
      },
      hourly: {
        time: ['2026-11-29T06:00'],
        pm2_5: [42.0],
        pm10: [85.0],
      },
      ...aqiOverrides,
    };

    const defaultWeather = {
      current: {
        time: '2026-11-29T06:00',
        temperature_2m: 22.4,
        relative_humidity_2m: 58,
        dew_point_2m: 13.8,
        apparent_temperature: 22.8,
        precipitation: 0.0,
        weather_code: 1,
        wind_speed_10m: 9.2,
        wind_direction_10m: 180,
      },
      hourly: {
        time: ['2026-11-29T06:00'],
        temperature_2m: [21.5],
        relative_humidity_2m: [60],
        dew_point_2m: [13.5],
        wind_speed_10m: [8.5],
        precipitation: [0.0],
        weather_code: [1],
      },
      ...weatherOverrides,
    };

    globalThis.fetch = vi.fn().mockImplementation((url: string | URL | Request) => {
      const urlStr = String(url);
      if (urlStr.includes('air-quality')) {
        return Promise.resolve(new Response(JSON.stringify(defaultAqi), { status: 200 }));
      }
      return Promise.resolve(new Response(JSON.stringify(defaultWeather), { status: 200 }));
    });
  };

  it('1. preserves missing hourly temperature as null without fabricating 25°C', async () => {
    createMockResponses({}, {
      hourly: {
        time: ['2026-11-29T06:00'],
        temperature_2m: [null],
        relative_humidity_2m: [50],
        wind_speed_10m: [10],
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.hourly).toHaveLength(1);
    expect(res.hourly[0].temperature).toBeNull();
    expect(res.hourly[0].temperature).not.toBe(25);
  });

  it('2. preserves missing hourly humidity as null without fabricating 50% RH', async () => {
    createMockResponses({}, {
      hourly: {
        time: ['2026-11-29T06:00'],
        temperature_2m: [22],
        relative_humidity_2m: [null],
        wind_speed_10m: [10],
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.hourly[0].humidity).toBeNull();
    expect(res.hourly[0].humidity).not.toBe(50);
  });

  it('3. preserves missing hourly wind speed as null without fabricating 5.0 km/h', async () => {
    createMockResponses({}, {
      hourly: {
        time: ['2026-11-29T06:00'],
        temperature_2m: [22],
        relative_humidity_2m: [50],
        wind_speed_10m: [null],
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.hourly[0].windSpeed).toBeNull();
    expect(res.hourly[0].windSpeed).not.toBe(5);
    expect(res.hourly[0].windSpeed).not.toBe(5.0);
  });

  it('4. preserves missing hourly timestamp as Unavailable without manufacturing current client time', async () => {
    createMockResponses({
      hourly: {
        time: [],
        pm2_5: [50],
      },
    }, {
      hourly: {
        time: [],
        temperature_2m: [22],
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.hourly).toHaveLength(1);
    expect(res.hourly[0].time).toBe('Unavailable');
    expect(res.hourly[0].time).not.toContain(new Date().getFullYear().toString());
  });

  it('5. does not derive hourly dew point or absolute humidity when temperature or humidity is missing', async () => {
    createMockResponses({}, {
      hourly: {
        time: ['2026-11-29T06:00'],
        temperature_2m: [null],
        relative_humidity_2m: [null],
        dew_point_2m: [null],
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.hourly[0].dewPoint).toBeNull();
    expect(res.hourly[0].absoluteHumidity).toBeNull();
  });

  it('6. preserves missing hourly weather code as null without defaulting to code 0', async () => {
    createMockResponses({}, {
      hourly: {
        time: ['2026-11-29T06:00'],
        weather_code: [null],
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.hourly[0].weatherCode).toBeNull();
  });

  it('7. preserves missing hourly precipitation as null without defaulting to 0.0', async () => {
    createMockResponses({}, {
      hourly: {
        time: ['2026-11-29T06:00'],
        precipitation: [null],
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.hourly[0].precipitation).toBeNull();
  });

  it('8. faithfully preserves valid zero values (temp 0°C, wind 0 km/h, precip 0.0 mm, coords 0,0)', async () => {
    createMockResponses({}, {
      current: {
        temperature_2m: 0,
        relative_humidity_2m: 80,
        dew_point_2m: -3,
        apparent_temperature: 0,
        precipitation: 0.0,
        weather_code: 0,
        wind_speed_10m: 0.0,
      },
      hourly: {
        time: ['2026-11-29T00:00'],
        temperature_2m: [0],
        relative_humidity_2m: [80],
        wind_speed_10m: [0],
        precipitation: [0],
        weather_code: [0],
      },
    });

    const res = await fetchLiveAirQuality(0, 0, 'Null Island');
    // Equator / Prime Meridian canonical ID
    expect(res.aqiResult.canonicalLocationId).toBe('0.0000,0.0000');
    // Current zero telemetry
    expect(res.weather).not.toBeNull();
    expect(res.weather!.temperature).toBe(0);
    expect(res.weather!.windSpeed).toBe(0);
    expect(res.weather!.precipitation).toBe(0);
    expect(res.weather!.weatherCode).toBe(0);
    expect(res.weather!.conditionText).toBe('Clear Sky');
    // Hourly zero telemetry
    expect(res.hourly[0].temperature).toBe(0);
    expect(res.hourly[0].windSpeed).toBe(0);
    expect(res.hourly[0].precipitation).toBe(0);
    expect(res.hourly[0].weatherCode).toBe(0);
  });

  it('9. preserves missing current temperature as null without generating fallback', async () => {
    createMockResponses({}, {
      current: {
        temperature_2m: null,
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.weather).not.toBeNull();
    expect(res.weather!.temperature).toBeNull();
    expect(res.weather!.absoluteHumidity).toBeNull();
  });

  it('10. preserves missing current humidity as null and sets dependent moisture metrics to null', async () => {
    createMockResponses({}, {
      current: {
        temperature_2m: 24,
        relative_humidity_2m: null,
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.weather).not.toBeNull();
    expect(res.weather!.humidity).toBeNull();
    expect(res.weather!.absoluteHumidity).toBeNull();
    expect(res.weather!.vaporPressure).toBeNull();
    expect(res.weather!.wetBulbTemperature).toBeNull();
  });

  it('11. preserves missing current wind speed as null, sets isStagnantAir to null, and ventilation to Unavailable', async () => {
    createMockResponses({}, {
      current: {
        wind_speed_10m: null,
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.weather).not.toBeNull();
    expect(res.weather!.windSpeed).toBeNull();
    // Missing wind MUST NOT be classified as stagnant or non-stagnant
    expect(res.weather!.isStagnantAir).toBeNull();
    expect(res.weather!.ventilationIndex).toBe('Unavailable');
  });

  it('12. preserves missing current weather code as null and displays Condition Unavailable', async () => {
    createMockResponses({}, {
      current: {
        weather_code: null,
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.weather).not.toBeNull();
    expect(res.weather!.weatherCode).toBeNull();
    expect(res.weather!.conditionText).toBe('Condition Unavailable');
    expect(res.weather!.conditionText).not.toBe('Clear Sky');
  });

  it('13. sets observationTime to undefined when API current.time is missing', async () => {
    createMockResponses({
      current: {
        time: null,
        pm2_5: 35.0,
        pm10: 70.0,
      },
    });

    const res = await fetchLiveAirQuality(28.6139, 77.2090, 'Delhi');
    expect(res.aqiResult.observationTime).toBeUndefined();
    expect(res.aqiResult.retrievalTime).toBeDefined(); // retrievalTime is metadata
  });

  it('14. correctly interprets all WMO weather codes directly without speculative claims', () => {
    expect(interpretWeatherCode(null)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(undefined)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(0)).toBe('Clear Sky');
    expect(interpretWeatherCode(1)).toBe('Mainly Clear');
    expect(interpretWeatherCode(2)).toBe('Partly Cloudy');
    expect(interpretWeatherCode(3)).toBe('Overcast');
    expect(interpretWeatherCode(45)).toBe('Fog / Depositing Rime Fog');
    expect(interpretWeatherCode(48)).toBe('Fog / Depositing Rime Fog');
    expect(interpretWeatherCode(51)).toBe('Drizzle');
    expect(interpretWeatherCode(53)).toBe('Drizzle');
    expect(interpretWeatherCode(55)).toBe('Drizzle');
    expect(interpretWeatherCode(57)).toBe('Drizzle');
    expect(interpretWeatherCode(61)).toBe('Rain');
    expect(interpretWeatherCode(63)).toBe('Rain');
    expect(interpretWeatherCode(65)).toBe('Rain');
    expect(interpretWeatherCode(67)).toBe('Rain');
    expect(interpretWeatherCode(71)).toBe('Snow Fall');
    expect(interpretWeatherCode(73)).toBe('Snow Fall');
    expect(interpretWeatherCode(75)).toBe('Snow Fall');
    expect(interpretWeatherCode(77)).toBe('Snow Fall');
    expect(interpretWeatherCode(80)).toBe('Rain Showers');
    expect(interpretWeatherCode(81)).toBe('Rain Showers');
    expect(interpretWeatherCode(82)).toBe('Rain Showers');
    expect(interpretWeatherCode(85)).toBe('Snow Showers');
    expect(interpretWeatherCode(86)).toBe('Snow Showers');
    expect(interpretWeatherCode(95)).toBe('Thunderstorm');
    expect(interpretWeatherCode(96)).toBe('Thunderstorm');
    expect(interpretWeatherCode(99)).toBe('Thunderstorm');
  });

  it('15. rejects unknown, negative, unsupported, and out-of-range WMO weather codes with Condition Unavailable without guessing Overcast', () => {
    // Negative values
    expect(interpretWeatherCode(-1)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(-100)).toBe('Condition Unavailable');

    // Unsupported and out-of-range high values
    expect(interpretWeatherCode(100)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(999)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(404)).toBe('Condition Unavailable');

    // Boundary values between valid WMO code brackets
    expect(interpretWeatherCode(4)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(44)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(49)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(50)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(58)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(59)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(60)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(68)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(69)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(70)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(78)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(79)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(83)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(84)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(87)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(94)).toBe('Condition Unavailable');
  });
});
