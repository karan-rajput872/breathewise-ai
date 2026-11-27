export interface CADRCalculationInput {
  roomLengthFeet: number;
  roomWidthFeet: number;
  ceilingHeightFeet?: number; // default 9ft
  targetACH?: number; // Air Changes per Hour (default 4.8 for standard HEPA / 5 for high risk)
  outdoorPollutionLevel: 'Moderate' | 'Poor' | 'Very Poor' | 'Severe';
  indoorPollutionSources: ('cooking' | 'incense_smoke' | 'pets' | 'poor_sealing')[];
  budgetLevel: 'low_cost' | 'moderate' | 'premium';
}

export interface CADRRecommendationResult {
  roomAreaSqFt: number;
  roomVolumeCuFt: number;
  recommendedCADRCfm: number; // Cubic feet per minute
  recommendedCADRM3h: number; // Cubic meters per hour
  targetACH: number;
  estimatedPM25ReductionPercent: number;
  fanSpeedGuidance: string;
  purifierPlacementTip: string;
  practicalLowCostInterventions: {
    title: string;
    description: string;
    costEstimate: string;
    caution: string;
  }[];
  criticalSafetyWarnings: string[];
}

export function calculateCADRRequirements(input: CADRCalculationInput): CADRRecommendationResult {
  const height = input.ceilingHeightFeet || 9;
  const areaSqFt = input.roomLengthFeet * input.roomWidthFeet;
  const volumeCuFt = areaSqFt * height;

  // AHAM 2/3 Rule baseline: CADR (cfm) = (Room Area sq ft * 2) / 3
  // For severe pollution episodes, 5 ACH (Air Changes per Hour) is recommended:
  // CADR (cfm) = (Volume cu ft * ACH) / 60
  let targetACH = input.targetACH || 4.8;
  if (input.outdoorPollutionLevel === 'Severe' || input.outdoorPollutionLevel === 'Very Poor') {
    targetACH = Math.max(targetACH, 5.0);
  }
  if (input.indoorPollutionSources.includes('cooking') || input.indoorPollutionSources.includes('incense_smoke')) {
    targetACH = Math.max(targetACH, 5.5);
  }

  const recommendedCADRCfm = Math.round((volumeCuFt * targetACH) / 60);
  const recommendedCADRM3h = Math.round(recommendedCADRCfm * 1.699); // 1 CFM ≈ 1.699 m³/h

  const lowCostActions = [
    {
      title: 'Kitchen Positive Extraction & Door Damming',
      description: 'Always close the kitchen door during tadka, frying or chapati roasting and turn on exhaust fans. Cooking emissions can spike indoor PM2.5 above 400 µg/m³ within 15 minutes.',
      costEstimate: 'Free / ₹0',
      caution: 'Ensure the exhaust fan vents directly outdoors, not into an unventilated lightwell.',
    },
    {
      title: 'Wet Mopping with Microfiber over Dry Sweeping',
      description: 'Broom sweeping resuspends coarse dust (PM10) and settling fine particles into the breathing zone. Wet mopping traps settled particles without aerodynamic turbulence.',
      costEstimate: '₹150 - ₹300 (Microfiber mop)',
      caution: 'Allow floors to air-dry without creating prolonged mould-promoting humidity.',
    },
    {
      title: 'Door Sweep / Foam Weather Stripping on Balconies',
      description: 'Up to 60-70% of outdoor fine particulate penetrates through 2-5mm gaps under entrance and balcony sliding doors during winter smog inversion.',
      costEstimate: '₹200 - ₹500 (Self-adhesive foam strip)',
      caution: 'Do not seal off emergency escape pathways or combustion appliance vents.',
    },
  ];

  if (input.budgetLevel === 'low_cost') {
    lowCostActions.push({
      title: 'Targeted Room Containment Strategy',
      description: 'During severe spikes, isolate one central bedroom as a "Clean Air Haven" rather than attempting to clean an entire multi-room flat with inadequate ventilation.',
      costEstimate: 'Zero cost adjustment',
      caution: 'Keep non-essential movement into and out of the designated clean haven restricted.',
    });
  }

  const warnings = [
    'CRITICAL: NEVER use ozone-generating air "sterilizers", ionizing wands, or non-certified plasma gadgets. Ozone is a potent lung irritant that worsens asthma.',
    'DIY Corsi-Rosenthal boxes must use genuine MERV 13 / HEPA filters and enclosed box fans without flammable wiring.',
    'No air purifier eliminates 100% of gaseous toxins without an active coconut-shell granular carbon layer.',
  ];

  return {
    roomAreaSqFt: areaSqFt,
    roomVolumeCuFt: volumeCuFt,
    recommendedCADRCfm,
    recommendedCADRM3h,
    targetACH,
    estimatedPM25ReductionPercent: input.outdoorPollutionLevel === 'Severe' ? 75 : 85,
    fanSpeedGuidance: input.outdoorPollutionLevel === 'Severe'
      ? 'Run purifier on TURBO for the initial 45 minutes after room sealing, then step down to MEDIUM for continuous quiet filtration.'
      : 'Maintain on AUTO or LOW-MEDIUM speed continuously.',
    purifierPlacementTip: 'Place purifier at least 1.5 to 2 feet away from walls and corners, elevated 1 foot off the ground, near breathing height rather than tucked behind sofas.',
    practicalLowCostInterventions: lowCostActions,
    criticalSafetyWarnings: warnings,
  };
}
