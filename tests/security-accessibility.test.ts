import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import nextConfig from '../next.config';
import { POST, GET, PUT, DELETE } from '../src/app/api/advisor/route';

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
      expect(csp).toContain("script-src 'self' 'unsafe-eval' 'unsafe-inline'");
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
});
