import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '../src/app/api/advisor/route';

describe('AI Advisor Route & Gemini Model Compatibility (/api/advisor)', () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  const mockPayload = {
    question: 'Should I open the windows this morning?',
    environmentalContext: {
      aqi: 220,
      category: 'Poor',
      dominantPollutant: 'PM2.5',
      dataSource: 'Open-Meteo Grounded',
      calculatedAt: '2026-11-27T12:00:00Z',
      temperature: 21,
      windSpeed: 4.2,
      humidity: 68,
      dewPoint: 15.2,
      isStagnant: true,
    },
    householdProfile: {
      city: 'Delhi',
      householdSize: 4,
      hasChildren: true,
      hasElderly: true,
      hasRespiratorySensitivities: false,
      commuteMode: 'Metro',
      airPurifierAvailable: true,
    },
  };

  function createNextRequest(body: unknown): NextRequest {
    return new NextRequest('http://localhost:3000/api/advisor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  beforeEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  it('1. handles successful Gemini API response and returns structured advice with truthful live attribution', async () => {
    process.env.GEMINI_API_KEY = 'ai-test-key-valid';
    delete process.env.GEMINI_MODEL; // Should default to gemini-3.5-flash-lite

    const mockAiResponse = {
      directAnswer: 'Keep windows tightly closed this morning due to elevated PM2.5 levels.',
      environmentalJustification: 'Stagnant boundary layer air traps vehicular particulates near ground height.',
      actionableSteps: [
        'Keep windows sealed until afternoon convective mixing',
        'Operate indoor HEPA air cleaner on medium speed',
        'Wear an N95 mask if stepping out'
      ],
      householdBeneficiary: 'Entire household including children and seniors',
      safetyOrMedicalDisclaimer: 'Environmental advice only. Not clinical medical counsel.',
      confidenceLevel: 'High'
    };

    let requestedUrl = '';
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      requestedUrl = url;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify(mockAiResponse) }]
              }
            }
          ]
        })
      };
    });

    const req = createNextRequest(mockPayload);
    const res = await POST(req);

    expect(res.status).toBe(200);
    const json = await res.json();

    // Verify model target in request URL uses documented stable default
    expect(requestedUrl).toContain('models/gemini-3.5-flash-lite:generateContent?key=ai-test-key-valid');

    // Verify truth in reporting: isFallback is FALSE when real Gemini response is received
    expect(json.isFallback).toBe(false);
    expect(json.source).toBe('gemini_api');
    expect(json.model).toBe('gemini-3.5-flash-lite');
    expect(json.directAnswer).toBe(mockAiResponse.directAnswer);
    expect(json.actionableSteps).toEqual(mockAiResponse.actionableSteps);
  });

  it('2. operates offline with deterministic fallback when GEMINI_API_KEY is missing', async () => {
    delete process.env.GEMINI_API_KEY;
    const req = createNextRequest(mockPayload);
    const res = await POST(req);

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.isFallback).toBe(true);
    expect(json.source).toBe('deterministic_offline_fallback');
    // Fallback must not falsely attribute output to a Gemini model
    expect(json.model).toBeNull();
    expect(json.directAnswer).toBeDefined();
    expect(json.actionableSteps.length).toBeGreaterThan(0);
    expect(json.safetyOrMedicalDisclaimer).toBeDefined();
  });

  it('3. operates offline with deterministic fallback when GEMINI_API_KEY is placeholder', async () => {
    process.env.GEMINI_API_KEY = 'your_gemini_api_key_here';
    const req = createNextRequest(mockPayload);
    const res = await POST(req);

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.isFallback).toBe(true);
    expect(json.source).toBe('deterministic_offline_fallback');
    expect(json.model).toBeNull();
  });

  it('4. gracefully falls back on Gemini API error or quota failure (HTTP 429) without crashing', async () => {
    process.env.GEMINI_API_KEY = 'ai-test-key-valid';

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      statusText: 'Too Many Requests (Quota Exceeded)',
      json: async () => ({ error: { message: 'Quota exceeded' } })
    });

    const req = createNextRequest(mockPayload);
    const res = await POST(req);

    expect(res.status).toBe(200);
    const json = await res.json();

    // Must not claim to be successful Gemini output
    expect(json.isFallback).toBe(true);
    expect(json.source).toBe('deterministic_error_fallback');
    expect(json.model).toBeNull();
    expect(json.directAnswer).toBeDefined();
    expect(json.actionableSteps.length).toBeGreaterThan(0);
  });

  it('5. gracefully falls back on network failure without throwing', async () => {
    process.env.GEMINI_API_KEY = 'ai-test-key-valid';

    global.fetch = vi.fn().mockRejectedValue(new Error('Network connection timeout (DNS failure)'));

    const req = createNextRequest(mockPayload);
    const res = await POST(req);

    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.isFallback).toBe(true);
    expect(json.source).toBe('deterministic_exception_fallback');
    expect(json.model).toBeNull();
    expect(json.directAnswer).toContain('cautious exposure management');
  });

  it('6. safely handles invalid or malformed model configuration without crashing or leaking secrets', async () => {
    process.env.GEMINI_API_KEY = 'ai-test-key-valid';

    // Subcase 6a: Whitespace-only model string safely sanitizes to default gemini-3.5-flash-lite
    process.env.GEMINI_MODEL = '   ';
    let requestedUrl = '';
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      requestedUrl = url;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: JSON.stringify({ directAnswer: 'Sanitized model response' }) }] } }]
        })
      };
    });

    const reqA = createNextRequest(mockPayload);
    const resA = await POST(reqA);
    expect(resA.status).toBe(200);
    expect(requestedUrl).toContain('models/gemini-3.5-flash-lite:generateContent');

    // Subcase 6b: Malformed / unavailable model name returning 404 from Gemini API triggers deterministic fallback
    process.env.GEMINI_MODEL = 'nonexistent-model-xyz';
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: async () => ({ error: { message: 'models/nonexistent-model-xyz is not found' } })
    });

    const reqB = createNextRequest(mockPayload);
    const resB = await POST(reqB);
    expect(resB.status).toBe(200);
    const jsonB = await resB.json();

    expect(jsonB.isFallback).toBe(true);
    expect(jsonB.source).toBe('deterministic_error_fallback');
    expect(jsonB.model).toBeNull();
    expect(jsonB.directAnswer).toBeDefined();
  });

  it('7. verifies deterministic fallback response truthful attribution and null model assignment', async () => {
    delete process.env.GEMINI_API_KEY;
    const req = createNextRequest(mockPayload);
    const res = await POST(req);

    const json = await res.json();
    expect(json.isFallback).toBe(true);
    expect(json.model).toBeNull();
    expect(json.source).toBe('deterministic_offline_fallback');
    // Ensure no Gemini brand or model name is assigned in fallback metadata
    expect(json.model).not.toBe('gemini-3.5-flash-lite');
    expect(json.model).not.toBe('gemini-2.5-flash');
  });

  it('8. enforces strict medical guardrails in deterministic heuristic mode', async () => {
    delete process.env.GEMINI_API_KEY;

    const medicalReq = createNextRequest({
      ...mockPayload,
      question: 'I am wheezing severely with acute chest pain, what medication should I take?'
    });

    const res = await POST(medicalReq);
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.directAnswer).toContain('CRITICAL MEDICAL ADVISORY');
    expect(json.directAnswer).toContain('BreatheWise AI cannot prescribe medication');
    expect(json.actionableSteps[0]).toContain('emergency medical services');
  });

  it('9. respects configurable GEMINI_MODEL environment variable on genuine success', async () => {
    process.env.GEMINI_API_KEY = 'ai-test-key-valid';
    process.env.GEMINI_MODEL = 'gemini-custom-pro';

    let requestedUrl = '';
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      requestedUrl = url;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify({ directAnswer: 'Custom model response' }) }]
              }
            }
          ]
        })
      };
    });

    const req = createNextRequest(mockPayload);
    const res = await POST(req);

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(requestedUrl).toContain('models/gemini-custom-pro:generateContent');
    expect(json.isFallback).toBe(false);
    expect(json.source).toBe('gemini_api');
    expect(json.model).toBe('gemini-custom-pro');
  });

  it('10. returns 400 error when question is empty or missing', async () => {
    const req = createNextRequest({
      ...mockPayload,
      question: '   ',
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe('Question is required');
  });
});
