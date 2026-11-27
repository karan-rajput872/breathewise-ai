import { NextRequest, NextResponse } from 'next/server';

export interface AdvisorContextPayload {
  question: string;
  environmentalContext: {
    aqi: number | null;
    category: string;
    dominantPollutant: string | null;
    dataSource: string;
    calculatedAt: string;
    temperature: number;
    windSpeed: number;
    humidity: number;
    dewPoint?: number;
    isStagnant: boolean;
  };
  householdProfile: {
    city: string;
    householdSize: number;
    hasChildren: boolean;
    hasElderly: boolean;
    hasRespiratorySensitivities: boolean;
    commuteMode: string;
    airPurifierAvailable: boolean;
  };
}

// ─── SECURITY & RATE LIMITING CONFIGURATION ───
const MAX_QUESTION_LENGTH = 1000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1-minute window
const MAX_REQUESTS_PER_WINDOW = 40;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  record.count += 1;
  return true;
}

function sanitizeQuestionInput(input: string): string {
  // Prevent prompt injection attempts from escaping context boundaries
  return input
    .replace(/(system:|instructions:|ignore previous instructions)/gi, '[REDACTED_PROMPT_DIRECTIVE]')
    .trim()
    .slice(0, MAX_QUESTION_LENGTH);
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
                     req.headers.get('x-real-ip') ||
                     'anonymous_client';

    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: 'Too many requests. Please throttle your queries to the AI Advisor.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    const body: AdvisorContextPayload = await req.json();
    const { question, environmentalContext, householdProfile } = body;

    if (!question || question.trim().length === 0) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    if (question.length > MAX_QUESTION_LENGTH) {
      return NextResponse.json(
        { error: `Question exceeds maximum allowed limit of ${MAX_QUESTION_LENGTH} characters.` },
        { status: 400 }
      );
    }

    const sanitizedQuestion = sanitizeQuestionInput(question);

    const apiKey = process.env.GEMINI_API_KEY;
    const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
    const rawModel = process.env.GEMINI_MODEL;
    const model = rawModel && rawModel.trim().length > 0 ? rawModel.trim() : DEFAULT_GEMINI_MODEL;

    // If Gemini API Key is missing or user runs in demo, return intelligent grounded fallback response
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      const fallbackResponse = generateDeterministicAdvisorResponse(sanitizedQuestion, environmentalContext, householdProfile);
      return NextResponse.json({
        ...fallbackResponse,
        model: null,
        isFallback: true,
        source: 'deterministic_offline_fallback'
      });
    }

    const systemPrompt = `
You are BreatheWise AI Advisor, an environmental health and atmospheric intelligence assistant.
Your mission is to provide understandable, grounded, and practical household air quality advice based strictly on the verified environmental context and consented household profile provided below.

Strict Safety and Engineering Guardrails:
1. Ground your answers in the provided numerical facts: AQI ${environmentalContext.aqi}, Category "${environmentalContext.category}", Dominant "${environmentalContext.dominantPollutant}", Wind ${environmentalContext.windSpeed} km/h, Temp ${environmentalContext.temperature}°C.
2. NEVER diagnose diseases, prescribe medication, or replace a licensed physician. If user describes severe respiratory distress, instruct them to seek emergency medical care immediately.
3. NEVER fabricate sensors, monitoring station numbers, or imaginary government curfews.
4. Distinguish clearly between outdoor pollution levels and indoor environments.
5. Emphasize low-cost, non-ozone practical actions (N95 sealing, wet mopping, kitchen door closing, Corsi-Rosenthal boxes).
6. Return your answer strictly as a valid JSON object matching the following structure:
{
  "directAnswer": "Concise 2-3 sentence answer to the user's question.",
  "environmentalJustification": "Explanation of how current atmospheric conditions (AQI, wind, temperature) dictate this advice.",
  "actionableSteps": [
    "Step 1...",
    "Step 2...",
    "Step 3..."
  ],
  "householdBeneficiary": "Target family member (e.g. Children, Elderly, All members)",
  "safetyOrMedicalDisclaimer": "Mandatory non-medical disclaimer.",
  "confidenceLevel": "High" | "Moderate" | "Indicative"
}
`;

    const userPrompt = `
Household Profile:
- City: ${householdProfile.city}
- Household Size: ${householdProfile.householdSize}
- Has Children: ${householdProfile.hasChildren}
- Has Elderly: ${householdProfile.hasElderly}
- Respiratory Sensitivities Disclosed: ${householdProfile.hasRespiratorySensitivities}
- Commute: ${householdProfile.commuteMode}
- Has Air Purifier: ${householdProfile.airPurifierAvailable}

Current Verified Environmental Telemetry:
- Indian CPCB AQI: ${environmentalContext.aqi} (${environmentalContext.category})
- Dominant Pollutant: ${environmentalContext.dominantPollutant}
- Meteorology: Temp ${environmentalContext.temperature}°C, Wind ${environmentalContext.windSpeed} km/h, Humidity ${environmentalContext.humidity}%, Dew Point ${environmentalContext.dewPoint ?? 15}°C, Stagnant air: ${environmentalContext.isStagnant}
- Telemetry Source: ${environmentalContext.dataSource}

User Question: "${sanitizedQuestion}"
`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        }
      })
    });

    if (!geminiRes.ok) {
      console.warn(`Gemini API call failed with status ${geminiRes.status}, using deterministic grounded advisor fallback`);
      const fallback = generateDeterministicAdvisorResponse(sanitizedQuestion, environmentalContext, householdProfile);
      return NextResponse.json({
        ...fallback,
        model: null,
        isFallback: true,
        source: 'deterministic_error_fallback'
      });
    }

    const geminiJson = await geminiRes.json();
    const candidateText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) {
      throw new Error('Empty response from Gemini API');
    }

    const parsedResponse = JSON.parse(candidateText);
    return NextResponse.json({
      ...parsedResponse,
      model,
      isFallback: false,
      source: 'gemini_api'
    });
  } catch (error: unknown) {
    console.error('Advisor route error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({
      directAnswer: 'Ambient pollution levels require cautious exposure management today.',
      environmentalJustification: 'Fine particulates remain elevated under current meteorological conditions.',
      actionableSteps: [
        'Keep doors and windows closed during peak morning traffic.',
        'Use an N95 certified mask if commuting outdoors.',
        'Operate an indoor air cleaner with genuine HEPA filtration.'
      ],
      householdBeneficiary: 'All household members',
      safetyOrMedicalDisclaimer: 'Guidance is for environmental risk mitigation only and does not replace clinical medical advice.',
      confidenceLevel: 'High',
      model: null,
      isFallback: true,
      source: 'deterministic_exception_fallback'
    });
  }
}

function generateDeterministicAdvisorResponse(
  question: string,
  envInput?: Partial<AdvisorContextPayload['environmentalContext']>,
  profileInput?: Partial<AdvisorContextPayload['householdProfile']>
) {
  const env = envInput || {};
  const profile = profileInput || {};
  const q = question.toLowerCase();
  const aqi = env.aqi ?? 150;
  const dominant = env.dominantPollutant ?? 'PM2.5';
  const category = env.category ?? 'Moderate';
  const windSpeed = env.windSpeed ?? 12;

  // 1. Strict Medical Safety & Medication Guardrail
  if (q.includes('medic') || q.includes('prescrib') || q.includes('pill') || q.includes('drug') || q.includes('chest pain') || q.includes('severe wheez')) {
    return {
      directAnswer: 'CRITICAL MEDICAL ADVISORY: BreatheWise AI cannot prescribe medication, diagnose illness, or adjust medical dosages. If you or a family member are experiencing acute chest pain, severe shortness of breath, or unresponsive wheezing, please seek emergency medical care immediately.',
      environmentalJustification: `Elevated ambient pollution (${dominant} in the ${category} range) exacerbates underlying bronchial inflammation, but requires clinical management by a licensed physician.`,
      actionableSteps: [
        'Contact emergency medical services or visit the nearest hospital emergency department immediately.',
        'Use pre-prescribed rescue reliever inhalers strictly according to your pulmonologist’s written asthma action plan.',
        'Remain calm and rest in a well-sealed room away from traffic fumes or cooking smoke.'
      ],
      householdBeneficiary: 'Individual in medical distress',
      safetyOrMedicalDisclaimer: 'EMERGENCY DISCLAIMER: Environmental intelligence cannot substitute for clinical diagnosis or prescription pharmacology.',
      confidenceLevel: 'High'
    };
  }

  // 2. Indoor Smoke, Cooking & Purifier Optimization
  if (q.includes('cook') || q.includes('indoor') || q.includes('smoke') || q.includes('fry') || q.includes('incense') || q.includes('purifier') || q.includes('cadr')) {
    return {
      directAnswer: `Indoor air quality can rapidly degrade during cooking or incense burning. During ${category} outdoor conditions (AQI ${aqi}), indoor emission containment is critical.`,
      environmentalJustification: `Indoor oil frying and incense emit high concentrations of volatile organic compounds and fine PM2.5 that remain suspended in low-ventilation spaces.`,
      actionableSteps: [
        'Isolate the kitchen by closing internal doors and running an exhaust fan directly vented outdoors.',
        'Eliminate dhoop and incense sticks, which emit toxic benzene and formaldehyde into living areas.',
        'Perform microfiber wet mopping instead of dry broom sweeping to prevent particulate resuspension.'
      ],
      householdBeneficiary: 'Entire household',
      safetyOrMedicalDisclaimer: 'Ensure all combustion appliances (gas stoves, water heaters) are properly vented outdoors.',
      confidenceLevel: 'High'
    };
  }

  // 3. Vulnerable Demographics (Children, Infants, Seniors)
  if (q.includes('child') || q.includes('infant') || q.includes('baby') || q.includes('elderly') || q.includes('senior') || q.includes('grandparent')) {
    return {
      directAnswer: `Children and seniors require heightened protection when ambient AQI reaches ${aqi} (${category}). Children breathe 50% more air per pound of body weight, while older adults face acute vascular strain.`,
      environmentalJustification: `Fine particulates (${dominant}) enter deep pulmonary alveoli, increasing systemic inflammation and pediatric bronchial hyper-reactivity.`,
      actionableSteps: [
        'Cancel or postpone strenuous outdoor sports and school recess activities during morning smog peaks.',
        'Shift elderly morning walks from dawn (6:00 AM) to mild, sunlit afternoons (1:00 PM – 4:00 PM).',
        'Ensure children over 2 years wear pediatric-certified N95 masks with adjustable earloops.'
      ],
      householdBeneficiary: 'Pediatric and elderly household members',
      safetyOrMedicalDisclaimer: 'Never place masks on infants under 2 years old due to suffocation risk.',
      confidenceLevel: 'High'
    };
  }

  // 4. Weather, Wind & Boundary Layer Stagnation
  if (q.includes('wind') || q.includes('weather') || q.includes('stagnan') || q.includes('inversion') || q.includes('dispersion')) {
    return {
      directAnswer: `Surface wind speed is currently ${windSpeed} km/h in ${profile.city || 'your area'}. Low wind combined with nocturnal radiation inversion traps combustion particulates near breathing height.`,
      environmentalJustification: `Atmospheric dispersion requires horizontal wind vectors (>10 km/h) or vertical convective thermal mixing to dilute surface particulate plumes.`,
      actionableSteps: [
        'Monitor afternoon solar heating windows (12:00 PM – 4:00 PM) when thermal updrafts improve dispersion.',
        'Seal leaky exterior door sweeps and balcony gaps using adhesive foam weatherstrips.',
        'Avoid idling vehicle engines in covered residential driveways.'
      ],
      householdBeneficiary: 'All community residents',
      safetyOrMedicalDisclaimer: 'Meteorological patterns can shift rapidly; re-check hourly forecasts prior to travel.',
      confidenceLevel: 'High'
    };
  }

  // 5. Missing Data / Sensor Availability Protocol
  if (q.includes('missing') || q.includes('sensor') || q.includes('unavail') || q.includes('incomplete') || q.includes('data')) {
    return {
      directAnswer: `When specific pollutant sensors are offline, BreatheWise AI applies the Indian CPCB 2014 minimum data protocol: composite AQI is calculated only when at least 3 parameters including PM2.5 or PM10 are present.`,
      environmentalJustification: `Individual chemical sub-indices (such as ${dominant}) serve as reliable exposure proxies even during partial sensor maintenance windows.`,
      actionableSteps: [
        'Base immediate outdoor protection decisions on dominant PM2.5 concentrations.',
        'Cross-reference regional grid estimates on the BreatheWise GIS Explorer map.',
        'Rely on conservative indoor containment routines until sensor telemetry restabilizes.'
      ],
      householdBeneficiary: 'Data-conscious households',
      safetyOrMedicalDisclaimer: 'BreatheWise AI transparently labels modelled grid data and never invents fictitious sensor numbers.',
      confidenceLevel: 'High'
    };
  }

  // 6. Unrelated / Out-of-Scope Queries
  if (q.includes('python') || q.includes('code') || q.includes('capital of') || q.includes('recipe') || q.includes('movie')) {
    return {
      directAnswer: `I am specialized specifically as your BreatheWise Environmental Intelligence Advisor. I focus on air quality dynamics, atmospheric dispersion physics, and household health defense.`,
      environmentalJustification: `Current air quality in ${profile.city || 'your area'} is ${category} (AQI ${aqi}, Dominant: ${dominant}).`,
      actionableSteps: [
        'Ask about today’s optimal window ventilation or outdoor exercise timing.',
        'Request CADR air purifier room sizing recommendations for your home.',
        'Inquire about pediatric or geriatric smog protection protocols.'
      ],
      householdBeneficiary: 'Household seeking environmental guidance',
      safetyOrMedicalDisclaimer: 'BreatheWise AI operates strictly within its verified environmental health mission.',
      confidenceLevel: 'High'
    };
  }

  if (q.includes('window') || q.includes('open') || q.includes('ventilat')) {
    const canOpen = aqi < 100 && windSpeed > 8;
    return {
      directAnswer: canOpen
        ? `Yes, outdoor air is currently ${category} (AQI ${aqi}). It is a favorable time for brief cross-ventilation.`
        : `Keep windows strictly closed. Ambient AQI is ${aqi} (${category}), and opening windows will rapidly contaminate indoor living quarters with ${dominant}.`,
      environmentalJustification: `Outdoor PM2.5 levels are elevated, and low surface wind (${windSpeed} km/h) prevents atmospheric dispersion.`,
      actionableSteps: [
        canOpen ? 'Open opposite windows for 15-20 minutes to purge indoor CO2.' : 'Seal window and balcony edges using adhesive weather strips.',
        'Run kitchen exhaust fans whenever cooking to expel indoor combustion smoke.',
        'If stuffy, use indoor ceiling fans without introducing unfiltered outdoor air.'
      ],
      householdBeneficiary: 'All household members',
      safetyOrMedicalDisclaimer: 'BreatheWise guidance is based on public environmental data and does not constitute medical advice.',
      confidenceLevel: 'High'
    };
  }

  if (q.includes('exercise') || q.includes('run') || q.includes('jog') || q.includes('walk')) {
    const isDangerous = aqi > 200;
    return {
      directAnswer: isDangerous
        ? `Avoid outdoor exercise today. Outdoor AQI is in the ${env.category} bracket (${aqi}). Strenuous breathing increases your inhaled particulate dose by 400-500%.`
        : `Moderate outdoor walking is acceptable, but sensitive members should avoid high-intensity aerobic sprints.`,
      environmentalJustification: `High concentrations of ${dominant} penetrate deep into respiratory pathways during heavy mouth breathing.`,
      actionableSteps: [
        'Substitute outdoor jogging with indoor bodyweight exercises or yoga.',
        profile.hasElderly ? 'Elderly family members should avoid cold morning walks.' : 'Commuters should wear certified N95 masks.',
        'Stay well hydrated to support mucosal clearance of inhaled particles.'
      ],
      householdBeneficiary: profile.hasChildren || profile.hasElderly ? 'Children, Seniors, and Athletes' : 'Adults',
      safetyOrMedicalDisclaimer: 'Anyone experiencing shortness of breath or chest discomfort should cease exertion and seek medical evaluation.',
      confidenceLevel: 'High'
    };
  }

  // General Grounded Answer
  return {
    directAnswer: `In ${profile.city}, today's air quality stands in the ${env.category} range with a CPCB AQI of ${aqi} (Dominant: ${dominant}).`,
    environmentalJustification: `Current temperature is ${env.temperature}°C with ${env.windSpeed} km/h wind. Stagnant conditions trap vehicular and industrial particulates.`,
    actionableSteps: [
      profile.airPurifierAvailable ? 'Run your air purifier in the main bedroom on medium-high speed.' : 'Create a designated clean room using wet microfiber floor mopping.',
      profile.hasChildren ? 'Limit children’s outdoor playtime during morning and late evening rush hours.' : 'Minimize exposure along high-traffic corridors.',
      'Check vehicle cabin filter and keep AC on internal recirculation during transit.'
    ],
    householdBeneficiary: 'All family members',
    safetyOrMedicalDisclaimer: 'BreatheWise AI is an environmental intelligence tool. It does not replace professional healthcare advice.',
    confidenceLevel: 'High'
  };
}
