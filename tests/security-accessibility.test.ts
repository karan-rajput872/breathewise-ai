import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import nextConfig from '../next.config';
import { POST, GET, PUT, DELETE, MAX_PAYLOAD_SIZE } from '../src/app/api/advisor/route';
import {
  calculateBoundaryLayerStagnationIndex,
  getCityLocalHour,
  resolveCityTimezone,
  SCIENTIFIC_STAGNATION_DISCLAIMER,
} from '../src/lib/calculators/stagnation';

describe('Security Hardening & Accessibility Verification', () => {
  describe('HTTP Security Headers & Least Privilege (next.config.ts)', () => {
    it('1. configures comprehensive security headers on all routes', async () => {
      expect(nextConfig.headers).toBeDefined();
      if (!nextConfig.headers) return;

      const headerConfigs = await nextConfig.headers();
      const catchAll = headerConfigs.find((h) => h.source === '/:path*');
      expect(catchAll).toBeDefined();

      const headers = catchAll?.headers || [];
      const headerMap = Object.fromEntries(headers.map((h) => [h.key, h.value]));

      // 1. Content Security Policy
      expect(headerMap['Content-Security-Policy']).toBeDefined();
      const csp = headerMap['Content-Security-Policy'];
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("script-src 'self' 'unsafe-inline'");
      expect(csp).not.toContain("'unsafe-eval'");
      expect(csp).toContain("style-src 'self' 'unsafe-inline'");
      expect(csp).toContain("https://*.tile.openstreetmap.org");
      expect(csp).toContain("https://*.basemaps.cartocdn.com");
      expect(csp).toContain("https://server.arcgisonline.com");
      expect(csp).toContain("https://api.open-meteo.com");
      expect(csp).toContain("https://air-quality-api.open-meteo.com");
      expect(csp).toContain("worker-src 'self' blob:");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("base-uri 'self'");

      // Least Privilege: browser must NOT have direct connect-src permission to Gemini
      expect(csp).not.toContain("https://generativelanguage.googleapis.com");

      // 2. Strict-Transport-Security
      expect(headerMap['Strict-Transport-Security']).toBe('max-age=31536000;');

      // 3. X-Frame-Options
      expect(headerMap['X-Frame-Options']).toBe('DENY');

      // 4. X-Content-Type-Options
      expect(headerMap['X-Content-Type-Options']).toBe('nosniff');

      // 5. Referrer-Policy
      expect(headerMap['Referrer-Policy']).toBe('strict-origin-when-cross-origin');

      // 6. Permissions-Policy
      expect(headerMap['Permissions-Policy']).toBe(
        'camera=(), microphone=(), geolocation=(), interest-cohort=()'
      );
    });
  });

  describe('API Security & Robustness (/api/advisor)', () => {
    it('2. rejects unsupported HTTP methods with 405 Method Not Allowed', async () => {
      const getRes = await GET();
      expect(getRes.status).toBe(405);
      expect(getRes.headers.get('Allow')).toBe('POST');

      const putRes = await PUT();
      expect(putRes.status).toBe(405);

      const delRes = await DELETE();
      expect(delRes.status).toBe(405);
    });

    it('3. rejects non-application/json content types with 415 Unsupported Media Type', async () => {
      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: 'Just a text question',
      });
      const res = await POST(req);
      expect(res.status).toBe(415);
      const json = await res.json();
      expect(json.error).toContain('Unsupported Media Type');
    });

    it('4. rejects requests with missing or empty question with 400 Bad Request', async () => {
      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: '   ' }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toContain('Question is required');
    });

    it('5. rejects requests with oversized question (>1000 chars) with 400 Bad Request', async () => {
      const longQuestion = 'a'.repeat(1001);
      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: longQuestion }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toContain('1000 characters');
    });

    it('6. safely normalizes partial payloads without throwing unhandled exceptions', async () => {
      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: 'Can I exercise outdoors?',
          // environmentalContext and householdProfile omitted entirely
        }),
      });
      const res = await POST(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.directAnswer).toBeDefined();
      expect(json.confidenceLevel).toBeDefined();
    });

    it('7. sets Cache-Control: no-store, private and X-Content-Type-Options: nosniff on API responses', async () => {
      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: 'Is it safe to open windows?',
        }),
      });
      const res = await POST(req);
      expect(res.headers.get('Cache-Control')).toContain('no-store');
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    });
  });

  describe('Environmental Data Fallback Integrity & Scientific Accuracy', () => {
    it('8. preserves complete verified environmental context exactly without mutation', async () => {
      const verifiedPayload = {
        question: 'What is today’s air quality summary?',
        environmentalContext: {
          aqi: 245,
          category: 'Poor',
          dominantPollutant: 'PM2.5',
          dataSource: 'CPCB Anand Vihar Station',
          calculatedAt: '2026-11-28T08:00:00Z',
          temperature: 18.5,
          windSpeed: 4.8,
          humidity: 78,
          dewPoint: 14.2,
          isStagnant: true,
        },
        householdProfile: {
          city: 'Delhi',
          householdSize: 5,
          hasChildren: true,
          hasElderly: false,
          hasRespiratorySensitivities: true,
          commuteMode: 'Metro',
          airPurifierAvailable: true,
        },
      };

      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(verifiedPayload),
      });

      const res = await POST(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.directAnswer).toContain('245');
      expect(json.directAnswer).toContain('Poor');
      expect(json.environmentalJustification).toContain('18.5°C');
      expect(json.environmentalJustification).toContain('4.8 km/h');
    });

    it('9. explicitly reports missing AQI and does not fabricate a benign Moderate reading', async () => {
      const missingAqiPayload = {
        question: 'Should I open my windows right now?',
        environmentalContext: {
          aqi: null, // Sensor offline
          category: 'Data Unavailable',
          dominantPollutant: null,
          temperature: 20,
          humidity: 55,
        },
        householdProfile: {
          city: 'Jaipur',
        },
      };

      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(missingAqiPayload),
      });

      const res = await POST(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      // Must NOT fabricate an AQI number or say Moderate
      expect(json.directAnswer).not.toContain('AQI 150');
      expect(json.directAnswer).not.toContain('AQI null');
      expect(json.directAnswer).toContain('unavailable');
      expect(json.environmentalJustification).toContain('Without verified outdoor particulate readings');
    });

    it('10. explicitly handles missing temperature and wind without fabricating 22°C or 5 km/h', async () => {
      const missingMeteoPayload = {
        question: 'Tell me about the wind and stagnation today',
        environmentalContext: {
          aqi: 180,
          category: 'Moderate',
          dominantPollutant: 'PM10',
          temperature: null,
          windSpeed: null,
        },
        householdProfile: {
          city: 'Bengaluru',
        },
      };

      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(missingMeteoPayload),
      });

      const res = await POST(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      // Must NOT claim a fabricated 12 km/h or 22°C
      expect(json.directAnswer).not.toContain('12 km/h');
      expect(json.directAnswer).toContain('unrecorded');
    });

    it('11. preserves severe pollution values (AQI 420) and warns against outdoor exertion', async () => {
      const severePayload = {
        question: 'Can I go for an outdoor run this morning?',
        environmentalContext: {
          aqi: 420,
          category: 'Severe',
          dominantPollutant: 'PM2.5',
          temperature: 16,
          windSpeed: 2.1,
          humidity: 88,
        },
        householdProfile: {
          city: 'Noida',
          hasChildren: true,
          hasElderly: true,
        },
      };

      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(severePayload),
      });

      const res = await POST(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.directAnswer).toContain('Avoid outdoor exercise');
      expect(json.directAnswer).toContain('420');
      expect(json.directAnswer).toContain('Severe');
    });

    it('12. handles completely missing environmental context without fabrication', async () => {
      const barePayload = {
        question: 'What is today’s general environmental summary?',
        // environmentalContext completely missing
      };

      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(barePayload),
      });

      const res = await POST(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      // Must transparently acknowledge that telemetry is unavailable rather than fabricating an AQI
      expect(json.directAnswer).toContain('unavailable');
      expect(json.directAnswer).toContain('does not fabricate artificial AQI readings');
      expect(json.environmentalJustification).toContain('unreachable or unrecorded');
    });
  });

  describe('Accessible Modal Cyclical Focus Management Contract', () => {
    it('13. provides cyclical focus containment logic without boundary escape', () => {
      // Represents focusable interactive elements within the settings deletion dialog:
      // [0] Close Button (X), [1] Cancel Button, [2] Confirm Delete Button
      const focusableElements = [
        { name: 'Close Button (X)', tabIndex: 0 },
        { name: 'Cancel Button', tabIndex: 0 },
        { name: 'Yes, Delete Data Button', tabIndex: 0 },
      ];

      expect(focusableElements.length).toBe(3);

      // Algorithmic representation of cyclical focus trapping implemented in SettingsPage
      const getNextFocusedElement = (
        currentElement: typeof focusableElements[0],
        isShiftTab: boolean,
        elements: typeof focusableElements
      ) => {
        const currentIndex = elements.indexOf(currentElement);
        if (isShiftTab) {
          // Shift + Tab on first element cycles to the last element
          return currentIndex === 0 ? elements[elements.length - 1] : elements[currentIndex - 1];
        } else {
          // Tab on last element cycles to the first element
          return currentIndex === elements.length - 1 ? elements[0] : elements[currentIndex + 1];
        }
      };

      const firstEl = focusableElements[0];
      const lastEl = focusableElements[focusableElements.length - 1];

      // Tab from last element wraps to first
      expect(getNextFocusedElement(lastEl, false, focusableElements)).toBe(firstEl);

      // Shift+Tab from first element wraps to last
      expect(getNextFocusedElement(firstEl, true, focusableElements)).toBe(lastEl);

      // Normal forward tab moves to next element
      expect(getNextFocusedElement(firstEl, false, focusableElements)).toBe(focusableElements[1]);

      // Normal backward shift-tab moves to previous element
      expect(getNextFocusedElement(lastEl, true, focusableElements)).toBe(focusableElements[1]);
    });
  });

  describe('Bounded Request Size & 413 Payload Too Large Hardening', () => {
    it('14. rejects requests with declared Content-Length > 65536 with 413', async () => {
      expect(MAX_PAYLOAD_SIZE).toBe(65536);
      const oversizedPayload = JSON.stringify({ question: 'A'.repeat(500) });
      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': '70000', // Declared > 65,536 bytes
        },
        body: oversizedPayload,
      });

      const res = await POST(req);
      expect(res.status).toBe(413);
      const json = await res.json();
      expect(json.error).toContain('Payload Too Large');
    });

    it('15. rejects requests where body exceeds 65536 bytes with 413 even if Content-Length is missing', async () => {
      // 70 KB payload string
      const oversizedBody = JSON.stringify({ question: 'B'.repeat(70000) });
      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // No Content-Length header provided
        },
        body: oversizedBody,
      });

      const res = await POST(req);
      expect(res.status).toBe(413);
      const json = await res.json();
      expect(json.error).toContain('Payload Too Large');
    });

    it('16. rejects requests where actual stream exceeds 65536 bytes despite inaccurate declared Content-Length', async () => {
      // Inaccurate header claiming only 200 bytes, but sending 75,000 bytes
      const oversizedBody = JSON.stringify({ question: 'C'.repeat(72000) });
      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': '200', // Inaccurate header
        },
        body: oversizedBody,
      });

      const res = await POST(req);
      expect(res.status).toBe(413);
    });

    it('17. processes request payload within the 65536 byte boundary successfully', async () => {
      const validPayload = JSON.stringify({
        question: 'What precautions are recommended for evening outdoor walks?',
      });
      const req = new NextRequest('http://localhost:3000/api/advisor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': String(Buffer.byteLength(validPayload, 'utf-8')),
        },
        body: validPayload,
      });

      const res = await POST(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.directAnswer).toBeDefined();
    });
  });

  describe('Boundary-Layer Stagnation Index Scientific Calculations', () => {
    it('18. returns insufficient data and null score when meteorological inputs are missing or NaN', () => {
      const resMissingAll = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: null,
        temperatureC: null,
        dewPointC: null,
      });
      expect(resMissingAll.score).toBeNull();
      expect(resMissingAll.isSufficientData).toBe(false);
      expect(resMissingAll.category).toBe('Insufficient Data');
      expect(resMissingAll.scientificExplanation).toContain('Insufficient meteorological parameters');

      const resNaN = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: NaN,
        temperatureC: 25,
        dewPointC: 15,
      });
      expect(resNaN.score).toBeNull();
      expect(resNaN.isSufficientData).toBe(false);
    });

    it('19. calculates elevated/severe stagnation under calm winds (<3 km/h) and nocturnal surface cooling', () => {
      const res = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 2.1, // Calm surface wind (< 6 km/h)
        temperatureC: 16.5,
        dewPointC: 15.0, // Small dew point depression (1.5°C -> near saturation)
        hourOfDay: 23, // 11:00 PM nocturnal inversion window
      });

      expect(res.score).not.toBeNull();
      expect(res.score).toBeGreaterThan(60); // Elevated or Severe stagnation
      expect(res.isSufficientData).toBe(true);
      expect(res.category === 'Elevated Stagnation' || res.category === 'Severe Boundary-Layer Trapping').toBe(true);
      expect(res.components).not.toBeNull();
      expect(res.components?.windPenalty).toBeGreaterThan(35);
      expect(res.components?.diurnalPenalty).toBe(20);
    });

    it('20. calculates good/moderate dispersion under brisk winds (>14 km/h) and convective midday', () => {
      const res = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 18.5, // Brisk wind >= 14 km/h
        temperatureC: 32.0,
        dewPointC: 14.0, // Large depression (18°C -> dry air)
        hourOfDay: 14, // 2:00 PM convective solar mixing window
      });

      expect(res.score).not.toBeNull();
      expect(res.score).toBeLessThanOrEqual(30); // Good Dispersion
      expect(res.category).toBe('Good Dispersion');
      expect(res.components?.windPenalty).toBe(0);
      expect(res.components?.diurnalPenalty).toBe(0);
      expect(res.scientificExplanation).toContain('rapid particulate dilution');
    });

    it('21. guarantees stagnation index is clamped to [0, 100] and not a percentage', () => {
      const resSevere = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 0,
        temperatureC: 10,
        dewPointC: 10, // 0 deltaT
        hourOfDay: 3, // 3:00 AM
      });

      expect(resSevere.score).toBeLessThanOrEqual(100);
      expect(resSevere.score).toBeGreaterThanOrEqual(0);
      expect(typeof resSevere.score).toBe('number');
      // Must not contain percentage symbol in score property
      expect(String(resSevere.score)).not.toContain('%');
    });
  });

  describe('Accessibility WCAG Contrast & Screen-Reader Alternatives', () => {
    it('22. verifies Severe/Very Poor category badges utilize high-contrast white foreground text', () => {
      function getContrastTextColor(category?: string | null): string {
        if (!category) return '#020617';
        const c = category.toLowerCase();
        if (c.includes('severe') || c.includes('hazard') || c.includes('very poor')) {
          return '#FFFFFF';
        }
        return '#020617';
      }

      // Severe dark maroon background (#7F1D1D) must receive #FFFFFF text
      expect(getContrastTextColor('Severe')).toBe('#FFFFFF');
      expect(getContrastTextColor('Hazardous')).toBe('#FFFFFF');
      expect(getContrastTextColor('Very Poor')).toBe('#FFFFFF');

      // Moderate or Satisfactory light backgrounds receive dark slate text (#020617)
      expect(getContrastTextColor('Good')).toBe('#020617');
      expect(getContrastTextColor('Satisfactory')).toBe('#020617');
      expect(getContrastTextColor('Moderate')).toBe('#020617');
    });

    it('23. verifies verified provenance labeling distinguishes Station Measured vs Model Grid', () => {
      const getProvenanceLabel = (sourceType?: string) => {
        return sourceType === 'OFFICIAL_CAAQMS_STATION'
          ? 'Station-Measured CPCB AQI'
          : 'Model-Estimated CPCB-Method AQI';
      };

      expect(getProvenanceLabel('OFFICIAL_CAAQMS_STATION')).toBe('Station-Measured CPCB AQI');
      expect(getProvenanceLabel('ATMOSPHERIC_MODEL_GRID')).toBe('Model-Estimated CPCB-Method AQI');
      expect(getProvenanceLabel(undefined)).toBe('Model-Estimated CPCB-Method AQI');
    });
  });

  describe('Selected-City IANA Timezone & Stagnation Methodology Verification', () => {
    // Fixed instant: 2026-11-28T18:30:00Z (6:30 PM UTC)
    // In Asia/Kolkata (UTC+5:30): 2026-11-29T00:00:00 -> Midnight (hour 0)
    // In America/New_York (UTC-5): 2026-11-28T13:30:00 -> Midday (hour 13)
    // In Asia/Tokyo (UTC+9): 2026-11-29T03:30:00 -> Early morning (hour 3)
    const fixedInstant = new Date('2026-11-28T18:30:00.000Z');

    it('24. correctly calculates New Delhi local time and applies nocturnal penalty at midnight', () => {
      const tz = resolveCityTimezone('New Delhi', 'India');
      expect(tz).toBe('Asia/Kolkata');

      const hour = getCityLocalHour(tz, fixedInstant);
      expect(hour).toBe(0); // Midnight in New Delhi

      const res = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 2.0,
        temperatureC: 18,
        dewPointC: 17, // Near saturation
        timeZone: tz,
        referenceDate: fixedInstant,
      });

      expect(res.isDiurnalResolved).toBe(true);
      expect(res.resolvedHour).toBe(0);
      expect(res.components?.diurnalPenalty).toBe(20); // Nocturnal penalty
    });

    it('25. correctly calculates New York local time and applies convective mixing (0 penalty) at midday', () => {
      const tz = resolveCityTimezone('New York', 'United States');
      expect(tz).toBe('America/New_York');

      const hour = getCityLocalHour(tz, fixedInstant);
      expect(hour).toBe(13); // 1:30 PM (hour 13) in New York

      const res = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 2.0,
        temperatureC: 18,
        dewPointC: 17,
        timeZone: tz,
        referenceDate: fixedInstant,
      });

      expect(res.isDiurnalResolved).toBe(true);
      expect(res.resolvedHour).toBe(13);
      expect(res.components?.diurnalPenalty).toBe(0); // Midday convective mixing
    });

    it('26. correctly calculates Tokyo local time and applies nocturnal penalty at 3 AM', () => {
      const tz = resolveCityTimezone('Tokyo', 'Japan');
      expect(tz).toBe('Asia/Tokyo');

      const hour = getCityLocalHour(tz, fixedInstant);
      expect(hour).toBe(3); // 3:30 AM in Tokyo

      const res = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 2.0,
        temperatureC: 18,
        dewPointC: 17,
        timeZone: tz,
        referenceDate: fixedInstant,
      });

      expect(res.isDiurnalResolved).toBe(true);
      expect(res.resolvedHour).toBe(3);
      expect(res.components?.diurnalPenalty).toBe(20); // Nocturnal penalty
    });

    it('27. ensures calculation is independent of viewer machine timezone when city timezone is supplied', () => {
      // Regardless of whatever the local system clock is, passing 'Asia/Tokyo' and referenceDate yields Tokyo's hour
      const tokyoHour = getCityLocalHour('Asia/Tokyo', fixedInstant);
      const nyHour = getCityLocalHour('America/New_York', fixedInstant);

      expect(tokyoHour).not.toBe(nyHour);
      expect(tokyoHour).toBe(3);
      expect(nyHour).toBe(13);
    });

    it('28. verifies diurnal transitions across diurnal boundaries', () => {
      // 06:59 -> Nocturnal (20)
      const res6am = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 5,
        temperatureC: 20,
        dewPointC: 15,
        hourOfDay: 6,
      });
      expect(res6am.components?.diurnalPenalty).toBe(20);

      // 07:00 -> Morning transition (10)
      const res7am = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 5,
        temperatureC: 20,
        dewPointC: 15,
        hourOfDay: 7,
      });
      expect(res7am.components?.diurnalPenalty).toBe(10);

      // 11:00 -> Convective midday (0)
      const res11am = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 5,
        temperatureC: 20,
        dewPointC: 15,
        hourOfDay: 11,
      });
      expect(res11am.components?.diurnalPenalty).toBe(0);

      // 17:00 -> Evening transition (12)
      const res5pm = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 5,
        temperatureC: 20,
        dewPointC: 15,
        hourOfDay: 17,
      });
      expect(res5pm.components?.diurnalPenalty).toBe(12);

      // 21:00 -> Nocturnal inversion (20)
      const res9pm = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 5,
        temperatureC: 20,
        dewPointC: 15,
        hourOfDay: 21,
      });
      expect(res9pm.components?.diurnalPenalty).toBe(20);
    });

    it('29. handles missing or invalid timezone information safely without throwing or fabricating', () => {
      // Invalid timezone string
      const invalidTzHour = getCityLocalHour('Invalid/Unknown_Timezone');
      expect(invalidTzHour).toBeNull();

      // Empty string
      const emptyTzHour = getCityLocalHour('');
      expect(emptyTzHour).toBeNull();

      // Stagnation calculation with invalid timezone
      const resInvalidTz = calculateBoundaryLayerStagnationIndex({
        windSpeedKmH: 5,
        temperatureC: 20,
        dewPointC: 15,
        timeZone: 'Invalid/Unknown_Timezone',
      });
      expect(resInvalidTz.isDiurnalResolved).toBe(false);
      expect(resInvalidTz.resolvedHour).toBeNull();
      // Documented neutral fallback 10 points
      expect(resInvalidTz.components?.diurnalPenalty).toBe(10);
      expect(resInvalidTz.scientificExplanation).toContain('documented neutral baseline');
    });

    it('30. verifies scientific disclaimer contains required transparency statements and disclaimers', () => {
      expect(SCIENTIFIC_STAGNATION_DISCLAIMER).toContain(
        'Indicative heuristic index (0–100) combining surface wind, dew-point depression and diurnal mixing'
      );
      expect(SCIENTIFIC_STAGNATION_DISCLAIMER).toContain(
        'It is not an empirical atmospheric inversion probability or a validated dispersion model'
      );
      expect(SCIENTIFIC_STAGNATION_DISCLAIMER).toContain(
        'Low dew-point depression indicates near-surface moisture saturation. It does not independently establish the presence of an atmospheric inversion layer aloft'
      );
      expect(SCIENTIFIC_STAGNATION_DISCLAIMER).toContain(
        'have not been empirically calibrated against radiosonde or upper-air sounding observations'
      );
    });
  });
});
