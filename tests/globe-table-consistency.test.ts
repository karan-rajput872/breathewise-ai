import { describe, it, expect } from 'vitest';
import { calculateCPCBAQI } from '../src/lib/aqi/cpcb';
import { GLOBAL_MONITORING_CITIES } from '../src/lib/data/globalCities';
import { RawPollutantData, WeatherData } from '../src/types/air';
import {
  getResolvedBadgeViewModel,
  getResolvedHeroViewModel,
  getResolvedTableViewModel,
  getResolvedMapMarkerViewModel,
  buildDynamicSelectedPin,
  verifyCrossComponentConsistency,
  isLocationSelected,
  calculateHaversineDistanceKm,
  isValidCoordinate,
  formatDataProvenance,
  extractPrimaryCityName,
  areLocationNamesCompatible,
  areCountriesCompatible,
} from '../src/lib/environmental-data/selectors';
import { AirDataCoordinator } from '../src/lib/context/AirDataContext';
import { interpretWeatherCode } from '../src/lib/services/open-meteo';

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
    cpcbResult.canonicalLocationId = `${delhiLocation.latitude.toFixed(4)},${delhiLocation.longitude.toFixed(4)}`;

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
    expect(checkC.discrepancies.some(d => d.includes('Demo mode mismatch between Table'))).toBe(true);

    // Mismatch Case D: Unit divergence
    const corruptedUnitVM = { ...heroVM, unit: 'US EPA AQI' };
    const checkD = verifyCrossComponentConsistency(globeVM, corruptedUnitVM, tableVM, mapVM);
    expect(checkD.isConsistent).toBe(false);
    expect(checkD.discrepancies.some(d => d.includes('Unit mismatch between Globe'))).toBe(true);

    // Mismatch Case E: Observation time divergence
    const corruptedTableVM = { ...tableVM, observationTime: '2026-11-28T12:00:00Z' };
    const liveHeroWithTime = { ...heroVM, observationTime: '2026-11-28T09:00:00Z' };
    const checkE = verifyCrossComponentConsistency(globeVM, liveHeroWithTime, corruptedTableVM, mapVM);
    expect(checkE.isConsistent).toBe(false);
    expect(checkE.discrepancies.some(d => d.includes('Observation time mismatch'))).toBe(true);

    // Mismatch Case F: Data quality status divergence
    const corruptedQualityHeroVM = { ...heroVM, qualityStatus: 'INDICATIVE' as const };
    const checkF = verifyCrossComponentConsistency(globeVM, corruptedQualityHeroVM, tableVM, mapVM);
    expect(checkF.isConsistent).toBe(false);
    expect(checkF.discrepancies.some(d => d.includes('Data quality status mismatch'))).toBe(true);

    // Mismatch Case G: Location identity (canonical location ID) divergence
    const corruptedLocationHeroVM = { ...heroVM, canonicalLocationId: '19.0760,72.8777' };
    const checkG = verifyCrossComponentConsistency(globeVM, corruptedLocationHeroVM, tableVM, mapVM);
    expect(checkG.isConsistent).toBe(false);
    expect(checkG.discrepancies.some(d => d.includes('Location identity mismatch'))).toBe(true);

    // Mismatch Case H: Source type divergence
    const corruptedSourceHeroVM = { ...heroVM, sourceType: 'VERIFIED_SENSOR' as const };
    const checkH = verifyCrossComponentConsistency(globeVM, corruptedSourceHeroVM, tableVM, mapVM);
    expect(checkH.isConsistent).toBe(false);
    expect(checkH.discrepancies.some(d => d.includes('Source type mismatch'))).toBe(true);

    // Mismatch Case I: Provenance text divergence
    const corruptedProvenanceHeroVM = { ...heroVM, provenanceText: 'Disparate Sensor Station' };
    const checkI = verifyCrossComponentConsistency(globeVM, corruptedProvenanceHeroVM, tableVM, mapVM);
    expect(checkI.isConsistent).toBe(false);
    expect(checkI.discrepancies.some(d => d.includes('Provenance text mismatch'))).toBe(true);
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
      sourceType: 'DEMONSTRATION',
      qualityStatus: 'SYNTHETIC_DEMO',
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

  it('6. correctly validates coordinates including Equator and Prime Meridian (0, 0)', () => {
    // Valid coordinates
    expect(isValidCoordinate(0, 0)).toBe(true);
    expect(isValidCoordinate(28.6139, 77.2090)).toBe(true);
    expect(isValidCoordinate(-90, 0)).toBe(true);
    expect(isValidCoordinate(90, 180)).toBe(true);
    expect(isValidCoordinate(0, -180)).toBe(true);

    // Invalid coordinates
    expect(isValidCoordinate(91, 0)).toBe(false);
    expect(isValidCoordinate(-90.1, 0)).toBe(false);
    expect(isValidCoordinate(0, 180.1)).toBe(false);
    expect(isValidCoordinate(0, -181)).toBe(false);
    expect(isValidCoordinate(NaN, 0)).toBe(false);
    expect(isValidCoordinate(0, Infinity)).toBe(false);
    expect(isValidCoordinate(null, undefined)).toBe(false);
    expect(isValidCoordinate('28.6', '77.2')).toBe(false);
  });

  it('7. safely matches locations via Haversine distance and prevents distinct city bleeding', () => {
    // 1. Equator / Prime Meridian match
    const zeroCity = { latitude: 0, longitude: 0, name: 'Null Island', id: 'null-island' };
    const zeroProfile = { displayName: 'Null Island', latitude: 0, longitude: 0, city: 'Null Island' };
    expect(isLocationSelected(zeroCity, zeroProfile)).toBe(true);

    // 2. Haversine distance math precision
    const dKm = calculateHaversineDistanceKm(28.6139, 77.2090, 28.6140, 77.2091);
    expect(dKm).toBeLessThan(0.05);

    // 3. Proximity within threshold (same city slightly different coordinates <= 10 km)
    const connaughtPlace = { latitude: 28.6315, longitude: 77.2167, name: 'Connaught Place' };
    const indiaGate = { displayName: 'India Gate, New Delhi', city: 'New Delhi', latitude: 28.6129, longitude: 77.2295 };
    const dist = calculateHaversineDistanceKm(connaughtPlace.latitude, connaughtPlace.longitude, indiaGate.latitude, indiaGate.longitude);
    expect(dist).toBeLessThan(5.0); // ~2.4 km apart
    expect(isLocationSelected(connaughtPlace, indiaGate)).toBe(true);

    // 4. Mumbai vs Navi Mumbai (must NOT match)
    const mumbaiCity = { latitude: 18.9220, longitude: 72.8347, name: 'Mumbai', country: 'India' };
    const naviMumbaiProfile = { displayName: 'Navi Mumbai, Maharashtra, India', city: 'Navi Mumbai', country: 'India', latitude: 19.0330, longitude: 73.0297 };
    expect(isLocationSelected(mumbaiCity, naviMumbaiProfile)).toBe(false);

    // 5. Delhi vs New Delhi (distinct names must NOT falsely match)
    const delhiCity = { latitude: 28.6600, longitude: 77.2100, name: 'Delhi', country: 'India' };
    const newDelhiProfile = { displayName: 'New Delhi, Delhi, India', city: 'New Delhi', country: 'India', latitude: 28.6139, longitude: 77.2090 };
    expect(isLocationSelected(delhiCity, newDelhiProfile)).toBe(false);

    // 6. Same name in different countries (London UK vs London Ontario Canada)
    const londonUK = { latitude: 51.5074, longitude: -0.1278, name: 'London', country: 'United Kingdom', countryCode: 'GBR' };
    const londonCanada = { displayName: 'London, Ontario, Canada', city: 'London', country: 'Canada', countryCode: 'CAN', latitude: 42.9849, longitude: -81.2453 };
    expect(isLocationSelected(londonUK, londonCanada)).toBe(false);
  });

  it('8. distinguishes DEMONSTRATION, UNAVAILABLE, and UNKNOWN data provenance', () => {
    // Demonstration
    expect(formatDataProvenance(null, true)).toBe('Demonstration Reference Model (Synthetic Illustrative)');
    const demoResult = calculateCPCBAQI(samplePollutants, { sourceType: 'DEMONSTRATION' });
    expect(formatDataProvenance(demoResult, false)).toBe('Demonstration Reference Model (Synthetic Illustrative)');

    // Unavailable
    const unavailResult = calculateCPCBAQI({}, { sourceType: 'UNAVAILABLE' });
    expect(formatDataProvenance(unavailResult, false)).toBe('Environmental Telemetry Unavailable');
    expect(formatDataProvenance(null, false)).toBe('Environmental Telemetry Unavailable');

    // Unknown
    const unknownResult = calculateCPCBAQI(samplePollutants, { sourceType: 'UNKNOWN' });
    expect(formatDataProvenance(unknownResult, false)).toBe('Unverified External Data Source');

    // Official Station
    const stationResult = calculateCPCBAQI(samplePollutants, { sourceType: 'OFFICIAL_CAAQMS_STATION' });
    expect(formatDataProvenance(stationResult, false)).toBe('CPCB CAAQMS Terrestrial Station');

    // Atmospheric Grid
    const modelResult = calculateCPCBAQI(samplePollutants, { sourceType: 'ATMOSPHERIC_MODEL_GRID' });
    expect(formatDataProvenance(modelResult, false)).toBe('Open-Meteo High-Resolution Model Grid');
  });

  it('9. strictly handles missing weather telemetry without fabricating defaults', () => {
    // Missing weather code must remain Condition Unavailable
    expect(interpretWeatherCode(null)).toBe('Condition Unavailable');
    expect(interpretWeatherCode(undefined)).toBe('Condition Unavailable');
    // Valid WMO weather code mappings without speculative atmospheric claims
    expect(interpretWeatherCode(0)).toBe('Clear Sky');
    expect(interpretWeatherCode(1)).toBe('Mainly Clear');
    expect(interpretWeatherCode(2)).toBe('Partly Cloudy');
    expect(interpretWeatherCode(3)).toBe('Overcast');
    expect(interpretWeatherCode(45)).toBe('Fog / Depositing Rime Fog');
    expect(interpretWeatherCode(51)).toBe('Drizzle');
    expect(interpretWeatherCode(61)).toBe('Rain');
    expect(interpretWeatherCode(71)).toBe('Snow Fall');
    expect(interpretWeatherCode(80)).toBe('Rain Showers');
    expect(interpretWeatherCode(95)).toBe('Thunderstorm');
  });

  it('10. tests the actual AirDataCoordinator: live fetch, error fallback, race elimination, and recovery', async () => {
    const coordinator = new AirDataCoordinator();

    // Case A: Successful live fetch
    const mockLiveAqi = calculateCPCBAQI(samplePollutants, {
      dataSource: 'CPCB CAAQMS Station',
      sourceType: 'OFFICIAL_CAAQMS_STATION',
    });
    mockLiveAqi.canonicalLocationId = '28.6139,77.2090';

    const mockWeather: WeatherData = {
      temperature: 24,
      apparentTemperature: 25,
      humidity: 55,
      dewPoint: 14.5,
      absoluteHumidity: 12.0,
      vaporPressure: 16.5,
      saturationVaporPressure: 29.8,
      wetBulbTemperature: 18.2,
      condensationRisk: 'Low',
      surfaceThermalMargin: 9.5,
      windSpeed: 8.5,
      windDirection: 180,
      precipitation: 0,
      weatherCode: 1,
      conditionText: 'Partly Cloudy',
      isStagnantAir: false,
      ventilationIndex: 'Moderate',
    };

    const liveRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => {
      return {
        aqiResult: mockLiveAqi,
        weather: mockWeather,
        hourly: [],
        isFallback: false,
      };
    });

    expect(liveRes.isStale).toBe(false);
    expect(liveRes.state).not.toBeNull();
    expect(liveRes.state!.isDemonstrationData).toBe(false);
    expect(liveRes.state!.aqiResult.canonicalLocationId).toBe('28.6139,77.2090');
    expect(liveRes.state!.error).toBeNull();

    // Case B: Network failure gracefully triggers calibrated demonstration fallback
    const failRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => {
      throw new Error('503 Service Unavailable');
    });

    expect(failRes.isStale).toBe(false);
    expect(failRes.state).not.toBeNull();
    expect(failRes.state!.isDemonstrationData).toBe(true);
    expect(failRes.state!.aqiResult.sourceType).toBe('DEMONSTRATION');
    expect(failRes.state!.aqiResult.qualityStatus).toBe('SYNTHETIC_DEMO');
    expect(failRes.state!.aqiResult.canonicalLocationId).toBeUndefined(); // Demo data must NEVER be attributed to user coords
    expect(failRes.state!.error).toContain('synthetic demonstration');

    // Case C: Sequence matching & stale request elimination (Rapid Delhi -> Mumbai switch)
    type FetchResponse = {
      aqiResult: typeof mockLiveAqi;
      weather: WeatherData;
      hourly: [];
      isFallback: boolean;
    };
    let resolveFirstReq: (val: FetchResponse) => void;
    const firstPromise = new Promise<FetchResponse>(resolve => {
      resolveFirstReq = resolve;
    });

    // Start first request (Delhi) - takes long time
    const req1Promise = coordinator.fetchForLocation(28.6139, 77.2090, 'Delhi', () => firstPromise);

    // Start second request immediately (Mumbai) - finishes quickly
    const req2Promise = coordinator.fetchForLocation(18.9220, 72.8347, 'Mumbai', async () => ({
      aqiResult: { ...mockLiveAqi, aqi: 105, canonicalLocationId: '18.9220,72.8347' },
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));

    const res2 = await req2Promise;
    expect(res2.isStale).toBe(false);
    expect(res2.state!.aqiResult.aqi).toBe(105);

    // Now resolve first request late
    resolveFirstReq!({
      aqiResult: { ...mockLiveAqi, aqi: 350 },
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    });
    const res1 = await req1Promise;

    // First request was superseded, must be marked stale with state: null!
    expect(res1.isStale).toBe(true);
    expect(res1.state).toBeNull();

    // Case D: Recovery from demo back to live
    const recoverRes = await coordinator.fetchForLocation(28.6139, 77.2090, 'New Delhi', async () => ({
      aqiResult: mockLiveAqi,
      weather: mockWeather,
      hourly: [],
      isFallback: false,
    }));
    expect(recoverRes.state!.isDemonstrationData).toBe(false);
    expect(recoverRes.state!.error).toBeNull();
  });

  it('11. COMPREHENSIVE 12-DIMENSION MISMATCH & NULL AGREEMENT MATRIX: verifies each individual dimension and null agreement across all four views', () => {
    const cpcbResult = calculateCPCBAQI(samplePollutants, {
      dataSource: 'CPCB CAAQMS Terrestrial Station',
      sourceType: 'OFFICIAL_CAAQMS_STATION',
    });
    cpcbResult.canonicalLocationId = '28.6139,77.2090';
    cpcbResult.observationTime = '2026-11-29T08:00:00Z';

    const baseGlobeVM = getResolvedBadgeViewModel(
      GLOBAL_MONITORING_CITIES.find(c => c.name.toLowerCase().includes('delhi'))!,
      delhiLocation,
      cpcbResult,
      false
    );
    const baseHeroVM = getResolvedHeroViewModel(cpcbResult, delhiLocation.displayName, false);
    const baseTableVM = getResolvedTableViewModel(cpcbResult, false);
    const baseMapVM = getResolvedMapMarkerViewModel(cpcbResult, delhiLocation, false);

    // Initial check: baseline is 100% consistent across all 12 dimensions
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(true);

    // 1. Numeric AQI Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, aqi: 999 }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, aqi: 999 }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, compositeAqi: 999, aqi: 999 }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, aqi: 999 }).isConsistent).toBe(false);
    // Explicit null on one vs numbers on others
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, aqi: null }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    // All four null: consistent
    expect(verifyCrossComponentConsistency(
      { ...baseGlobeVM, aqi: null },
      { ...baseHeroVM, aqi: null },
      { ...baseTableVM, compositeAqi: null, aqi: null },
      { ...baseMapVM, aqi: null }
    ).discrepancies.filter(d => d.includes('AQI mismatch'))).toHaveLength(0);

    // 2. Display text Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, displayAqiText: '999' }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, displayAqiText: '999' }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, displayAqiText: '999' }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, displayAqiText: '999' }).isConsistent).toBe(false);

    // 3. Location Identity (canonicalLocationId) Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, canonicalLocationId: 'loc-other' }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, canonicalLocationId: 'loc-other' }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, canonicalLocationId: 'loc-other' }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, canonicalLocationId: 'loc-other' }).isConsistent).toBe(false);
    // Null vs populated
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, canonicalLocationId: null }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    // All four null agreement
    expect(verifyCrossComponentConsistency(
      { ...baseGlobeVM, canonicalLocationId: null },
      { ...baseHeroVM, canonicalLocationId: null },
      { ...baseTableVM, canonicalLocationId: null },
      { ...baseMapVM, canonicalLocationId: null }
    ).discrepancies.filter(d => d.includes('Location identity'))).toHaveLength(0);

    // 4. Category Dimension: corrupt each individually
    const diffCat = baseGlobeVM.category === 'Good' ? 'Severe' : 'Good';
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, category: diffCat }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, category: diffCat }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, category: diffCat }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, category: diffCat }).isConsistent).toBe(false);

    // 5. Color Code Dimension: corrupt each individually & verify case insensitivity
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, colorCode: '#000000' }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, colorCode: '#FFFFFF' }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, colorCode: '#123456' }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, colorCode: '#654321' }).isConsistent).toBe(false);
    // Case-insensitivity: #ef4444 vs #EF4444
    const caseGlobe = { ...baseGlobeVM, colorCode: '#EF4444' };
    const caseHero = { ...baseHeroVM, colorCode: '#ef4444' };
    const caseTable = { ...baseTableVM, colorCode: '#Ef4444' };
    const caseMap = { ...baseMapVM, colorCode: '#eF4444' };
    expect(verifyCrossComponentConsistency(caseGlobe, caseHero, caseTable, caseMap).discrepancies.filter(d => d.includes('Color code'))).toHaveLength(0);

    // 6. Unit Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, unit: 'ppm' }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, unit: 'AQI-US' }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, unit: 'µg/m³' }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, unit: 'Index' }).isConsistent).toBe(false);

    // 7. Source Type Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, sourceType: 'VERIFIED_SENSOR' }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, sourceType: 'ATMOSPHERIC_MODEL_GRID' }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, sourceType: 'DEMONSTRATION' }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, sourceType: 'HISTORICAL_OBSERVATION' }).isConsistent).toBe(false);
    // Null vs populated
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, sourceType: null }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    // All four null agreement
    expect(verifyCrossComponentConsistency(
      { ...baseGlobeVM, sourceType: null },
      { ...baseHeroVM, sourceType: null },
      { ...baseTableVM, sourceType: null },
      { ...baseMapVM, sourceType: null }
    ).discrepancies.filter(d => d.includes('Source type'))).toHaveLength(0);

    // 8. Provenance Text Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, provenanceText: 'Wrong 1' }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, provenanceText: 'Wrong 2' }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, provenanceText: 'Wrong 3' }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, provenanceText: 'Wrong 4' }).isConsistent).toBe(false);

    // 9. Observation Time Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, observationTime: '2026-11-29T10:00:00Z' }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, observationTime: '2026-11-29T10:00:00Z' }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, observationTime: '2026-11-29T10:00:00Z' }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, observationTime: '2026-11-29T10:00:00Z' }).isConsistent).toBe(false);
    // Null vs populated
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, observationTime: null }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    // All four null agreement
    expect(verifyCrossComponentConsistency(
      { ...baseGlobeVM, observationTime: null },
      { ...baseHeroVM, observationTime: null },
      { ...baseTableVM, observationTime: null },
      { ...baseMapVM, observationTime: null }
    ).discrepancies.filter(d => d.includes('Observation time'))).toHaveLength(0);

    // 10. Data Quality Status Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, qualityStatus: 'INDICATIVE' }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, qualityStatus: 'SYNTHETIC_DEMO' }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, qualityStatus: 'INDICATIVE' }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, qualityStatus: 'SYNTHETIC_DEMO' }).isConsistent).toBe(false);
    // Null vs populated
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, qualityStatus: null }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    // All four null agreement
    expect(verifyCrossComponentConsistency(
      { ...baseGlobeVM, qualityStatus: null },
      { ...baseHeroVM, qualityStatus: null },
      { ...baseTableVM, qualityStatus: null },
      { ...baseMapVM, qualityStatus: null }
    ).discrepancies.filter(d => d.includes('Data quality status'))).toHaveLength(0);

    // 11. Demonstration State Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, isDemo: true }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, isDemo: true }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, isDemo: true }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, isDemo: true }).isConsistent).toBe(false);

    // 12. Missing Data Status Dimension: corrupt each individually
    expect(verifyCrossComponentConsistency({ ...baseGlobeVM, isMissingData: true }, baseHeroVM, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, { ...baseHeroVM, isMissingData: true }, baseTableVM, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, { ...baseTableVM, isMissingData: true }, baseMapVM).isConsistent).toBe(false);
    expect(verifyCrossComponentConsistency(baseGlobeVM, baseHeroVM, baseTableVM, { ...baseMapVM, isMissingData: true }).isConsistent).toBe(false);
  });

  it('12. UI COMPONENT INTEGRATION: verifies that Hero, Table, Globe, and Map view-model selectors receive identical normalized source state and yield verified consistent view models', () => {
    const liveCpcbResult = calculateCPCBAQI(samplePollutants, {
      dataSource: 'CPCB CAAQMS Terrestrial Station',
      sourceType: 'OFFICIAL_CAAQMS_STATION',
      qualityStatus: 'VERIFIED',
      freshnessStatus: 'LIVE',
      stationCoordinates: { latitude: delhiLocation.latitude, longitude: delhiLocation.longitude },
    });
    liveCpcbResult.canonicalLocationId = `${delhiLocation.latitude.toFixed(4)},${delhiLocation.longitude.toFixed(4)}`;
    liveCpcbResult.observationTime = '2026-11-29T12:00:00Z';

    const globeCity = GLOBAL_MONITORING_CITIES.find(c => c.name.toLowerCase().includes('delhi'))!;
    const globeVM = getResolvedBadgeViewModel(globeCity, delhiLocation, liveCpcbResult, false);
    const heroVM = getResolvedHeroViewModel(liveCpcbResult, delhiLocation.displayName, false);
    const tableVM = getResolvedTableViewModel(liveCpcbResult, false);
    const mapVM = getResolvedMapMarkerViewModel(liveCpcbResult, delhiLocation, false);

    // Check all view models match perfectly
    const check = verifyCrossComponentConsistency(globeVM, heroVM, tableVM, mapVM);
    expect(check.isConsistent).toBe(true);
    expect(check.discrepancies).toHaveLength(0);

    // Verify key UI bindings
    expect(heroVM.aqi).toBe(globeVM.aqi);
    expect(tableVM.compositeAqi).toBe(heroVM.aqi);
    expect(mapVM.aqi).toBe(globeVM.aqi);
    expect(heroVM.category).toBe(globeVM.category);
    expect(heroVM.provenanceText).toBe(tableVM.provenanceText);
    expect(heroVM.canonicalLocationId).toBe('28.6139,77.2090');
    expect(mapVM.canonicalLocationId).toBe('28.6139,77.2090');
    expect(globeVM.canonicalLocationId).toBe('28.6139,77.2090');
    expect(tableVM.canonicalLocationId).toBe('28.6139,77.2090');
  });

  it('13. LOCATION IDENTITY CONSISTENCY CONTRACT: verifies four-view identity across matching, null, divergent names, countries, and coordinates without fabricating IDs', () => {
    const cpcbResult = calculateCPCBAQI(samplePollutants, {
      dataSource: 'CPCB CAAQMS Terrestrial Station',
      sourceType: 'OFFICIAL_CAAQMS_STATION',
      qualityStatus: 'VERIFIED',
      freshnessStatus: 'LIVE',
      stationCoordinates: { latitude: delhiLocation.latitude, longitude: delhiLocation.longitude },
    });
    cpcbResult.canonicalLocationId = '28.6139,77.2090';
    cpcbResult.observationTime = '2026-11-29T12:00:00Z';

    const globeCity = GLOBAL_MONITORING_CITIES.find(c => c.name.toLowerCase().includes('delhi'))!;
    const baseGlobe = getResolvedBadgeViewModel(globeCity, delhiLocation, cpcbResult, false);
    const baseHero = getResolvedHeroViewModel(cpcbResult, delhiLocation.displayName, false);
    const baseTable = getResolvedTableViewModel(cpcbResult, false);
    const baseMap = getResolvedMapMarkerViewModel(cpcbResult, delhiLocation, false);

    // Scenario 1: Four matching canonical IDs
    const res1 = verifyCrossComponentConsistency(baseGlobe, baseHero, baseTable, baseMap);
    expect(res1.isConsistent).toBe(true);
    expect(res1.discrepancies).toHaveLength(0);

    // Scenario 2: Four null canonical IDs with matching normalized locations
    const nullGlobe = { ...baseGlobe, canonicalLocationId: null };
    const nullHero = { ...baseHero, canonicalLocationId: null };
    const nullTable = { ...baseTable, canonicalLocationId: null };
    const nullMap = { ...baseMap, canonicalLocationId: null };
    const res2 = verifyCrossComponentConsistency(nullGlobe, nullHero, nullTable, nullMap);
    expect(res2.isConsistent).toBe(true);
    expect(res2.discrepancies).toHaveLength(0);

    // Scenario 3: Four null canonical IDs with different location names (e.g., London vs Delhi)
    const divergentNameHero = { ...nullHero, locationName: 'London' };
    const res3 = verifyCrossComponentConsistency(nullGlobe, divergentNameHero, nullTable, nullMap);
    expect(res3.isConsistent).toBe(false);
    expect(res3.discrepancies.some(d => d.includes('Location identity name mismatch'))).toBe(true);

    // Scenario 4: Different countries (e.g., United Kingdom vs India)
    const divergentCountryHero = { ...nullHero, country: 'United Kingdom' };
    const res4 = verifyCrossComponentConsistency(nullGlobe, divergentCountryHero, nullTable, nullMap);
    expect(res4.isConsistent).toBe(false);
    expect(res4.discrepancies.some(d => d.includes('Location identity country mismatch'))).toBe(true);

    // Scenario 5: Different coordinates (> 10.0 km threshold)
    const divergentCoordsHero = { ...nullHero, latitude: 51.5074, longitude: -0.1278 };
    const res5 = verifyCrossComponentConsistency(nullGlobe, divergentCoordsHero, nullTable, nullMap);
    expect(res5.isConsistent).toBe(false);
    expect(res5.discrepancies.some(d => d.includes('Location identity coordinate mismatch'))).toBe(true);

    // Scenario 6: Demonstration fallback with unavailable canonical identity
    const demoCpcb = calculateCPCBAQI(samplePollutants, {
      dataSource: 'CPCB Reference Demo',
      sourceType: 'DEMONSTRATION',
      qualityStatus: 'SYNTHETIC_DEMO',
      stationCoordinates: { latitude: delhiLocation.latitude, longitude: delhiLocation.longitude },
    });
    demoCpcb.isDemonstrationData = true;
    demoCpcb.canonicalLocationId = undefined;
    demoCpcb.observationTime = '2026-11-29T12:00:00Z';

    const demoGlobe = getResolvedBadgeViewModel(globeCity, delhiLocation, demoCpcb, true);
    const demoHero = getResolvedHeroViewModel(demoCpcb, delhiLocation.displayName, true);
    const demoTable = getResolvedTableViewModel(demoCpcb, true);
    const demoMap = getResolvedMapMarkerViewModel(demoCpcb, delhiLocation, true);

    expect(demoGlobe.canonicalLocationId).toBeNull();
    expect(demoHero.canonicalLocationId).toBeNull();
    expect(demoTable.canonicalLocationId).toBeNull();
    expect(demoMap.canonicalLocationId).toBeNull();

    const res6 = verifyCrossComponentConsistency(demoGlobe, demoHero, demoTable, demoMap);
    expect(res6.isConsistent).toBe(true);
    expect(res6.discrepancies).toHaveLength(0);

    // Direct unit assertions on location normalization utilities
    expect(extractPrimaryCityName('London, UK')).toBe('london');
    expect(extractPrimaryCityName('ITO Monitoring Station, Delhi')).toBe('delhi');
    expect(extractPrimaryCityName('Simulated Global Reference Model (Offline)')).toBeNull();
    expect(areLocationNamesCompatible('New Delhi', 'Delhi')).toBe(true);
    expect(areLocationNamesCompatible('London', 'Delhi')).toBe(false);
    expect(areCountriesCompatible('UK', 'United Kingdom')).toBe(true);
    expect(areCountriesCompatible('India', 'United Kingdom')).toBe(false);
  });
});
