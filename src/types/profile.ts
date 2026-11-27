export type AgeGroup = 'adult' | 'child' | 'elderly' | 'infant';

export interface HouseholdProfile {
  id: string;
  location: {
    city: string;
    state?: string;
    country: string;
    latitude: number;
    longitude: number;
    displayName: string;
    isDetected: boolean;
  };
  householdSize: number;
  hasChildren: boolean;
  childrenCount?: number;
  hasElderly: boolean;
  elderlyCount?: number;
  hasRespiratorySensitivities: boolean; // Asthma, COPD, Allergies (voluntarily consented)
  hasCardiovascularSensitivities: boolean;
  outdoorWorkerInFamily: boolean;
  typicalCommuteMinutes: number;
  commuteMode: 'car_petrol' | 'car_diesel' | 'car_ev' | 'two_wheeler' | 'metro_bus' | 'cycle_walk';
  commonOutdoorActivities: ('running' | 'walking' | 'school_sports' | 'commute' | 'gardening')[];
  airPurifierAvailable: boolean;
  purifierCount?: number;
  approximateBudgetLevel: 'low_cost' | 'moderate' | 'premium';
  preferredLanguage: 'en' | 'hi';
  onboardingCompleted: boolean;
  updatedAt: string;
}

export const DEFAULT_GUEST_PROFILE: HouseholdProfile = {
  id: 'guest_household_default',
  location: {
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    latitude: 28.6139,
    longitude: 77.2090,
    displayName: 'New Delhi, Delhi, India',
    isDetected: false,
  },
  householdSize: 4,
  hasChildren: true,
  childrenCount: 1,
  hasElderly: true,
  elderlyCount: 1,
  hasRespiratorySensitivities: false,
  hasCardiovascularSensitivities: false,
  outdoorWorkerInFamily: false,
  typicalCommuteMinutes: 35,
  commuteMode: 'two_wheeler',
  commonOutdoorActivities: ['walking', 'commute'],
  airPurifierAvailable: false,
  purifierCount: 0,
  approximateBudgetLevel: 'moderate',
  preferredLanguage: 'en',
  onboardingCompleted: false,
  updatedAt: '2026-01-01T00:00:00.000Z',
};
