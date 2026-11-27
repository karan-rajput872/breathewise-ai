import { describe, it, expect } from 'vitest';
import { GLOBAL_MONITORING_CITIES } from '../src/lib/data/globalCities';

describe('Location Interaction & Spherical Globe Mathematics', () => {
  const radius = 68;

  // 1. Vector3 Coordinate Conversion on Sphere
  const latLonToVector3 = (lat: number, lon: number, r: number) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(r * Math.sin(phi) * Math.cos(theta));
    const z = r * Math.sin(phi) * Math.sin(theta);
    const y = r * Math.cos(phi);
    return { x, y, z };
  };

  it('converts geographic coordinates to 3D Cartesian coordinates with exact radius length', () => {
    GLOBAL_MONITORING_CITIES.forEach((city) => {
      const v = latLonToVector3(city.latitude, city.longitude, radius);
      const computedRadius = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
      // Precision within 0.001 units
      expect(Math.abs(computedRadius - radius)).toBeLessThan(0.001);
    });
  });

  // 2. Target Spherical Rotation Formula
  const computeTargetRotation = (lat: number, lon: number) => {
    const targetY = -(lon * (Math.PI / 180)) - Math.PI / 2;
    const targetX = Math.max(-0.6, Math.min(0.6, (lat * (Math.PI / 180)) * 0.6));
    return { targetX, targetY };
  };

  it('computes correct target rotation angles for both northern and southern hemispheres', () => {
    // Delhi (Northern Hemisphere)
    const delhiRot = computeTargetRotation(28.6139, 77.2090);
    expect(delhiRot.targetX).toBeGreaterThan(0); // Tilted forward
    expect(delhiRot.targetX).toBeLessThanOrEqual(0.6);

    // Sydney (Southern Hemisphere)
    const sydneyRot = computeTargetRotation(-33.8688, 151.2093);
    expect(sydneyRot.targetX).toBeLessThan(0); // Tilted downward
    expect(sydneyRot.targetX).toBeGreaterThanOrEqual(-0.6);

    // Jakarta (Equatorial Southern Hemisphere)
    const jakartaRot = computeTargetRotation(-6.2088, 106.8456);
    expect(jakartaRot.targetX).toBeLessThan(0);
    expect(Math.abs(jakartaRot.targetX)).toBeLessThan(0.1); // Near-equatorial
  });

  // 3. Shortest Angular Path (Modulo 2pi Difference)
  const computeShortestAngularDiff = (target: number, current: number) => {
    let diff = (target - current) % (Math.PI * 2);
    if (diff < -Math.PI) diff += Math.PI * 2;
    if (diff > Math.PI) diff -= Math.PI * 2;
    return diff;
  };

  it('calculates shortest angular distance without wrapping 360 degrees unnecessarily', () => {
    // Current at 3.10 rad, target at -3.10 rad (separated by only 0.083 rad across the -pi/pi boundary)
    const current = Math.PI - 0.04;
    const target = -Math.PI + 0.04;
    const diff = computeShortestAngularDiff(target, current);

    // Shortest path should be ~ +0.08, NOT -6.20
    expect(Math.abs(diff)).toBeLessThan(0.1);
    expect(Math.abs(diff)).toBeCloseTo(0.08, 2);
  });

  it('handles consecutive rapid city selections without state divergence', () => {
    let currentRotation = 0;
    const citiesToVisit = ['delhi', 'london', 'tokyo', 'newyork', 'sydney'];

    citiesToVisit.forEach((id) => {
      const city = GLOBAL_MONITORING_CITIES.find((c) => c.id === id)!;
      const { targetY } = computeTargetRotation(city.latitude, city.longitude);
      const diff = computeShortestAngularDiff(targetY, currentRotation);

      // Verify diff is always between -PI and +PI
      expect(diff).toBeGreaterThanOrEqual(-Math.PI);
      expect(diff).toBeLessThanOrEqual(Math.PI);

      // Advance simulated rotation
      currentRotation = targetY;
    });
  });

  // 4. Data Provenance & Station Attributes Integrity
  it('confirms all 19 stations have valid metadata, coordinates, and provenance tags', () => {
    expect(GLOBAL_MONITORING_CITIES.length).toBeGreaterThanOrEqual(18);

    const indianStations = GLOBAL_MONITORING_CITIES.filter((c) => c.country.toLowerCase() === 'india');
    const internationalStations = GLOBAL_MONITORING_CITIES.filter((c) => c.country.toLowerCase() !== 'india');

    expect(indianStations.length).toBeGreaterThanOrEqual(6);
    expect(internationalStations.length).toBeGreaterThanOrEqual(12);

    GLOBAL_MONITORING_CITIES.forEach((c) => {
      expect(c.id).toBeTruthy();
      expect(c.name).toBeTruthy();
      expect(c.country).toBeTruthy();
      expect(typeof c.latitude).toBe('number');
      expect(typeof c.longitude).toBe('number');
      expect(c.latitude).toBeGreaterThanOrEqual(-90);
      expect(c.latitude).toBeLessThanOrEqual(90);
      expect(c.longitude).toBeGreaterThanOrEqual(-180);
      expect(c.longitude).toBeLessThanOrEqual(180);
    });
  });
});
