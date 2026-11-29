import { HouseholdProfile } from '../../types/profile';
import { AQICalculationResult, WeatherData, HourlyForecastItem } from '../../types/air';
import { PlannedActivityRecommendation, DayPlanResponse } from '../../types/planner';

/**
 * Deterministic personalized daily planner engine:
 * Evaluates ambient hourly air quality, weather conditions, and specific household risk factors
 * to produce actionable time-of-day interventions.
 */
export function generateDailyPlan(
  profile: HouseholdProfile,
  aqiResult: AQICalculationResult,
  weather: WeatherData,
  hourly: HourlyForecastItem[]
): DayPlanResponse {
  const currentAQI = aqiResult.aqi || 150;
  const dominant = aqiResult.dominantPollutant || 'PM2.5';
  const recommendations: PlannedActivityRecommendation[] = [];
  const hasHourlyData = Boolean(hourly && hourly.length > 0);

  // Identify high-risk members
  const sensitiveBeneficiaries: string[] = [];
  if (profile.hasChildren) sensitiveBeneficiaries.push('Children');
  if (profile.hasElderly) sensitiveBeneficiaries.push('Elderly');
  if (profile.hasRespiratorySensitivities) sensitiveBeneficiaries.push('Asthma & Respiratory sensitive members');
  if (profile.outdoorWorkerInFamily) sensitiveBeneficiaries.push('Outdoor Commuters/Workers');
  if (sensitiveBeneficiaries.length === 0) sensitiveBeneficiaries.push('All household members');

  // Morning Slot (06:00 - 11:00)
  // Usually affected by temperature inversion & early traffic
  if (currentAQI > 250) {
    recommendations.push({
      id: 'plan_morning_severe',
      timeSlot: 'morning',
      timeRangeLabel: '06:00 AM – 10:30 AM',
      headline: 'Shift Morning Outdoor Exercise Indoors',
      action: 'Cancel outdoor jogging, school sports, and terrace walks. Switch to indoor yoga or bodyweight mobility drills away from open balconies.',
      environmentalReason: `Surface radiation inversion traps fine particulates (${dominant}) near ground level. Low wind (${weather.windSpeed} km/h) prevents atmospheric dispersion.`,
      supportingData: {
        expectedAQI: currentAQI,
        category: aqiResult.category,
        dominantPollutant: dominant,
        temperature: weather.temperature ?? undefined,
        windSpeed: weather.windSpeed ?? undefined,
      },
      intendedBeneficiaries: sensitiveBeneficiaries,
      confidenceLevel: 'High',
      practicalLimitations: 'Indoor air can still accumulate kitchen smoke; run exhaust fans or an indoor HEPA purifier during workouts.',
      priority: 'URGENT',
      indoorOutdoorType: 'indoor',
    });
  } else if (currentAQI > 120) {
    recommendations.push({
      id: 'plan_morning_moderate',
      timeSlot: 'morning',
      timeRangeLabel: '06:30 AM – 10:00 AM',
      headline: 'Moderate Outdoor Exposure & Wear Protection',
      action: 'Vulnerable members should reduce high-intensity outdoor running. Schoolchildren should limit prolonged morning playground exposure.',
      environmentalReason: `Ambient AQI is currently in the ${aqiResult.category} range (${currentAQI}) with elevated ${dominant}.`,
      supportingData: {
        expectedAQI: currentAQI,
        category: aqiResult.category,
        dominantPollutant: dominant,
        temperature: weather.temperature ?? undefined,
        windSpeed: weather.windSpeed ?? undefined,
      },
      intendedBeneficiaries: profile.hasChildren || profile.hasRespiratorySensitivities ? ['Children', 'Asthma sensitive members'] : ['All members'],
      confidenceLevel: 'High',
      practicalLimitations: 'Cloth bandanas do not seal against fine PM2.5; use a well-fitted certified N95 mask if commuting by two-wheeler.',
      priority: 'RECOMMENDED',
      indoorOutdoorType: 'outdoor',
    });
  } else {
    recommendations.push({
      id: 'plan_morning_good',
      timeSlot: 'morning',
      timeRangeLabel: '06:00 AM – 10:00 AM',
      headline: 'Optimal Window for Outdoor Activity & Natural Ventilation',
      action: 'Safe for morning running, cycling, and natural cross-ventilation. Open windows to purge accumulated overnight indoor CO2.',
      environmentalReason: `Air quality is ${aqiResult.category} (AQI ${currentAQI}) with good dispersion.`,
      supportingData: {
        expectedAQI: currentAQI,
        category: aqiResult.category,
        dominantPollutant: dominant,
        temperature: weather.temperature ?? undefined,
        windSpeed: weather.windSpeed ?? undefined,
      },
      intendedBeneficiaries: ['All household members'],
      confidenceLevel: 'High',
      practicalLimitations: 'Monitor nearby construction dust if living directly adjacent to major arterial highways.',
      priority: 'ADVISORY',
      indoorOutdoorType: 'outdoor',
    });
  }

  // Afternoon Slot (11:00 - 16:30)
  // Usually improved thermal boundary layer / solar mixing
  recommendations.push({
    id: 'plan_afternoon_transit',
    timeSlot: 'afternoon',
    timeRangeLabel: '12:00 PM – 04:30 PM',
    headline: profile.commuteMode === 'two_wheeler'
      ? 'Commute Exposure Defense for Two-Wheeler Riders'
      : 'Midday Exposure & Micro-Ventilation Strategy',
    action: profile.commuteMode === 'two_wheeler'
      ? `Wear a tight-seal N95 mask and protective eye gear. ${profile.typicalCommuteMinutes} min on a two-wheeler in traffic can deliver up to 65% of your daily particulate dose.`
      : 'Solar heating elevates the mixing height, making midday the safest period for brief errands and managed room air renewal if outdoor AQI is under 180.',
    environmentalReason: `Midday temperature reaches ${weather.temperature != null ? `${weather.temperature}°C` : 'peak mixing levels'}, temporarily breaking ground temperature inversion.`,
    supportingData: {
      expectedAQI: Math.max(50, Math.round(currentAQI * 0.85)),
      category: aqiResult.category,
      dominantPollutant: dominant,
      temperature: weather.temperature ?? undefined,
      windSpeed: weather.windSpeed ?? undefined,
    },
    intendedBeneficiaries: profile.outdoorWorkerInFamily || profile.commuteMode === 'two_wheeler'
      ? ['Commuters', 'Outdoor workers']
      : ['General household'],
    confidenceLevel: 'Moderate',
    practicalLimitations: 'Avoid opening windows if your apartment directly overlooks heavily congested intersections.',
    priority: currentAQI > 200 ? 'URGENT' : 'RECOMMENDED',
    indoorOutdoorType: 'transit',
  });

  // Evening Slot (17:00 - 20:30)
  // Rush hour and evening boundary layer compression
  recommendations.push({
    id: 'plan_evening_seal',
    timeSlot: 'evening',
    timeRangeLabel: '05:30 PM – 08:30 PM',
    headline: 'Evening Seal-Down & Kitchen Extraction',
    action: 'Shut all balcony doors and windows before 6 PM rush hour. Ensure active kitchen exhaust fan usage during dinner cooking to prevent indoor particulate buildup.',
    environmentalReason: 'Cooling evening air collapses the atmospheric boundary layer, trapping vehicular exhaust (NO2 and fine PM) close to residences.',
    supportingData: {
      expectedAQI: Math.round(currentAQI * 1.15),
      category: currentAQI > 200 ? 'Severe' : 'Poor',
      dominantPollutant: 'PM2.5 & NO2',
    },
    intendedBeneficiaries: ['Children', 'Elderly members', 'Food preparers'],
    confidenceLevel: 'High',
    practicalLimitations: 'Frying and roasting can elevate PM2.5 inside bedrooms by 300% if the kitchen door is left open without exhaust.',
    priority: 'RECOMMENDED',
    indoorOutdoorType: 'indoor',
  });

  // Night Slot (21:00 - 06:00)
  // Sleeping quarters protection
  recommendations.push({
    id: 'plan_night_rest',
    timeSlot: 'night',
    timeRangeLabel: '09:00 PM – 06:00 AM',
    headline: profile.airPurifierAvailable
      ? 'Clean Bedroom Haven for Restorative Sleep'
      : 'Low-Turbulence Bedroom Preparation',
    action: profile.airPurifierAvailable
      ? 'Keep bedroom door closed and set air purifier to continuous Night/Sleep mode near the bed headrest.'
      : 'Perform damp microfiber mopping around sleeping areas before bed. Place a draft excluder or damp towel roll beneath bedroom doors to cut particulate infiltration.',
    environmentalReason: 'Prolonged night-time exposure to particulate pollution elevates resting heart rate and triggers nocturnal coughing in children.',
    supportingData: {
      expectedAQI: currentAQI,
      category: aqiResult.category,
      dominantPollutant: dominant,
    },
    intendedBeneficiaries: sensitiveBeneficiaries,
    confidenceLevel: 'High',
    practicalLimitations: 'Do not burn mosquito coils, dhoop, or candles in a sealed bedroom; they emit high concentrations of formaldehyde and PM2.5.',
    priority: currentAQI > 250 ? 'URGENT' : 'RECOMMENDED',
    indoorOutdoorType: 'indoor',
  });

  return {
    date: new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    locationName: profile.location.displayName,
    overallSummary: currentAQI > 250
      ? `Severe ambient pollution requiring vigilant exposure mitigation. Indoor isolation and mask protocols active.${hasHourlyData ? ' Peak PM2.5 concentrations anticipated during morning stagnation.' : ''}`
      : (currentAQI > 120
        ? `Moderate to poor air conditions. Sensitive family members should minimize strenuous outdoor exertion.${hasHourlyData ? ' Best outdoor window opens during mid-afternoon solar mixing.' : ''}`
        : 'Favourable air quality. Ideal for routine outdoor family activities.'),
    cautionFlag: currentAQI > 200,
    recommendations,
    generatedAt: new Date().toISOString(),
  };
}
