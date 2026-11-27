export type AQIStandard = 'CPCB_INDIA' | 'US_EPA' | 'EUROPEAN_AQI';

export type AQICategory =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe'
  | 'Hazardous';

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
  dataTimestamp: string;
  calculatedAt: string;
  healthStatement: string;
  cautionaryStatement: string;
  colorCode: string;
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

export interface WeatherData {
  temperature: number;
  apparentTemperature: number;
  humidity: number; // Relative humidity percentage (0-100)
  relativeHumidity?: number; // Alias for clarity
  dewPoint?: number; // Dew point temperature in Celsius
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
  category: AQICategory;
}
