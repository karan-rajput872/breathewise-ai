import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { calculateDewPoint, getHumidityCategory } from '../src/lib/services/open-meteo';
import { calculateCPCBAQI } from '../src/lib/aqi/cpcb';
import { calculateCADRRequirements } from '../src/lib/calculators/cadr';
import { GLOBAL_MONITORING_CITIES } from '../src/lib/data/globalCities';

describe('Final Master Transformation Verification', () => {
  it('1. verifies cinematic 3D Earth normal mapping, twilight scattering & uniforms in InteractiveEarth.tsx', () => {
    const filePath = path.join(__dirname, '../src/components/earth/InteractiveEarth.tsx');
    const content = fs.readFileSync(filePath, 'utf-8');

    // Verify normal mapping & relief uniforms
    expect(content).toContain('uniform sampler2D normalMap');
    expect(content).toContain('normalMap: { value: normalMap }');
    expect(content).toContain('/textures/planets/earth_normal_2048.jpg');

    // Verify twilight scattering band
    expect(content).toContain('twilight');
    expect(content).toContain('twilightColor');

    // Verify Schlick Fresnel specular ocean reflection
    expect(content).toContain('fresnelOcean');

    // Verify cloud twilight illumination
    expect(content).toContain('cloudTwilight');

    // Verify frame-rate-independent delta-time cinematic motion damping
    expect(content).toContain('Math.exp(-');
    expect(content).toContain('EARTH_ROTATION_RAD_PER_SEC = 0.012');
    expect(content).toContain('CLOUD_ROTATION_RAD_PER_SEC = 0.004');
  });

  it('2. verifies motion tokens and accessible reduced motion in globals.css', () => {
    const cssPath = path.join(__dirname, '../src/app/globals.css');
    const cssContent = fs.readFileSync(cssPath, 'utf-8');

    expect(cssContent).toContain('--motion-micro');
    expect(cssContent).toContain('--motion-card');
    expect(cssContent).toContain('--motion-page');
    expect(cssContent).toContain('--motion-cinematic');
    expect(cssContent).toContain('prefers-reduced-motion: reduce');
  });

  it('3. verifies all 19 global monitoring hubs exist and are geographically valid', () => {
    expect(GLOBAL_MONITORING_CITIES.length).toBe(19);
    for (const city of GLOBAL_MONITORING_CITIES) {
      expect(city.latitude).toBeGreaterThanOrEqual(-90);
      expect(city.latitude).toBeLessThanOrEqual(90);
      expect(city.longitude).toBeGreaterThanOrEqual(-180);
      expect(city.longitude).toBeLessThanOrEqual(180);
      expect(city.name).toBeTruthy();
      expect(city.country).toBeTruthy();
    }
  });

  it('4. verifies CPCB 2014 breakpoint compliance and 3-pollutant minimum rule', () => {
    // Satisfactory PM2.5 = 45 -> sub-index around 75
    const result = calculateCPCBAQI({
      pm2_5: 45,
      pm10: 80,
      no2: 30,
    });
    expect(result.aqi).toBeGreaterThan(50);
    expect(result.aqi).toBeLessThanOrEqual(100);
    expect(result.category).toBe('Satisfactory');
    expect(result.dataCompleteness.hasSufficientDataForStandard).toBe(true);

    // Test missing PM failure: only NO2 and SO2 (no particulate) must fail CPCB minimum standard
    const missingParticulate = calculateCPCBAQI({
      no2: 40,
      so2: 20,
    });
    expect(missingParticulate.dataCompleteness.hasSufficientDataForStandard).toBe(false);
    expect(missingParticulate.dataCompleteness.hasParticulateMatter).toBe(false);
  });

  it('5. verifies Magnus-Tetens dew point physics and humidity classification', () => {
    // 25°C, 50% RH -> Dew point ~ 13.9°C
    const dp = calculateDewPoint(25, 50);
    expect(dp).toBeCloseTo(13.9, 0.5);

    expect(getHumidityCategory(20)).toBe('Very Dry');
    expect(getHumidityCategory(35)).toBe('Dry');
    expect(getHumidityCategory(50)).toBe('Moderate');
    expect(getHumidityCategory(65)).toBe('Humid');
    expect(getHumidityCategory(80)).toBe('Very Humid');
  });

  it('6. verifies AHAM AC-1 CADR physics engine with ozone safety warning', () => {
    const cadr = calculateCADRRequirements({
      roomLengthFeet: 16,
      roomWidthFeet: 14,
      ceilingHeightFeet: 9,
      outdoorPollutionLevel: 'Very Poor',
      indoorPollutionSources: ['cooking'],
      budgetLevel: 'low_cost',
    });

    expect(cadr.targetACH).toBeGreaterThanOrEqual(4.8);
    expect(cadr.recommendedCADRCfm).toBeGreaterThan(150);
    expect(cadr.criticalSafetyWarnings.some(w => w.toLowerCase().includes('ozone'))).toBe(true);
  });

  it('7. verifies security & .gitignore policy for public repository deployment', () => {
    const gitignorePath = path.join(__dirname, '../.gitignore');
    const gitignoreContent = fs.readFileSync(gitignorePath, 'utf-8');

    expect(gitignoreContent).toContain('.env*.local');
    expect(gitignoreContent).toContain('!.env.example');
  });
});
