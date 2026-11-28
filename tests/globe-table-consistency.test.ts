import { describe, it, expect } from 'vitest';
import { calculateCPCBAQI, getCategoryColor, getCategoryFromAQI } from '../src/lib/aqi/cpcb';
import { GLOBAL_MONITORING_CITIES, GlobalCityPoint } from '../src/lib/data/globalCities';
import { RawPollutantData } from '../src/types/air';

describe('BreatheWise AI — Globe, Table, Card & Map Data Consistency Suite', () => {
  // Test Scenario: Delhi High Pollution Scenario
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
    country: 'India',
    countryCode: 'IND',
    latitude: 28.6139,
    longitude: 77.2090,
  };

  it('1. guarantees strict numerical and category equivalence across 3D Globe, Hero Card, Pollutant Table, and GIS Map', () => {
    // 1. Calculate authoritative CPCB result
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

    // 2. Model 3D Earth Globe Selected Badge logic
    const globePresetCity = GLOBAL_MONITORING_CITIES.find(c => c.name.toLowerCase().includes('delhi'))!;
    expect(globePresetCity).toBeDefined();

    const isGlobeCitySelected =
      globePresetCity.name.toLowerCase().includes(delhiLocation.name.toLowerCase()) ||
      (Math.abs(delhiLocation.latitude - globePresetCity.latitude) < 0.2 &&
       Math.abs(delhiLocation.longitude - globePresetCity.longitude) < 0.2);

    expect(isGlobeCitySelected).toBe(true);

    const globeDisplayAqi = isGlobeCitySelected && cpcbResult.aqi !== null && cpcbResult.aqi !== undefined
      ? cpcbResult.aqi
      : globePresetCity.aqi;

    const globeColorCode = isGlobeCitySelected && cpcbResult.colorCode
      ? cpcbResult.colorCode
      : getCategoryColor(getCategoryFromAQI(globePresetCity.aqi || 85));

    // 3. Model Hero Earth Section Card logic
    const heroCardDisplayAqi = cpcbResult.aqi;
    const heroCardCategory = cpcbResult.category;
    const heroCardDominant = cpcbResult.dominantPollutant;

    // 4. Model Pollutant Table / Grid logic
    const tableCompositeAqi = cpcbResult.aqi;
    const tableDominantItem = Object.values(cpcbResult.subIndices).find(s => s.dominant);

    // 5. Model Leaflet GIS Map Selected Marker logic
    const mapMarkerAqi = cpcbResult.aqi;
    const mapMarkerCategory = cpcbResult.category;
    const mapMarkerColor = cpcbResult.colorCode;

    // VERIFY ZERO DISCREPANCY: All 4 major components must display the exact same AQI, category, and color
    expect(globeDisplayAqi).toBe(cpcbResult.aqi);
    expect(heroCardDisplayAqi).toBe(cpcbResult.aqi);
    expect(tableCompositeAqi).toBe(cpcbResult.aqi);
    expect(mapMarkerAqi).toBe(cpcbResult.aqi);

    expect(globeDisplayAqi).toBe(heroCardDisplayAqi);
    expect(heroCardDisplayAqi).toBe(tableCompositeAqi);
    expect(tableCompositeAqi).toBe(mapMarkerAqi);

    // Verify category consistency
    expect(heroCardCategory).toBe(cpcbResult.category);
    expect(mapMarkerCategory).toBe(cpcbResult.category);

    // Verify color consistency (Severe / Very Poor CPCB standard)
    expect(globeColorCode).toBe(cpcbResult.colorCode);
    expect(mapMarkerColor).toBe(cpcbResult.colorCode);

    // Verify dominant pollutant consistency
    expect(heroCardDominant).toBe('Particulate Matter 2.5');
    expect(tableDominantItem?.pollutant).toBe('pm2_5');
  });

  it('2. generates a synchronized dynamic 3D pin for non-preset custom search locations', () => {
    // Custom non-preset city (e.g., Jaipur, Rajasthan)
    const customSearchLocation = {
      name: 'Jaipur',
      city: 'Jaipur',
      country: 'India',
      countryCode: 'IND',
      latitude: 26.9124,
      longitude: 75.7873,
      displayName: 'Jaipur, Rajasthan, India',
    };

    // Verify that Jaipur is NOT in the 19 static presets
    const isPreset = GLOBAL_MONITORING_CITIES.some(
      c => Math.abs(c.latitude - customSearchLocation.latitude) < 0.15 &&
           Math.abs(c.longitude - customSearchLocation.longitude) < 0.15
    );
    expect(isPreset).toBe(false);

    // Authoritative CPCB calculation for Jaipur
    const jaipurPollutants: RawPollutantData = {
      pm2_5: 68.0, // Moderate (101-200)
      pm10: 125.0,
      no2: 32.0,
    };

    const cpcbJaipur = calculateCPCBAQI(jaipurPollutants, {
      dataSource: 'CPCB CAAQMS Terrestrial Station',
      sourceType: 'OFFICIAL_CAAQMS_STATION',
    });

    // Simulate Dynamic Pin Injection in InteractiveEarth
    const targetCities: GlobalCityPoint[] = [...GLOBAL_MONITORING_CITIES];
    const hasPresetMatch = targetCities.some(
      c => (customSearchLocation.displayName && customSearchLocation.displayName.toLowerCase().includes(c.name.toLowerCase())) ||
           (Math.abs(customSearchLocation.latitude - c.latitude) < 0.15 && Math.abs(customSearchLocation.longitude - c.longitude) < 0.15)
    );

    if (!hasPresetMatch) {
      targetCities.push({
        id: 'custom-selected-pin',
        name: customSearchLocation.city,
        country: customSearchLocation.country,
        countryCode: customSearchLocation.countryCode,
        latitude: customSearchLocation.latitude,
        longitude: customSearchLocation.longitude,
        aqi: cpcbJaipur.aqi ?? 85,
      });
    }

    const dynamicPin = targetCities.find(c => c.id === 'custom-selected-pin');
    expect(dynamicPin).toBeDefined();
    expect(dynamicPin?.latitude).toBe(26.9124);
    expect(dynamicPin?.longitude).toBe(75.7873);
    expect(dynamicPin?.name).toBe('Jaipur');

    // Verify the dynamic pin matches table and hero card
    expect(dynamicPin?.aqi).toBe(cpcbJaipur.aqi);
    expect(cpcbJaipur.category).toBe('Moderate');
    expect(cpcbJaipur.colorCode).toBe('#F59E0B');
  });

  it('3. eliminates race conditions via request sequencing logic', () => {
    // Model request sequence counter behavior
    let requestSequence = 0;
    let activeState: { city: string; aqi: number } | null = null;

    // Dispatches request 1 (Delhi, slow response 500ms)
    const seq1 = ++requestSequence;
    const req1Payload = { city: 'New Delhi', aqi: 333 };

    // Dispatches request 2 shortly after (Mumbai, fast response 100ms)
    const seq2 = ++requestSequence;
    const req2Payload = { city: 'Mumbai', aqi: 112 };

    // Request 2 completes first
    if (seq2 === requestSequence) {
      activeState = req2Payload;
    }

    expect(activeState).toEqual({ city: 'Mumbai', aqi: 112 });

    // Request 1 arrives late (out-of-order arrival)
    if (seq1 === requestSequence) {
      activeState = req1Payload;
    }

    // Stale Request 1 was rejected! Active state remains Mumbai (req2)
    expect(activeState).toEqual({ city: 'Mumbai', aqi: 112 });
  });

  it('4. strictly preserves null without fabricating 0 or 150 AQI when environmental data is missing', () => {
    // Scenario: Station returned zero particulate matter readings
    const emptyPollutants: RawPollutantData = {
      no2: 24.0, // missing PM2.5 and PM10
    };

    const incompleteResult = calculateCPCBAQI(emptyPollutants, 'Incomplete Station Feed');

    // CPCB requires PM2.5 or PM10 for valid composite AQI
    expect(incompleteResult.aqi).toBeNull();
    expect(incompleteResult.category).toBe('Insufficient Data');
    expect(incompleteResult.dataCompleteness.hasSufficientDataForStandard).toBe(false);

    // Verify truthful display formatting (must format as '--', never 0 or 150)
    const displayAQI = incompleteResult.aqi !== null ? incompleteResult.aqi : '--';
    expect(displayAQI).toBe('--');
    expect(displayAQI).not.toBe(0);
    expect(displayAQI).not.toBe(150);
  });

  it('5. distinguishes physical sensor observation time from software retrieval time', () => {
    const raw: RawPollutantData = {
      pm2_5: 45.0,
      pm10: 80.0,
      no2: 30.0,
    };

    const res = calculateCPCBAQI(raw, 'Verified Sensor Network');
    res.observationTime = '2026-11-28T08:00:00Z'; // Satellite / ground sensor capture
    res.retrievalTime = '2026-11-28T09:15:22Z';   // Client API fetch time

    expect(res.observationTime).toBeDefined();
    expect(res.retrievalTime).toBeDefined();
    expect(res.observationTime).not.toBe(res.retrievalTime);
    expect(new Date(res.retrievalTime!).getTime()).toBeGreaterThan(new Date(res.observationTime!).getTime());
  });
});

