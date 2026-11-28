export type AQIStandard = 'CPCB_INDIA' | 'US_EPA' | 'EUROPEAN_AQI';

export type AQICategory =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe'
  | 'Hazardous'
  | 'Insufficient Data';

export type DataSourceType =
  | 'OFFICIAL_CAAQMS_STATION'
  | 'VERIFIED_SENSOR'
  | 'ATMOSPHERIC_MODEL_GRID'
  | 'HISTORICAL_OBSERVATION'
  | 'UNAVAILABLE';

export type DataQualityStatus =
  | 'VERIFIED'
  | 'INDICATIVE'
  | 'ESTIMATED'
  | 'CALIBRATED_FALLBACK';

export type DataFreshnessStatus =
  | 'LIVE'
  | 'RECENT'
  | 'STALE'
  | 'OFFLINE';

export interface PollutantSubIndex {
  pollutant: string;
  name: string;
  concentration: number;
  unit: string;
  subIndex: number | null;
  category: AQICategory | null;
  dominant: boolean;
  statusText: string;
}

export interface AQICalculationResult {
  aqi: number | null;
  category: AQICategory;
  standard: AQIStandard;
  standardDisplayName: string;
  dominantPollutant: string | null;
  subIndices: Record<string, PollutantSubIndex>;
  isDemonstrationData: boolean;
  dataSource: string;
  sourceType: DataSourceType;
  qualityStatus: DataQualityStatus;
  freshnessStatus: DataFreshnessStatus;
  dataTimestamp: string;
  calculatedAt: string;
  observationTime?: string;
  retrievalTime?: string;
  canonicalLocationId?: string;
  healthStatement: string;
  cautionaryStatement: string;
  colorCode: string;
  stationOrGridName?: string;
  stationCoordinates?: {
    latitude: number;
    longitude: number;
  };
  distanceKm?: number;
  dataCompleteness: {
    totalPollutantsProvided: number;
    hasParticulateMatter: boolean;
    hasSufficientDataForStandard: boolean;
    missingMandatory: string[];
    explanation: string;
  };
}

export interface RawPollutantData {
  pm2_5?: number | null;
  pm10?: number | null;
  no2?: number | null;
  o3?: number | null;
  so2?: number | null;
  co?: number | null;
  nh3?: number | null;
  lead?: number | null;
}

export type HumidityCategory =
  | 'Very Dry'
  | 'Dry'
  | 'Moderate'
  | 'Humid'
  | 'Very Humid';

export type CondensationRiskLevel =
  | 'Low'
  | 'Moderate'
  | 'High'
  | 'Severe';

export interface WeatherData {
  temperature: number;
  apparentTemperature: number;
  humidity: number; // Relative humidity percentage (0-100)
  relativeHumidity?: number; // Alias for clarity
  dewPoint?: number; // Dew point temperature in Celsius
  absoluteHumidity?: number; // Absolute humidity in g/m³
  vaporPressure?: number; // Actual water vapor pressure in hPa
  saturationVaporPressure?: number; // Saturation vapor pressure in hPa
  wetBulbTemperature?: number; // Wet-bulb temperature in °C (Stull formulation)
  condensationRisk?: CondensationRiskLevel; // Condensation risk assessment
  surfaceThermalMargin?: number; // Difference between ambient and dew point in °C
  humidityCategory?: HumidityCategory;
  humidityComfortExplanation?: string;
  vaporPressureDeficit?: number; // Vapor pressure deficit in kPa
  windSpeed: number;
  windDirection: number;
  precipitation: number;
  weatherCode: number;
  conditionText: string;
  isStagnantAir: boolean; // Wind < 1.5 m/s or < 5.4 km/h traps pollutants
  ventilationIndex: 'Poor' | 'Moderate' | 'Good';
}

export interface HourlyForecastItem {
  time: string;
  cpcbAqi: number | null;
  pm2_5: number | null;
  pm10: number | null;
  temperature: number;
  windSpeed: number;
  humidity: number;
  relativeHumidity?: number;
  dewPoint?: number;
  absoluteHumidity?: number;
  category: AQICategory;
}
