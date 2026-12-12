'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const GpsCalculator = require('../plugin/gps-calculator');

const app = { debug() {} };
const calc = new GpsCalculator(app);

// Boat at lat=1, lon=1 (non-zero to make direction errors obvious)
const LAT = 1, LON = 1;
// Center-frame detection, mid-distance
const CENTER = { cx: 0.5, cy: 0.5, w: 0.1, h: 0.1, class_name: 'boat', confidence: 0.9 };

describe('GpsCalculator', () => {
  describe('heading units — radians vs degrees', () => {
    it('heading 90° places target east of boat (lon increases)', () => {
      const result = calc.calculate(CENTER, LAT, LON, 90, 0);
      assert.ok(result, 'should return a result with valid GPS');
      assert.ok(result.lon > LON, `expected lon > ${LON}, got ${result.lon}`);
      assert.ok(Math.abs(result.lat - LAT) < Math.abs(result.lon - LON),
        'lat change should be smaller than lon change when heading East');
    });

    it('heading 0° places target north of boat (lat increases)', () => {
      const result = calc.calculate(CENTER, LAT, LON, 0, 0);
      assert.ok(result, 'should return a result with valid GPS');
      assert.ok(result.lat > LAT, `expected lat > ${LAT}, got ${result.lat}`);
    });

    it('heading 180° places target south of boat (lat decreases)', () => {
      const result = calc.calculate(CENTER, LAT, LON, 180, 0);
      assert.ok(result, 'should return a result with valid GPS');
      assert.ok(result.lat < LAT, `expected lat < ${LAT}, got ${result.lat}`);
    });

    it('π/2 radians passed as-is (bug) places target near north, not east', () => {
      // This documents the bug: SK returns radians, passing raw value is ~1.57°
      const bugResult = calc.calculate(CENTER, LAT, LON, Math.PI / 2, 0);
      // 1.57° heading is nearly due North — lat should increase, not lon
      assert.ok(bugResult.lat > LAT,
        'with radian value as degrees, target is placed North (bug behaviour confirmed)');
    });

    it('π/2 radians converted to degrees places target east (correct)', () => {
      const headingDeg = (Math.PI / 2) * (180 / Math.PI); // = 90°
      const result = calc.calculate(CENTER, LAT, LON, headingDeg, 0);
      assert.ok(result.lon > LON, 'converted heading places target East (correct)');
    });
  });

  describe('camera_bearing_offset', () => {
    it('stern camera (offset 180°) with heading North places target south', () => {
      const result = calc.calculate(CENTER, LAT, LON, 0, 180);
      assert.ok(result.lat < LAT, 'stern camera reverses target direction');
    });
  });

  describe('edge cases', () => {
    it('returns null when GPS is unavailable', () => {
      const result = calc.calculate(CENTER, null, null, 90, 0);
      assert.equal(result, null);
    });

    it('clamps distance for very large bounding boxes', () => {
      const big = { ...CENTER, h: 1.0 };
      const result = calc.calculate(big, LAT, LON, 0, 0);
      assert.ok(result.distance_m >= 2, 'minimum distance is 2m');
    });
  });
});
