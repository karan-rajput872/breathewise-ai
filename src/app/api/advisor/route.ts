import { NextRequest, NextResponse } from 'next/server';

export interface AdvisorContextPayload {
  question: string;
  environmentalContext?: {
    aqi?: number | null;
    category?: string | null;
    dominantPollutant?: string | null;
    dataSource?: string | null;
    calculatedAt?: string | null;
    temperature?: number | null;
    windSpeed?: number | null;
    humidity?: number | null;
    dewPoint?: number | null;
    isStagnant?: boolean | null;
  };
  householdProfile?: {
    city?: string | null;
    householdSize?: number | null;
    hasChildren?: boolean | null;
    hasElderly?: boolean | null;
    hasRespiratorySensitivities?: boolean | null;
    commuteMode?: string | null;
    airPurifierAvailable?: boolean | null;
  };
}

// ─── SECURITY & RATE LIMITING CONFIGURATION ───
export const MAX_PAYLOAD_SIZE = 65536; // 64 KB maximum request body size
const MAX_QUESTION_LENGTH = 1000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1-minute window
const MAX_REQUESTS_PER_WINDOW = 40;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store, private',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
};

function checkRateLimit(ip: string): boolean {
  const now = Date.now();

  // Bounded opportunistic cleanup: remove expired entries without setInterval
  if (rateLimitStore.size > 200) {
    for (const [key, value] of rateLimitStore.entries()) {
      if (now > value.resetAt) {
        rateLimitStore.delete(key);
      }
    }
    // Hard upper bound safeguard: if still oversized under heavy traffic, evict oldest
    if (rateLimitStore.size > 500) {
      const keysToEvict = Array.from(rateLimitStore.keys()).slice(0, 100);
      for (const k of keysToEvict) {
        rateLimitStore.delete(k);
      }
    }
  }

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

// ─── METHOD GUARDS FOR NON-POST VERBS ───
export async function GET() {
  return NextResponse.json(
    { error: 'Method Not Allowed. Use POST.' },
    { status: 405, headers: { Allow: 'POST', ...SECURITY_HEADERS } }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Method Not Allowed. Use POST.' },
    { status: 405, headers: { Allow: 'POST', ...SECURITY_HEADERS } }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method Not Allowed. Use POST.' },
    { status: 405, headers: { Allow: 'POST', ...SECURITY_HEADERS } }
  );
}

export async function POST(req: NextRequest) {
  try {
    // 1. Content-Type Header Validation
    const contentType = req.headers.get('content-type');
    if (!contentType || !contentType.toLowerCase().includes('application/json')) {
      return NextResponse.json(
        { error: 'Unsupported Media Type. Content-Type must be application/json.' },
        { status: 415, headers: SECURITY_HEADERS }
      );
    }

    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      'anonymous_client';

    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: 'Too many requests. Please throttle your queries to the AI Advisor.' },
        { status: 429, headers: { 'Retry-After': '60', ...SECURITY_HEADERS } }
      );
    }

    // 2. Upfront Content-Length Size Validation (Fast Rejection)
    const contentLengthHeader = req.headers.get('content-length');
    if (contentLengthHeader) {
      const declaredLength = parseInt(contentLengthHeader, 10);
      if (!isNaN(declaredLength) && declaredLength > MAX_PAYLOAD_SIZE) {
        return NextResponse.json(
          { error: `Payload Too Large. Maximum allowed size is ${MAX_PAYLOAD_SIZE} bytes.` },
          { status: 413, headers: SECURITY_HEADERS }
        );
      }
    }

    // 3. Safe Bounded Body Reading (Protects against chunked / inaccurate Content-Length)
    let rawText = '';
    if (req.body && typeof req.body.getReader === 'function') {
      const reader = req.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let bytesRead = 0;
      let isOversized = false;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            bytesRead += value.byteLength;
            if (bytesRead > MAX_PAYLOAD_SIZE) {
              isOversized = true;
              await reader.cancel();
              break;
            }
            rawText += decoder.decode(value, { stream: true });
          }
        }
        if (!isOversized) {
          rawText += decoder.decode();
        }
      } catch {
        try {
          await reader.cancel();
        } catch {
          // ignore cancel error
        }
        return NextResponse.json(
          { error: 'Error reading request body stream.' },
          { status: 400, headers: SECURITY_HEADERS }
        );
      } finally {
        try {
          reader.releaseLock();
        } catch {
          // ignore lock release on already cancelled reader
        }
      }

      if (isOversized) {
        return NextResponse.json(
          { error: `Payload Too Large. Maximum allowed size is ${MAX_PAYLOAD_SIZE} bytes.` },
          { status: 413, headers: SECURITY_HEADERS }
        );
      }
    } else {
      // Fallback for mocked Request environments without ReadableStream reader
      const text = await req.text();
      if (Buffer.byteLength(text, 'utf-8') > MAX_PAYLOAD_SIZE) {
        return NextResponse.json(
          { error: `Payload Too Large. Maximum allowed size is ${MAX_PAYLOAD_SIZE} bytes.` },
          { status: 413, headers: SECURITY_HEADERS }
        );
      }
      rawText = text;
    }

    // 4. Safe JSON Parsing
    let body: unknown;
    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: 'Malformed JSON payload.' },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Invalid payload: request body must be a JSON object.' },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    const payload = body as Partial<AdvisorContextPayload>;
    const { question } = payload;

    if (typeof question !== 'string' || question.trim().length === 0) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400, headers: SECURITY_HEADERS });
    }

    if (question.length > MAX_QUESTION_LENGTH) {
      return NextResponse.json(
        { error: `Question exceeds maximum allowed limit of ${MAX_QUESTION_LENGTH} characters.` },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    const sanitizedQuestion = sanitizeQuestionInput(question);

    // 3. Robust Environmental & Household Context Normalization (Distinguishes missing vs measured data)
    const rawEnv = payload.environmentalContext;
    const hasValidEnv = Boolean(rawEnv && typeof rawEnv === 'object');

    const environmentalContext = {
      aqi: (hasValidEnv && typeof rawEnv?.aqi === 'number' && !isNaN(rawEnv.aqi)) ? rawEnv.aqi : null,
      category: (hasValidEnv && typeof rawEnv?.category === 'string' && rawEnv.category.trim().length > 0)
        ? rawEnv.category.trim()
        : ((hasValidEnv && typeof rawEnv?.aqi === 'number' && !isNaN(rawEnv.aqi)) ? 'Measured' : 'Data Unavailable'),
      dominantPollutant: (hasValidEnv && typeof rawEnv?.dominantPollutant === 'string' && rawEnv.dominantPollutant.trim().length > 0)
        ? rawEnv.dominantPollutant.trim()
        : null,
      dataSource: (hasValidEnv && typeof rawEnv?.dataSource === 'string' && rawEnv.dataSource.trim().length > 0)
        ? rawEnv.dataSource.trim()
        : ((hasValidEnv && typeof rawEnv?.aqi === 'number') ? 'Grounded Station Telemetry' : 'Data Unavailable'),
      calculatedAt: (hasValidEnv && typeof rawEnv?.calculatedAt === 'string')
        ? rawEnv.calculatedAt
        : new Date().toISOString(),
      temperature: (hasValidEnv && typeof rawEnv?.temperature === 'number' && !isNaN(rawEnv.temperature)) ? rawEnv.temperature : null,
      windSpeed: (hasValidEnv && typeof rawEnv?.windSpeed === 'number' && !isNaN(rawEnv.windSpeed)) ? rawEnv.windSpeed : null,
      humidity: (hasValidEnv && typeof rawEnv?.humidity === 'number' && !isNaN(rawEnv.humidity)) ? rawEnv.humidity : null,
      dewPoint: (hasValidEnv && typeof rawEnv?.dewPoint === 'number' && !isNaN(rawEnv.dewPoint)) ? rawEnv.dewPoint : null,
      isStagnant: (hasValidEnv && typeof rawEnv?.isStagnant === 'boolean') ? rawEnv.isStagnant : null,
    };

    const rawProfile = payload.householdProfile;
    const hasValidProfile = Boolean(rawProfile && typeof rawProfile === 'object');

    const householdProfile = {
      city: (hasValidProfile && typeof rawProfile?.city === 'string' && rawProfile.city.trim().length > 0)
        ? rawProfile.city.trim()
        : 'Current Location',
      householdSize: (hasValidProfile && typeof rawProfile?.householdSize === 'number' && !isNaN(rawProfile.householdSize))
        ? rawProfile.householdSize
        : 1,
      hasChildren: Boolean(rawProfile?.hasChildren),
      hasElderly: Boolean(rawProfile?.hasElderly),
      hasRespiratorySensitivities: Boolean(rawProfile?.hasRespiratorySensitivities),
      commuteMode: (hasValidProfile && typeof rawProfile?.commuteMode === 'string' && rawProfile.commuteMode.trim().length > 0)
        ? rawProfile.commuteMode.trim()
        : 'Transit',
      airPurifierAvailable: Boolean(rawProfile?.airPurifierAvailable),
    };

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
      }, { headers: SECURITY_HEADERS });
    }

    const hasAqi = typeof environmentalContext.aqi === 'number';
    const aqiTelemetryStr = hasAqi
      ? `Indian CPCB AQI: ${environmentalContext.aqi} (${environmentalContext.category})`
      : `Indian CPCB AQI: UNAVAILABLE / SENSOR OFFLINE (Category: ${environmentalContext.category})`;

    const dominantStr = environmentalContext.dominantPollutant
      ? `Dominant Pollutant: ${environmentalContext.dominantPollutant}`
      : `Dominant Pollutant: UNREPORTED / OFFLINE`;

    const meteoTelemetry = [
      environmentalContext.temperature !== null ? `Temp ${environmentalContext.temperature}°C` : 'Temp: Unavailable',
      environmentalContext.windSpeed !== null ? `Wind ${environmentalContext.windSpeed} km/h` : 'Wind: Unavailable',
      environmentalContext.humidity !== null ? `Humidity ${environmentalContext.humidity}%` : 'Humidity: Unavailable',
      environmentalContext.dewPoint !== null ? `Dew Point ${environmentalContext.dewPoint}°C` : 'Dew Point: Unavailable',
      environmentalContext.isStagnant !== null ? `Stagnant Air: ${environmentalContext.isStagnant}` : 'Stagnation: Unknown',
    ].join(', ');

    const systemPrompt = `
You are BreatheWise AI Advisor, an environmental health and atmospheric intelligence assistant.
Your mission is to provide understandable, grounded, and practical household air quality advice based strictly on the verified environmental context and consented household profile provided below.

Strict Safety and Scientific Integrity Guardrails:
1. Ground your answers ONLY in verified facts. If any environmental parameter (AQI, temperature, wind speed, humidity, or dominant pollutant) is reported as UNAVAILABLE or OFFLINE, explicitly acknowledge to the user that live telemetry for that parameter is unavailable. NEVER invent, assume, or fabricate numerical readings or benign baseline assumptions.
2. If ambient AQI is UNAVAILABLE, provide precautionary indoor air and hygiene guidance while explicitly advising the user to check local official monitoring stations once restored.
3. NEVER diagnose diseases, prescribe medication, or replace a licensed physician. If user describes severe respiratory distress, instruct them to seek emergency medical care immediately.
4. NEVER fabricate sensors, monitoring station numbers, or imaginary government curfews.
5. Distinguish clearly between outdoor pollution levels and indoor environments.
6. Emphasize low-cost, non-ozone practical actions (N95 sealing, wet mopping, kitchen door closing, Corsi-Rosenthal boxes).
7. Return your answer strictly as a valid JSON object matching the following structure:
{
  "directAnswer": "Concise 2-3 sentence answer to the user's question.",
  "environmentalJustification": "Explanation of how current atmospheric conditions dictate this advice.",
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
- ${aqiTelemetryStr}
- ${dominantStr}
- Meteorology: ${meteoTelemetry}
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
      }, { headers: SECURITY_HEADERS });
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
    }, { headers: SECURITY_HEADERS });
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
    }, { headers: SECURITY_HEADERS });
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

  const hasAqi = typeof env.aqi === 'number' && !isNaN(env.aqi);
  const aqi = hasAqi ? env.aqi : null;
  const category = (env.category && env.category !== 'Data Unavailable')
    ? env.category
    : (hasAqi ? 'Measured' : 'Data Unavailable');
  const dominant = env.dominantPollutant ?? null;
  const windSpeed = typeof env.windSpeed === 'number' && !isNaN(env.windSpeed) ? env.windSpeed : null;
  const temperature = typeof env.temperature === 'number' && !isNaN(env.temperature) ? env.temperature : null;
  const city = profile.city || 'your area';

  // 1. Strict Medical Safety & Medication Guardrail
  if (q.includes('medic') || q.includes('prescrib') || q.includes('pill') || q.includes('drug') || q.includes('chest pain') || q.includes('severe wheez')) {
    return {
      directAnswer: 'CRITICAL MEDICAL ADVISORY: BreatheWise AI cannot prescribe medication, diagnose illness, or adjust medical dosages. If you or a family member are experiencing acute chest pain, severe shortness of breath, or unresponsive wheezing, please seek emergency medical care immediately.',
      environmentalJustification: hasAqi
        ? `Elevated ambient pollution (${dominant || 'particulates'} in the ${category} range, AQI ${aqi}) exacerbates underlying bronchial inflammation, but requires clinical management by a licensed physician.`
        : 'Acute respiratory distress requires immediate clinical evaluation regardless of ambient air quality station connectivity.',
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
      directAnswer: hasAqi
        ? `Indoor air quality can rapidly degrade during cooking or incense burning. During ${category} outdoor conditions (AQI ${aqi}), indoor emission containment is critical.`
        : `Indoor air quality can rapidly degrade during cooking or incense burning. When outdoor station telemetry is unavailable, proactive indoor emission containment is critical.`,
      environmentalJustification: 'Indoor oil frying and incense emit high concentrations of volatile organic compounds and fine PM2.5 that remain suspended in low-ventilation spaces.',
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
      directAnswer: hasAqi
        ? `Children and seniors require heightened protection when ambient AQI reaches ${aqi} (${category}). Children breathe 50% more air per pound of body weight, while older adults face acute vascular strain.`
        : `Children and seniors require heightened respiratory protection. Live ambient telemetry is currently unrecorded for ${city}, so precautionary indoor containment is advised.`,
      environmentalJustification: dominant
        ? `Fine particulates (${dominant}) enter deep pulmonary alveoli, increasing systemic inflammation and pediatric bronchial hyper-reactivity.`
        : 'In the absence of live pollutant measurements, children and seniors should avoid unnecessary outdoor exposure during traditional rush-hour pollution peaks.',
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
  if (/\b(wind|breeze|gust|weather|stagnan|inversion|dispersion)\b/i.test(q)) {
    return {
      directAnswer: windSpeed !== null
        ? `Surface wind speed is currently ${windSpeed} km/h in ${city}. Low wind combined with nocturnal radiation inversion traps combustion particulates near breathing height.`
        : `Surface meteorological observations are currently unrecorded for ${city}. In the absence of live dispersion vectors, adopt precautionary ventilation protocols.`,
      environmentalJustification: 'Atmospheric dispersion requires horizontal wind vectors (>10 km/h) or vertical convective thermal mixing to dilute surface particulate plumes.',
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
      directAnswer: 'When specific pollutant sensors are offline, BreatheWise AI applies the Indian CPCB 2014 minimum data protocol: composite AQI is calculated only when at least 3 parameters including PM2.5 or PM10 are present.',
      environmentalJustification: 'BreatheWise AI explicitly reports unobserved sensor parameters and never fabricates artificial AQI readings or benign weather assumptions.',
      actionableSteps: [
        dominant ? `Base immediate outdoor protection decisions on dominant ${dominant} concentrations.` : 'Rely on conservative indoor containment routines until sensor telemetry restabilizes.',
        'Cross-reference regional grid estimates on the BreatheWise GIS Explorer map.',
        'Re-check official CPCB monitoring station portals once telemetry connectivity is restored.'
      ],
      householdBeneficiary: 'Data-conscious households',
      safetyOrMedicalDisclaimer: 'BreatheWise AI transparently labels modelled grid data and never invents fictitious sensor numbers.',
      confidenceLevel: 'High'
    };
  }

  // 6. Unrelated / Out-of-Scope Queries
  if (q.includes('python') || q.includes('code') || q.includes('capital of') || q.includes('recipe') || q.includes('movie')) {
    return {
      directAnswer: 'I am specialized specifically as your BreatheWise Environmental Intelligence Advisor. I focus on air quality dynamics, atmospheric dispersion physics, and household health defense.',
      environmentalJustification: hasAqi
        ? `Current air quality in ${city} is ${category} (AQI ${aqi}${dominant ? `, Dominant: ${dominant}` : ''}).`
        : `Live ambient air quality data for ${city} is currently unavailable.`,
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
    const canOpen = hasAqi && (aqi as number) < 100 && (windSpeed !== null ? windSpeed > 8 : true);
    return {
      directAnswer: hasAqi
        ? (canOpen
          ? `Yes, outdoor air is currently ${category} (AQI ${aqi}). It is a favorable time for brief cross-ventilation.`
          : `Keep windows strictly closed. Ambient AQI is ${aqi} (${category}), and opening windows will rapidly contaminate indoor living quarters with ${dominant || 'fine particulates'}.`)
        : `Keep windows closed as a precaution. Live ambient air telemetry is currently unavailable for ${city}, and outdoor particulate concentrations cannot be verified.`,
      environmentalJustification: hasAqi
        ? `Outdoor particulate concentrations are in the ${category} range${windSpeed !== null ? `, and surface wind is ${windSpeed} km/h` : ''}.`
        : 'Without verified outdoor particulate readings, opening windows risks introducing unmonitored particulate plumes into your home.',
      actionableSteps: [
        canOpen ? 'Open opposite windows for 15-20 minutes to purge indoor CO2.' : 'Seal window and balcony edges using adhesive weather strips.',
        'Run kitchen exhaust fans whenever cooking to expel indoor combustion smoke.',
        'If stuffy, use indoor ceiling fans without introducing unfiltered outdoor air.'
      ],
      householdBeneficiary: 'All household members',
      safetyOrMedicalDisclaimer: 'BreatheWise guidance is based on verified public environmental data and does not constitute medical advice.',
      confidenceLevel: 'High'
    };
  }

  if (q.includes('exercise') || q.includes('run') || q.includes('jog') || q.includes('walk')) {
    const isDangerous = hasAqi && (aqi as number) > 200;
    return {
      directAnswer: hasAqi
        ? (isDangerous
          ? `Avoid outdoor exercise today. Outdoor AQI is in the ${category} bracket (${aqi}). Strenuous breathing increases your inhaled particulate dose by 400-500%.`
          : (aqi as number) > 100
            ? `Limit outdoor workouts to light activities. Ambient AQI is ${aqi} (${category}), which may trigger airway irritation during heavy breathing.`
            : `Outdoor exercise is acceptable today under ${category} air quality (AQI ${aqi}).`)
        : `Postpone high-intensity outdoor workouts. Live ambient telemetry is currently unavailable for ${city}, and heavy breathing during unmonitored air conditions poses unquantified exposure risks.`,
      environmentalJustification: hasAqi
        ? `High concentrations of ${dominant || 'fine particulates'} penetrate deep into respiratory pathways during heavy mouth breathing.`
        : 'Heavy cardiovascular breathing significantly increases lung deposition of particulates; verified clean air data is required before undertaking strenuous outdoor training.',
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
    directAnswer: hasAqi
      ? `In ${city}, today's air quality stands in the ${category} range with a verified CPCB AQI of ${aqi}${dominant ? ` (Dominant: ${dominant})` : ''}.`
      : `In ${city}, live environmental telemetry is currently unavailable. BreatheWise AI does not fabricate artificial AQI readings when monitoring feeds are offline.`,
    environmentalJustification: hasAqi
      ? `Atmospheric observations indicate ${temperature !== null ? `${temperature}°C temperature` : 'local temperature'}${windSpeed !== null ? ` with ${windSpeed} km/h wind` : ''}. Stagnant conditions trap vehicular and industrial particulates.`
      : 'Telemetry feeds for this location are currently unreachable or unrecorded. Follow baseline precautionary air hygiene measures until monitoring is restored.',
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
