import { AQICategory } from './air';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export interface PlannedActivityRecommendation {
  id: string;
  timeSlot: TimeOfDay;
  timeRangeLabel: string;
  headline: string;
  action: string;
  environmentalReason: string;
  supportingData: {
    expectedAQI: number | null;
    category: AQICategory;
    dominantPollutant: string;
    temperature?: number;
    windSpeed?: number;
  };
  intendedBeneficiaries: string[]; // e.g., ["Children", "Asthma sensitive", "All household"]
  confidenceLevel: 'High' | 'Moderate' | 'Indicative Forecast';
  practicalLimitations: string;
  priority: 'URGENT' | 'RECOMMENDED' | 'ADVISORY';
  indoorOutdoorType: 'indoor' | 'outdoor' | 'transit';
}

export interface DayPlanResponse {
  date: string;
  locationName: string;
  overallSummary: string;
  cautionFlag: boolean;
  recommendations: PlannedActivityRecommendation[];
  generatedAt: string;
}
