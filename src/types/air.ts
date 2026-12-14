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
  | 'DEMONSTRATION'
  | 'UNAVAILABLE'
  | 'UNKNOWN';

export type DataQualityStatus =
  | 'VERIFIED'
  | 'INDICATIVE'
  | 'ESTIMATED'
  | 'SYNTHETIC_DEMO';

export type DataFreshnessStatus =
  | 'LIVE'
  | 'RECENT'
  | 'STALE'
  | 'OFFLINE';

export type EnvironmentalReadingStatus =
  | 'loading'
  | 'live'
  | 'modeled'
  | 'stale'
  | 'demo'
  | 'unavailable';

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
  timezone?: string;
  isCached?: boolean;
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
  temperature: number | null;
  apparentTemperature: number | null;
  humidity: number | null; // Relative humidity percentage (0-100)
  relativeHumidity?: number | null; // Alias for clarity
  dewPoint?: number | null; // Dew point temperature in Celsius
  absoluteHumidity?: number | null; // Absolute humidity in g/m³
  vaporPressure?: number | null; // Actual water vapor pressure in hPa
  saturationVaporPressure?: number | null; // Saturation vapor pressure in hPa
  wetBulbTemperature?: number | null; // Wet-bulb temperature in °C (Stull formulation)
  condensationRisk?: CondensationRiskLevel | null; // Condensation risk assessment
  surfaceThermalMargin?: number | null; // Difference between ambient and dew point in °C
  humidityCategory?: HumidityCategory | null;
  humidityComfortExplanation?: string | null;
  vaporPressureDeficit?: number | null; // Vapor pressure deficit in kPa
  windSpeed: number | null;
  windDirection: number | null;
  precipitation: number | null;
  weatherCode: number | null;
  conditionText: string;
  isStagnantAir: boolean | null; // Wind < 1.5 m/s or < 5.4 km/h traps pollutants
  ventilationIndex: 'Poor' | 'Moderate' | 'Good' | 'Unavailable';
}

export interface HourlyForecastItem {
  time: string;
  cpcbAqi: number | null;
  pm2_5: number | null;
  pm10: number | null;
  temperature: number | null;
  windSpeed: number | null;
  humidity: number | null;
  relativeHumidity?: number | null;
  dewPoint?: number | null;
  absoluteHumidity?: number | null;
  precipitation?: number | null;
  weatherCode?: number | null;
  category: AQICategory;
}
