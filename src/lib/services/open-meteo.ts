import { AQICalculationResult, WeatherData, HourlyForecastItem, HumidityCategory } from '../../types/air';
import { calculateCPCBAQI } from '../aqi/cpcb';

export interface LocationGeo {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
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
      return 'Arid conditions (<30% RH) accelerate skin moisture loss and mucosal irritation. Consider indoor hydration.';
    case 'Dry':
      return 'Low moisture air (30-44% RH); comfortable for heavy exercise, but may dry nasal passages over prolonged exposure.';
    case 'Moderate':
      return `Ideal comfort zone (45-59% RH, dew point ${dewPoint}°C${temperature !== undefined ? `, ambient ${temperature}°C` : ''}); naturally balances respiratory mucosal hydration without promoting mold.`;
    case 'Humid':
      return `Elevated ambient moisture (60-74% RH); may trap surface emissions and increase hygroscopic particulate swelling.`;
    case 'Very Humid':
    default:
      return `High moisture saturation (≥75% RH, dew point ${dewPoint}°C); can exacerbate smog trapping under calm winds and encourage condensation.`;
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

export async function fetchLiveAirQuality(
  lat: number,
  lon: number,
  locationName: string = 'Current Location'
): Promise<{ aqiResult: AQICalculationResult; weather: WeatherData; hourly: HourlyForecastItem[]; isFallback: boolean }> {
  try {
    // 1. Fetch Air Quality from Open-Meteo
    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone&hourly=pm10,pm2_5,nitrogen_dioxide,ozone&forecast_days=2&timezone=auto`;
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,wind_speed_10m&forecast_days=2&timezone=auto`;

    const [aqiRes, weatherRes] = await Promise.all([
      fetch(aqiUrl, { next: { revalidate: 600 } }), // 10 min cache
      fetch(weatherUrl, { next: { revalidate: 600 } }),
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

    const cpcbResult = calculateCPCBAQI(
      rawPollutants,
      locationName ? `Open-Meteo Real-Time: ${locationName}` : 'Open-Meteo Real-Time Atmospheric Feed',
      false
    );

    const windSpeedKmH = currWeather.wind_speed_10m ?? 0;
    const isStagnant = windSpeedKmH < 6.0; // below 6 km/h traps surface pollutants

    const tempVal = Math.round(currWeather.temperature_2m ?? 25);
    const humidityVal = Math.round(currWeather.relative_humidity_2m ?? 50);
    const dewPointVal = currWeather.dew_point_2m !== undefined && currWeather.dew_point_2m !== null
      ? Number(currWeather.dew_point_2m.toFixed(1))
      : calculateDewPoint(tempVal, humidityVal);

    const humCategory = getHumidityCategory(humidityVal);
    const humExplanation = getHumidityComfortExplanation(humCategory, dewPointVal, tempVal);

    const weatherData: WeatherData = {
      temperature: tempVal,
      apparentTemperature: Math.round(currWeather.apparent_temperature ?? 25),
      humidity: humidityVal,
      relativeHumidity: humidityVal,
      dewPoint: dewPointVal,
      humidityCategory: humCategory,
      humidityComfortExplanation: humExplanation,
      windSpeed: Number((windSpeedKmH).toFixed(1)),
      windDirection: currWeather.wind_direction_10m ?? 0,
      precipitation: currWeather.precipitation ?? 0,
      weatherCode: currWeather.weather_code ?? 0,
      conditionText: interpretWeatherCode(currWeather.weather_code, isStagnant),
      isStagnantAir: isStagnant,
      ventilationIndex: windSpeedKmH > 15 ? 'Good' : (windSpeedKmH > 7 ? 'Moderate' : 'Poor'),
    };

    // Parse hourly forecast (next 24-48 hours)
    const hourlyTimes = aqiJson.hourly?.time || [];
    const hourlyPm25 = aqiJson.hourly?.pm2_5 || [];
    const hourlyPm10 = aqiJson.hourly?.pm10 || [];
    const hourlyTemp = weatherJson.hourly?.temperature_2m || [];
    const hourlyWind = weatherJson.hourly?.wind_speed_10m || [];
    const hourlyHumidity = weatherJson.hourly?.relative_humidity_2m || [];
    const hourlyDewPoint = weatherJson.hourly?.dew_point_2m || [];

    const hourlyList: HourlyForecastItem[] = [];
    const maxHours = Math.min(48, Math.max(hourlyTimes.length, hourlyTemp.length));

    for (let i = 0; i < maxHours; i++) {
      const pm25Val = hourlyPm25[i] ?? null;
      const pm10Val = hourlyPm10[i] ?? null;
      const dummyRes = calculateCPCBAQI({ pm2_5: pm25Val, pm10: pm10Val });

      const tVal = Math.round(hourlyTemp[i] ?? 25);
      const hVal = Math.round(hourlyHumidity[i] ?? 50);
      const dpVal = hourlyDewPoint[i] !== undefined && hourlyDewPoint[i] !== null
        ? Number(hourlyDewPoint[i].toFixed(1))
        : calculateDewPoint(tVal, hVal);

      hourlyList.push({
        time: hourlyTimes[i] || new Date(Date.now() + i * 3600000).toISOString(),
        cpcbAqi: dummyRes.aqi,
        pm2_5: pm25Val,
        pm10: pm10Val,
        temperature: tVal,
        windSpeed: Number((hourlyWind[i] ?? 5).toFixed(1)),
        humidity: hVal,
        relativeHumidity: hVal,
        dewPoint: dpVal,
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
    console.warn('Live environmental API unavailable, activating calibrated DEMONSTRATION DATA:', error);
    const fallbackResult = calculateCPCBAQI(DEMONSTRATION_AIR_DATA.current, 'Demonstration Fallback Dataset', true);
    return {
      aqiResult: fallbackResult,
      weather: DEMONSTRATION_AIR_DATA.weather,
      hourly: generateDemonstrationHourly(),
      isFallback: true,
    };
  }
}

function interpretWeatherCode(code: number | undefined, isStagnant: boolean): string {
  if (code === undefined) return isStagnant ? 'Calm Haze' : 'Clear Air';
  if (code === 0) return isStagnant ? 'Clear, Low Wind Smog Trap' : 'Clear Sky';
  if (code >= 1 && code <= 3) return isStagnant ? 'Partly Cloudy & Stagnant Haze' : 'Partly Cloudy';
  if (code >= 45 && code <= 48) return 'Dense Smog / Atmospheric Inversion Fog';
  if (code >= 51 && code <= 67) return 'Rain / Scavenging Deposition Active';
  if (code >= 80 && code <= 99) return 'Thunderstorms & High Dispersion Wind';
  return 'Overcast Conditions';
}

export function generateDemonstrationHourly(): HourlyForecastItem[] {
  const list: HourlyForecastItem[] = [];
  // Deterministic baseline timestamp for static prerender safety
  const baseTime = new Date('2026-11-27T00:00:00.000Z');

  for (let i = 0; i < 48; i++) {
    const t = new Date(baseTime.getTime() + i * 3600000);
    // Diurnal pattern: morning peak at 8 AM, dipping in afternoon, rising at night
    const hour = t.getHours();
    const diurnalFactor = (hour >= 6 && hour <= 10) ? 1.4 : (hour >= 13 && hour <= 16 ? 0.75 : 1.15);
    const pm25 = Math.round(110 * diurnalFactor);
    const pm10 = Math.round(pm25 * 1.6);
    const mockCalc = calculateCPCBAQI({ pm2_5: pm25, pm10 });
    const temp = hour < 7 || hour > 20 ? 18 : 28;
    const humidity = hour < 8 ? 78 : (hour >= 13 && hour <= 16 ? 42 : 58);
    const dewPoint = calculateDewPoint(temp, humidity);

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
      category: mockCalc.category,
    });
  }
  return list;
}
