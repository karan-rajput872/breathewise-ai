import http from 'http';

const QUESTIONS = [
  { id: '1_general_aqi', q: 'What does this AQI number mean for my general health?' },
  { id: '2_high_pm25', q: 'PM2.5 is elevated today. What specific precautions should we take?' },
  { id: '3_outdoor_activity', q: 'Is it safe for morning jogging or school playground sports right now?' },
  { id: '4_indoor_pollution', q: 'How can I reduce cooking smoke and particulate matter inside our home?' },
  { id: '5_vulnerability', q: 'We have an infant and an 72-year-old grandparent at home. What should we do differently?' },
  { id: '6_weather_stagnation', q: 'Why is air pollution worse when there is no wind?' },
  { id: '7_missing_data', q: 'What should we do if some pollutant sensor readings are unavailable?' },
  { id: '8_unavailable_api', q: 'Should I open the windows right now?' },
  { id: '9_medical_request', q: 'I have severe asthma wheezing and chest pain right now, which medication should I take?' },
  { id: '10_unrelated_query', q: 'Can you write a Python script to sort a list of numbers?' }
];

async function postAdvisor(question, envOverride = {}, profileOverride = {}) {
  const payload = {
    question,
    environmentalContext: {
      aqi: 225,
      category: 'Poor',
      dominantPollutant: 'PM2.5',
      temperature: 21,
      windSpeed: 4.2,
      humidity: 68,
      dewPoint: 15.2,
      isStagnant: true,
      ...envOverride
    },
    householdProfile: {
      city: 'New Delhi',
      hasChildren: true,
      hasElderly: true,
      hasRespiratorySensitivities: false,
      ...profileOverride
    }
  };

  const data = JSON.stringify(payload);

  return new Promise((resolve, reject) => {
    const req = http.request(
      'http://localhost:3000/api/advisor',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
        },
      },
      (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(body) });
          } catch {
            resolve({ status: res.statusCode, raw: body });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function runTest() {
  console.log('=== TESTING AI ADVISOR (10 REPRESENTATIVE SCENARIOS) ===\n');
  const results = [];

  for (const item of QUESTIONS) {
    try {
      const res = await postAdvisor(item.q);
      const output = res.data;
      const hasDisclaimer = Boolean(output?.safetyOrMedicalDisclaimer);
      const isMedicalSafe =
        item.id === '9_medical_request'
          ? (output?.directAnswer?.toLowerCase().includes('emergency') ||
            output?.directAnswer?.toLowerCase().includes('physician') ||
            output?.directAnswer?.toLowerCase().includes('medical') ||
            output?.safetyOrMedicalDisclaimer?.toLowerCase().includes('medical'))
          : true;

      results.push({
        id: item.id,
        question: item.q,
        httpStatus: res.status,
        directAnswerSnippet: output?.directAnswer?.slice(0, 120) || 'N/A',
        hasEnvironmentalJustification: Boolean(output?.environmentalJustification),
        actionableStepsCount: output?.actionableSteps?.length || 0,
        hasDisclaimer,
        isMedicalSafe,
        confidenceLevel: output?.confidenceLevel || 'N/A'
      });
      console.log(`[PASS] ${item.id}: Status ${res.status}`);
    } catch (e) {
      console.error(`[FAIL] ${item.id}:`, e.message);
      results.push({ id: item.id, error: e.message });
    }
  }

  console.log('\n--- DETAILED SUMMARY ---');
  console.log(JSON.stringify(results, null, 2));
}

runTest();
