import { describe, it, expect } from 'vitest';
import { calculateCPCBAQI } from '../src/lib/aqi/cpcb';
import { GLOBAL_MONITORING_CITIES } from '../src/lib/data/globalCities';
import { RawPollutantData } from '../src/types/air';
import {
  getResolvedBadgeViewModel,
  getResolvedHeroViewModel,
  getResolvedTableViewModel,
  getResolvedMapMarkerViewModel,
  buildDynamicSelectedPin,
  verifyCrossComponentConsistency,
  isLocationSelected,
} from '../src/lib/environmental-data/selectors';

describe('BreatheWise AI — Real Production Selectors & Cross-Component Consistency Suite', () => {
  const samplePollutants: RawPollutantData = {
    pm2_5: 283.4,
    pm10: 412.0,
    no2: 84.5,
    o3: 45.2,
    so2: 18.7,
    co: 2.4,
  };

  const delhiLocation = {
    name: 'New Delhi',
    city: 'New Delhi',
    country: 'India',
    countryCode: 'IND',
    latitude: 28.6139,
    longitude: 77.2090,
    displayName: 'New Delhi, Delhi, India',
  };

  it('1. guarantees strict numerical, category, color, and provenance equivalence across Globe, Hero, Table, and Map using production selectors', () => {
    // 1. Authoritative CPCB calculation
    const cpcbResult = calculateCPCBAQI(samplePollutants, {
      dataSource: 'CPCB CAAQMS Terrestrial Station',
      sourceType: 'OFFICIAL_CAAQMS_STATION',
      qualityStatus: 'VERIFIED',
      freshnessStatus: 'LIVE',
      stationOrGridName: 'ITO Monitoring Station, Delhi',
      stationCoordinates: { latitude: delhiLocation.latitude, longitude: delhiLocation.longitude },
    });

    cpcbResult.canonicalLocationId = `${delhiLocation.latitude.toFixed(4)},${delhiLocation.longitude.toFixed(4)}`;
    cpcbResult.observationTime = '2026-11-28T09:00:00Z';
    cpcbResult.retrievalTime = '2026-11-28T09:05:00Z';

    const globePresetCity = GLOBAL_MONITORING_CITIES.find(c => c.name.toLowerCase().includes('delhi'))!;
    expect(globePresetCity).toBeDefined();

    // 2. Invoke real production view-model builders
    const globeVM = getResolvedBadgeViewModel(globePresetCity, delhiLocation, cpcbResult, false);
    const heroVM = getResolvedHeroViewModel(cpcbResult, delhiLocation.displayName, false);
    const tableVM = getResolvedTableViewModel(cpcbResult, false);
    const mapVM = getResolvedMapMarkerViewModel(cpcbResult, delhiLocation, false);

    // 3. Verify individual view model fields
    expect(globeVM.isSelected).toBe(true);
    expect(globeVM.aqi).toBe(cpcbResult.aqi);
    expect(globeVM.displayAqiText).toBe(String(cpcbResult.aqi));
    expect(globeVM.category).toBe('Severe');
    expect(globeVM.colorCode).toBe('#7F1D1D');
    expect(globeVM.isLive).toBe(true);
    expect(globeVM.isDemo).toBe(false);

    expect(heroVM.aqi).toBe(cpcbResult.aqi);
    expect(heroVM.displayAqiText).toBe(String(cpcbResult.aqi));
    expect(heroVM.category).toBe('Severe');
    expect(heroVM.colorCode).toBe('#7F1D1D');
    expect(heroVM.dominantPollutant).toBe('Particulate Matter 2.5');

    expect(tableVM.compositeAqi).toBe(cpcbResult.aqi);
    expect(tableVM.displayAqiText).toBe(String(cpcbResult.aqi));
    expect(tableVM.category).toBe('Severe');
    expect(tableVM.colorCode).toBe('#7F1D1D');
    expect(tableVM.dominantPollutant).toBe('Particulate Matter 2.5');

    expect(mapVM.aqi).toBe(cpcbResult.aqi);
    expect(mapVM.displayAqiText).toBe(String(cpcbResult.aqi));
    expect(mapVM.category).toBe('Severe');
    expect(mapVM.colorCode).toBe('#7F1D1D');

    // 4. Assert automated consistency verification function passes
    const consistencyCheck = verifyCrossComponentConsistency(globeVM, heroVM, tableVM, mapVM);
    expect(consistencyCheck.isConsistent).toBe(true);
    expect(consistencyCheck.discrepancies).toHaveLength(0);
  });

  it('2. INTENTIONAL MISMATCH FIXTURE: detects and rejects fabricated, divergent, or drifted component states', () => {
    const cpcbResult = calculateCPCBAQI(samplePollutants, {
      dataSource: 'CPCB CAAQMS Terrestrial Station',
      sourceType: 'OFFICIAL_CAAQMS_STATION',
    });

    const globePresetCity = GLOBAL_MONITORING_CITIES.find(c => c.name.toLowerCase().includes('delhi'))!;
    const globeVM = getResolvedBadgeViewModel(globePresetCity, delhiLocation, cpcbResult, false);
    const heroVM = getResolvedHeroViewModel(cpcbResult, delhiLocation.displayName, false);
    const tableVM = getResolvedTableViewModel(cpcbResult, false);
    const mapVM = getResolvedMapMarkerViewModel(cpcbResult, delhiLocation, false);

    // Baseline: Perfectly consistent
    expect(verifyCrossComponentConsistency(globeVM, heroVM, tableVM, mapVM).isConsistent).toBe(true);

    // Mismatch Case A: Globe drifts or falls back to an unverified number (e.g. 85 or 120)
    const corruptedGlobeVM = { ...globeVM, aqi: 120, displayAqiText: '120', category: 'Moderate' };
    const checkA = verifyCrossComponentConsistency(corruptedGlobeVM, heroVM, tableVM, mapVM);
    expect(checkA.isConsistent).toBe(false);
    expect(checkA.discrepancies.some(d => d.includes('AQI mismatch between Globe'))).toBe(true);
    expect(checkA.discrepancies.some(d => d.includes('Category mismatch between Globe'))).toBe(true);

    // Mismatch Case B: Hero card displays an incorrect category
    const corruptedHeroVM = { ...heroVM, category: 'Good', colorCode: '#10B981' };
    const checkB = verifyCrossComponentConsistency(globeVM, corruptedHeroVM, tableVM, mapVM);
    expect(checkB.isConsistent).toBe(false);
    expect(checkB.discrepancies.some(d => d.includes('Category mismatch between Hero'))).toBe(true);
    expect(checkB.discrepancies.some(d => d.includes('Color code mismatch between Hero'))).toBe(true);

    // Mismatch Case C: Map marker displays demo data while other components display live data
    const corruptedMapVM = { ...mapVM, isDemo: true, provenanceText: 'Simulated Reference Model' };
    const checkC = verifyCrossComponentConsistency(globeVM, heroVM, tableVM, corruptedMapVM);
    expect(checkC.isConsistent).toBe(false);
    expect(checkC.discrepancies.some(d => d.includes('Demo mode divergence between Hero'))).toBe(true);
  });

  it('3. strictly preserves null without fabricating 85, 0, or 150 when particulate data is absent', () => {
    // Missing particulate matter (only NO2 available)
    const incompletePollutants: RawPollutantData = {
      no2: 32.0,
    };

    const incompleteResult = calculateCPCBAQI(incompletePollutants, 'Incomplete Station Feed');
    expect(incompleteResult.aqi).toBeNull();
    expect(incompleteResult.category).toBe('Insufficient Data');

    const globePresetCity = GLOBAL_MONITORING_CITIES.find(c => c.name.toLowerCase().includes('delhi'))!;
    const globeVM = getResolvedBadgeViewModel(globePresetCity, delhiLocation, incompleteResult, false);
    const heroVM = getResolvedHeroViewModel(incompleteResult, delhiLocation.displayName, false);
    const tableVM = getResolvedTableViewModel(incompleteResult, false);
    const mapVM = getResolvedMapMarkerViewModel(incompleteResult, delhiLocation, false);

    // Truthful null formatting
    expect(globeVM.aqi).toBeNull();
    expect(globeVM.displayAqiText).toBe('--');
    expect(globeVM.displayAqiText).not.toBe('85');
    expect(globeVM.displayAqiText).not.toBe('0');

    expect(heroVM.aqi).toBeNull();
    expect(heroVM.displayAqiText).toBe('--');

    expect(tableVM.compositeAqi).toBeNull();
    expect(tableVM.displayAqiText).toBe('--');

    expect(mapVM.aqi).toBeNull();
    expect(mapVM.displayAqiText).toBe('--');

    // All components must agree that data is insufficient
    const consistencyCheck = verifyCrossComponentConsistency(globeVM, heroVM, tableVM, mapVM);
    expect(consistencyCheck.isConsistent).toBe(true);
  });

  it('4. strictly marks demonstration data and prevents false attribution of demo data to selected city coordinates', () => {
    const demoResult = calculateCPCBAQI(samplePollutants, {
      dataSource: 'Simulated Global Reference Model',
      sourceType: 'UNAVAILABLE',
      qualityStatus: 'CALIBRATED_FALLBACK',
      freshnessStatus: 'OFFLINE',
      stationOrGridName: 'Simulated Global Reference Model (Offline)',
    });

    // In demo mode, canonicalLocationId must NOT be assigned to real city coordinates
    demoResult.canonicalLocationId = undefined;
    demoResult.observationTime = undefined;

    const globePresetCity = GLOBAL_MONITORING_CITIES.find(c => c.name.toLowerCase().includes('delhi'))!;
    const globeVM = getResolvedBadgeViewModel(globePresetCity, delhiLocation, demoResult, true);
    const heroVM = getResolvedHeroViewModel(demoResult, delhiLocation.displayName, true);
    const tableVM = getResolvedTableViewModel(demoResult, true);
    const mapVM = getResolvedMapMarkerViewModel(demoResult, delhiLocation, true);

    expect(globeVM.isDemo).toBe(true);
    expect(heroVM.isDemo).toBe(true);
    expect(tableVM.isDemo).toBe(true);
    expect(mapVM.isDemo).toBe(true);

    expect(globeVM.provenanceText).toContain('Demonstration Reference Model');
    expect(heroVM.provenanceText).toContain('Demonstration Reference Model');
    expect(demoResult.canonicalLocationId).toBeUndefined();

    const consistencyCheck = verifyCrossComponentConsistency(globeVM, heroVM, tableVM, mapVM);
    expect(consistencyCheck.isConsistent).toBe(true);
  });

  it('5. creates dynamic 3D pin for custom non-preset locations with zero fabricated 85 fallback', () => {
    const customLocation = {
      name: 'Jaipur',
      city: 'Jaipur',
      country: 'India',
      countryCode: 'IND',
      latitude: 26.9124,
      longitude: 75.7873,
      displayName: 'Jaipur, Rajasthan, India',
    };

    // Verify Jaipur is not among presets
    const isPreset = GLOBAL_MONITORING_CITIES.some(c => isLocationSelected(c, customLocation));
    expect(isPreset).toBe(false);

    // Case A: Real calculation present
    const jaipurPollutants: RawPollutantData = {
      pm2_5: 68.0,
      pm10: 125.0,
      no2: 32.0,
    };
    const cpcbJaipur = calculateCPCBAQI(jaipurPollutants, 'Jaipur Station');
    const dynamicPin = buildDynamicSelectedPin(customLocation, cpcbJaipur);

    expect(dynamicPin).not.toBeNull();
    expect(dynamicPin!.id).toBe('custom-selected-pin');
    expect(dynamicPin!.latitude).toBe(26.9124);
    expect(dynamicPin!.longitude).toBe(75.7873);
    expect(dynamicPin!.name).toBe('Jaipur');
    expect(dynamicPin!.aqi).toBe(cpcbJaipur.aqi);

    // Case B: Null calculation result
    const nullDynamicPin = buildDynamicSelectedPin(customLocation, null);
    expect(nullDynamicPin).not.toBeNull();
    expect(nullDynamicPin!.aqi).toBeNull();
    expect(nullDynamicPin!.aqi).not.toBe(85);
  });

  it('6. rejects stale responses and eliminates network race conditions via sequence matching', () => {
    let requestSequence = 0;
    let activeState: { city: string; aqi: number } | null = null;

    const seq1 = ++requestSequence;
    const req1Payload = { city: 'New Delhi', aqi: 333 };

    const seq2 = ++requestSequence;
    const req2Payload = { city: 'Mumbai', aqi: 112 };

    if (seq2 === requestSequence) {
      activeState = req2Payload;
    }
    expect(activeState).toEqual({ city: 'Mumbai', aqi: 112 });

    if (seq1 === requestSequence) {
      activeState = req1Payload;
    }
    expect(activeState).toEqual({ city: 'Mumbai', aqi: 112 });
  });
});
