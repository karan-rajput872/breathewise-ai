import {
  AQICalculationResult,
  WeatherData,
  HourlyForecastItem,
  HumidityCategory,
  CondensationRiskLevel,
} from '../../types/air';
import { calculateCPCBAQI } from '../aqi/cpcb';

export interface LocationGeo {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

/**
 * Calculates Saturation Vapor Pressure in hPa using the Sonntag90 Magnus formulation.
 * Formula: e_s = 6.112 * exp((17.625 * T) / (243.04 + T))
 */
export function calculateSaturationVaporPressure(tempC: number): number {
  if (isNaN(tempC)) return 23.37;
  const es = 6.112 * Math.exp((17.625 * tempC) / (243.04 + tempC));
  return Number(es.toFixed(2));
}

/**
 * Calculates Actual Vapor Pressure in hPa: e = e_s * (RH / 100)
 */
export function calculateActualVaporPressure(tempC: number, rhPercent: number): number {
  if (isNaN(tempC) || isNaN(rhPercent)) return 11.68;
  const es = calculateSaturationVaporPressure(tempC);
  const clampedRH = Math.max(1, Math.min(100, rhPercent));
  const e = es * (clampedRH / 100);
  return Number(e.toFixed(2));
}

/**
 * Calculates Dew Point in Celsius using the Magnus-Tetens formula.
 * Formula: Td = (b * alpha) / (a - alpha)
 * where alpha = (a * T) / (b + T) + ln(RH / 100)
 * Constants: a = 17.625, b = 243.04 °C (Sonntag90)
 */
export function calculateDewPoint(tempC: number, rhPercent: number): number {
  if (isNaN(tempC) || isNaN(rhPercent)) return 15.0;
  const clampedRH = Math.max(1, Math.min(100, rhPercent));
  const a = 17.625;
  const b = 243.04;
  const alpha = (a * tempC) / (b + tempC) + Math.log(clampedRH / 100);
  const dewPoint = (b * alpha) / (a - alpha);
  return Number(dewPoint.toFixed(1));
}

/**
 * Calculates Absolute Humidity (water vapor density) in g/m³.
 * Formula: AH = (216.7 * e) / (273.15 + T)
 * where e is actual vapor pressure in hPa and T is ambient temperature in °C.
 */
export function calculateAbsoluteHumidity(tempC: number, rhPercent: number): number {
  if (isNaN(tempC) || isNaN(rhPercent)) return 10.5;
  const e = calculateActualVaporPressure(tempC, rhPercent);
  const kelvin = tempC + 273.15;
  if (kelvin <= 0) return 0;
  const ah = (216.7 * e) / kelvin;
  return Number(ah.toFixed(2));
}

/**
 * Calculates Wet-Bulb Temperature in °C using Stull's empirical approximation (2011).
 * Valid for relative humidity 5% to 99% and temperatures -20°C to 50°C.
 */
export function calculateWetBulbTemperature(tempC: number, rhPercent: number): number {
  if (isNaN(tempC) || isNaN(rhPercent)) return tempC;
  const t = tempC;
  const rh = Math.max(1, Math.min(100, rhPercent));

  const tw =
    t * Math.atan(0.151977 * Math.pow(rh + 8.313659, 0.5)) +
    Math.atan(t + rh) -
    Math.atan(rh - 1.676331) +
    0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) -
    4.686035;

  return Number(tw.toFixed(1));
}

/**
 * Evaluates surface condensation risk based on thermal dew-point margin:
 * Margin = T_ambient - T_dewpoint
 */
export function calculateCondensationRisk(
  tempC: number,
  dewPointC: number
): { risk: CondensationRiskLevel; margin: number } {
  const margin = Number((tempC - dewPointC).toFixed(1));
  let risk: CondensationRiskLevel = 'Low';

  if (margin <= 1.5) {
    risk = 'Severe';
  } else if (margin <= 3.0) {
    risk = 'High';
  } else if (margin <= 6.0) {
    risk = 'Moderate';
  } else {
    risk = 'Low';
  }

  return { risk, margin };
}

/**
 * Classifies relative humidity into descriptive environmental categories.
 */
export function getHumidityCategory(rhPercent: number): HumidityCategory {
  if (rhPercent < 30) return 'Very Dry';
  if (rhPercent < 45) return 'Dry';
  if (rhPercent < 60) return 'Moderate';
  if (rhPercent < 75) return 'Humid';
  return 'Very Humid';
}

/**
 * Generates plain-language comfort explanation based on humidity category and dew point.
 */
export function getHumidityComfortExplanation(
  category: HumidityCategory,
  dewPoint: number,
  temperature?: number
): string {
  switch (category) {
    case 'Very Dry':
      return 'Arid conditions (<30% RH) accelerate skin moisture loss and mucosal irritation. Consider indoor humidification.';
    case 'Dry':
      return 'Low moisture air (30-44% RH); comfortable for exertion, but may dry nasal passages over prolonged exposure.';
    case 'Moderate':
      return `Ideal comfort zone (45-59% RH, dew point ${dewPoint}°C${temperature !== undefined ? `, ambient ${temperature}°C` : ''}); balances respiratory hydration without promoting fungal growth.`;
    case 'Humid':
      return `Elevated ambient moisture (60-74% RH); traps boundary-layer emissions and increases hygroscopic particulate swelling.`;
    case 'Very Humid':
    default:
      return `High moisture saturation (≥75% RH, dew point ${dewPoint}°C); can exacerbate smog trapping under nocturnal inversions.`;
  }
}

// Resilient Realistic Demonstration Data clearly labelled
export const DEMONSTRATION_AIR_DATA = {
  current: {
    pm2_5: 148.5,
    pm10: 242.0,
    no2: 68.4,
    o3: 42.1,
    so2: 18.2,
    co: 1.8,
  },
  weather: {
    temperature: 24.5,
    apparentTemperature: 25.1,
    humidity: 62,
    relativeHumidity: 62,
    dewPoint: 16.8,
    absoluteHumidity: 13.68,
    vaporPressure: 18.98,
    saturationVaporPressure: 30.61,
    wetBulbTemperature: 19.4,
    condensationRisk: 'Moderate' as CondensationRiskLevel,
    surfaceThermalMargin: 7.7,
    humidityCategory: 'Humid' as HumidityCategory,
    humidityComfortExplanation: 'Elevated ambient moisture (62% RH, dew point 16.8°C); may trap surface emissions and increase hygroscopic particulate swelling.',
    windSpeed: 4.8, // km/h (stagnant air)
    windDirection: 315,
    precipitation: 0.0,
    weatherCode: 3,
    conditionText: 'Overcast / Smoggy Haze',
    isStagnantAir: true,
    ventilationIndex: 'Poor' as const,
  },
};

export const STALE_OBSERVATION_THRESHOLD_MS = 90 * 60 * 1000;

export function createUnavailableAirQualityResult(
  locationName: string = 'Current Location',
  lat?: number,
  lon?: number,
  reason: string = 'Current reading unavailable: upstream air-quality provider could not be reached.'
): AQICalculationResult {
  const hasCoords = typeof lat === 'number' && Number.isFinite(lat) && typeof lon === 'number' && Number.isFinite(lon);
  const unavailableResult = calculateCPCBAQI(
    {},
    {
      dataSource: `Open-Meteo Atmospheric Grid (${locationName})`,
      sourceType: 'UNAVAILABLE',
      qualityStatus: 'INDICATIVE',
      freshnessStatus: 'OFFLINE',
      isDemo: false,
      stationOrGridName: hasCoords ? `Grid Point: ${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E` : locationName,
      stationCoordinates: hasCoords ? { latitude: lat, longitude: lon } : undefined,
    }
  );
  unavailableResult.canonicalLocationId = hasCoords ? `${lat.toFixed(4)},${lon.toFixed(4)}` : undefined;
  unavailableResult.observationTime = undefined;
  unavailableResult.retrievalTime = new Date().toISOString();
  unavailableResult.dataCompleteness.explanation = reason;
  return unavailableResult;
}

export function createDemonstrationSample(): {
  aqiResult: AQICalculationResult;
  weather: WeatherData;
  hourly: HourlyForecastItem[];
} {
  const demoResult = calculateCPCBAQI(
    DEMONSTRATION_AIR_DATA.current,
    {
      dataSource: 'Sample Reference Dataset (Illustrative Demo)',
      sourceType: 'DEMONSTRATION',
      qualityStatus: 'SYNTHETIC_DEMO',
      freshnessStatus: 'OFFLINE',
      isDemo: true,
      stationOrGridName: 'Sample Reference City (Demo)',
    }
  );
  demoResult.canonicalLocationId = undefined;
  demoResult.observationTime = undefined;
  demoResult.retrievalTime = new Date().toISOString();
  return {
    aqiResult: demoResult,
    weather: DEMONSTRATION_AIR_DATA.weather,
    hourly: generateDemonstrationHourly(),
  };
}

export async function fetchLiveAirQuality(
  lat: number,
  lon: number,
  locationName: string = 'Current Location',
  signal?: AbortSignal
): Promise<{ aqiResult: AQICalculationResult; weather: WeatherData | null; hourly: HourlyForecastItem[]; isFallback: boolean; error?: string }> {
  try {
    // 1. Fetch Air Quality from Open-Meteo
    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone&hourly=pm10,pm2_5,nitrogen_dioxide,ozone&forecast_days=2&timezone=auto`;
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,wind_speed_10m&forecast_days=2&timezone=auto`;

    const [aqiRes, weatherRes] = await Promise.all([
      fetch(aqiUrl, { signal, next: { revalidate: 600 } }), // 10 min cache
      fetch(weatherUrl, { signal, next: { revalidate: 600 } }),
    ]);

    if (!aqiRes.ok || !weatherRes.ok) {
      throw new Error(`Open-Meteo API response not ok: aqi=${aqiRes.status}, weather=${weatherRes.status}`);
    }

    const aqiJson = await aqiRes.json();
    const weatherJson = await weatherRes.json();

    const currAqi = aqiJson.current || {};
    const currWeather = weatherJson.current || {};

    const rawPollutants = {
      pm2_5: currAqi.pm2_5 ?? null,
      pm10: currAqi.pm10 ?? null,
      no2: currAqi.nitrogen_dioxide ?? null,
      o3: currAqi.ozone ?? null,
      so2: currAqi.sulphur_dioxide ?? null,
      co: currAqi.carbon_monoxide ? currAqi.carbon_monoxide / 1000 : null, // convert µg/m³ to mg/m³
    };

    const parsedObsMs = currAqi.time ? new Date(currAqi.time).getTime() : NaN;
    const isObservationStale = Number.isFinite(parsedObsMs) && (Date.now() - parsedObsMs > STALE_OBSERVATION_THRESHOLD_MS);

    const cpcbResult = calculateCPCBAQI(
      rawPollutants,
      {
        dataSource: `Open-Meteo Atmospheric Grid (${locationName})`,
        sourceType: 'ATMOSPHERIC_MODEL_GRID',
        qualityStatus: 'ESTIMATED',
        freshnessStatus: isObservationStale ? 'STALE' : 'RECENT',
        stationOrGridName: `Grid Point: ${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`,
        stationCoordinates: { latitude: lat, longitude: lon },
      }
    );

    // Attach Canonical Tracking Telemetry
    cpcbResult.canonicalLocationId = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    cpcbResult.observationTime = currAqi.time || undefined;
    cpcbResult.retrievalTime = new Date().toISOString();
    cpcbResult.timezone = typeof aqiJson.timezone === 'string'
      ? aqiJson.timezone
      : (typeof weatherJson.timezone === 'string' ? weatherJson.timezone : undefined);

    const windSpeedKmH = currWeather.wind_speed_10m !== undefined && currWeather.wind_speed_10m !== null
      ? Number(Number(currWeather.wind_speed_10m).toFixed(1))
      : null;
    const isStagnant = windSpeedKmH !== null ? windSpeedKmH < 6.0 : null;

    const tempVal = currWeather.temperature_2m !== undefined && currWeather.temperature_2m !== null
      ? Math.round(currWeather.temperature_2m)
      : null;
    const humidityVal = currWeather.relative_humidity_2m !== undefined && currWeather.relative_humidity_2m !== null
      ? Math.round(currWeather.relative_humidity_2m)
      : null;

    let dewPointVal: number | null = null;
    if (currWeather.dew_point_2m !== undefined && currWeather.dew_point_2m !== null) {
      dewPointVal = Number(currWeather.dew_point_2m.toFixed(1));
    } else if (tempVal !== null && humidityVal !== null) {
      dewPointVal = calculateDewPoint(tempVal, humidityVal);
    }

    const apparentTempVal = currWeather.apparent_temperature !== undefined && currWeather.apparent_temperature !== null
      ? Math.round(currWeather.apparent_temperature)
      : null;

    let esVal: number | null = null;
    let eVal: number | null = null;
    let ahVal: number | null = null;
    let twVal: number | null = null;
    let humCategory: HumidityCategory | null = null;
    let humExplanation: string | null = null;
    let condensationRisk: CondensationRiskLevel | null = null;
    let surfaceMargin: number | null = null;

    if (tempVal !== null) {
      esVal = calculateSaturationVaporPressure(tempVal);
    }

    if (tempVal !== null && humidityVal !== null) {
      eVal = calculateActualVaporPressure(tempVal, humidityVal);
      ahVal = calculateAbsoluteHumidity(tempVal, humidityVal);
      twVal = calculateWetBulbTemperature(tempVal, humidityVal);
      humCategory = getHumidityCategory(humidityVal);
      humExplanation = getHumidityComfortExplanation(humCategory, dewPointVal ?? 15, tempVal);
    }

    if (tempVal !== null && dewPointVal !== null) {
      const cond = calculateCondensationRisk(tempVal, dewPointVal);
      condensationRisk = cond.risk;
      surfaceMargin = cond.margin;
    }

    const weatherCodeVal = currWeather.weather_code !== undefined && currWeather.weather_code !== null
      ? currWeather.weather_code
      : null;

    const precipitationVal = currWeather.precipitation !== undefined && currWeather.precipitation !== null
      ? currWeather.precipitation
      : null;

    const windDirectionVal = currWeather.wind_direction_10m !== undefined && currWeather.wind_direction_10m !== null
      ? currWeather.wind_direction_10m
      : null;

    let ventilationIndex: 'Poor' | 'Moderate' | 'Good' | 'Unavailable' = 'Unavailable';
    if (windSpeedKmH !== null) {
      ventilationIndex = windSpeedKmH > 15 ? 'Good' : (windSpeedKmH > 7 ? 'Moderate' : 'Poor');
    }

    const weatherData: WeatherData = {
      temperature: tempVal,
      apparentTemperature: apparentTempVal,
      humidity: humidityVal,
      relativeHumidity: humidityVal,
      dewPoint: dewPointVal,
      absoluteHumidity: ahVal,
      vaporPressure: eVal,
      saturationVaporPressure: esVal,
      wetBulbTemperature: twVal,
      condensationRisk,
      surfaceThermalMargin: surfaceMargin,
      humidityCategory: humCategory,
      humidityComfortExplanation: humExplanation,
      windSpeed: windSpeedKmH,
      windDirection: windDirectionVal,
      precipitation: precipitationVal,
      weatherCode: weatherCodeVal,
      conditionText: interpretWeatherCode(weatherCodeVal),
      isStagnantAir: isStagnant,
      ventilationIndex,
    };

    // Parse hourly forecast (next 24-48 hours)
    const hourlyTimes = aqiJson.hourly?.time || [];
    const hourlyPm25 = aqiJson.hourly?.pm2_5 || [];
    const hourlyPm10 = aqiJson.hourly?.pm10 || [];
    const hourlyTemp = weatherJson.hourly?.temperature_2m || [];
    const hourlyWind = weatherJson.hourly?.wind_speed_10m || [];
    const hourlyHumidity = weatherJson.hourly?.relative_humidity_2m || [];
    const hourlyDewPoint = weatherJson.hourly?.dew_point_2m || [];
    const hourlyPrecip = weatherJson.hourly?.precipitation || [];
    const hourlyWeatherCodes = weatherJson.hourly?.weather_code || [];

    const hourlyList: HourlyForecastItem[] = [];
    const maxHours = Math.min(48, Math.max(hourlyTimes.length, hourlyTemp.length));

    for (let i = 0; i < maxHours; i++) {
      const pm25Val = hourlyPm25[i] ?? null;
      const pm10Val = hourlyPm10[i] ?? null;
      const dummyRes = calculateCPCBAQI({ pm2_5: pm25Val, pm10: pm10Val });

      const tVal = hourlyTemp[i] !== undefined && hourlyTemp[i] !== null ? Math.round(hourlyTemp[i]) : null;
      const hVal = hourlyHumidity[i] !== undefined && hourlyHumidity[i] !== null ? Math.round(hourlyHumidity[i]) : null;
      const wVal = hourlyWind[i] !== undefined && hourlyWind[i] !== null ? Number(Number(hourlyWind[i]).toFixed(1)) : null;

      let dpVal: number | null = null;
      if (hourlyDewPoint[i] !== undefined && hourlyDewPoint[i] !== null) {
        dpVal = Number(hourlyDewPoint[i].toFixed(1));
      } else if (tVal !== null && hVal !== null) {
        dpVal = calculateDewPoint(tVal, hVal);
      }

      const ahItem = (tVal !== null && hVal !== null) ? calculateAbsoluteHumidity(tVal, hVal) : null;
      const timeVal = hourlyTimes[i] || 'Unavailable';
      const precipVal = hourlyPrecip[i] !== undefined && hourlyPrecip[i] !== null ? Number(hourlyPrecip[i]) : null;
      const codeVal = hourlyWeatherCodes[i] !== undefined && hourlyWeatherCodes[i] !== null ? Number(hourlyWeatherCodes[i]) : null;

      hourlyList.push({
        time: timeVal,
        cpcbAqi: dummyRes.aqi,
        pm2_5: pm25Val,
        pm10: pm10Val,
        temperature: tVal,
        windSpeed: wVal,
        humidity: hVal,
        relativeHumidity: hVal,
        dewPoint: dpVal,
        absoluteHumidity: ahItem,
        precipitation: precipVal,
        weatherCode: codeVal,
        category: dummyRes.category,
      });
    }

    return {
      aqiResult: cpcbResult,
      weather: weatherData,
      hourly: hourlyList,
      isFallback: false,
    };
  } catch (error) {
    const isAbort =
      signal?.aborted ||
      (error instanceof DOMException && error.name === 'AbortError') ||
      (error instanceof Error && (error.name === 'AbortError' || error.name === 'CanceledError'));

    if (isAbort) {
      throw error;
    }

    const reason = 'Current reading unavailable: upstream air-quality provider could not be reached.';
    console.warn('Live environmental API unavailable:', error);
    return {
      aqiResult: createUnavailableAirQualityResult(locationName, lat, lon, reason),
      weather: null,
      hourly: [],
      isFallback: false,
      error: reason,
    };
  }
}

export function interpretWeatherCode(code: number | null | undefined): string {
  if (code === null || code === undefined) return 'Condition Unavailable';
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code >= 45 && code <= 48) return 'Fog / Depositing Rime Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow Fall';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 85 && code <= 86) return 'Snow Showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return 'Condition Unavailable';
}

export function generateDemonstrationHourly(): HourlyForecastItem[] {
  const list: HourlyForecastItem[] = [];
  const baseTime = new Date('2026-11-27T00:00:00.000Z');

  for (let i = 0; i < 48; i++) {
    const t = new Date(baseTime.getTime() + i * 3600000);
    const hour = t.getHours();
    const diurnalFactor = (hour >= 6 && hour <= 10) ? 1.4 : (hour >= 13 && hour <= 16 ? 0.75 : 1.15);
    const pm25 = Math.round(110 * diurnalFactor);
    const pm10 = Math.round(pm25 * 1.6);
    const mockCalc = calculateCPCBAQI({ pm2_5: pm25, pm10 });
    const temp = hour < 7 || hour > 20 ? 18 : 28;
    const humidity = hour < 8 ? 78 : (hour >= 13 && hour <= 16 ? 42 : 58);
    const dewPoint = calculateDewPoint(temp, humidity);
    const ahVal = calculateAbsoluteHumidity(temp, humidity);

    list.push({
      time: t.toISOString(),
      cpcbAqi: mockCalc.aqi,
      pm2_5: pm25,
      pm10,
      temperature: temp,
      windSpeed: hour >= 12 && hour <= 17 ? 9.5 : 3.8,
      humidity,
      relativeHumidity: humidity,
      dewPoint,
      absoluteHumidity: ahVal,
      category: mockCalc.category,
    });
  }
  return list;
}
