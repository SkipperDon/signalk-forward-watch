const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { shouldFire } = require('../plugin/watchdog');
const Detector = require('../plugin/detector');

describe('watchdog', () => {
  describe('shouldFire', () => {
    it('returns true when heartbeat exceeds timeout', () => {
      assert.equal(shouldFire(1000, 0, 10000, 5000), true);
    });

    it('returns false when heartbeat is within timeout', () => {
      assert.equal(shouldFire(8000, 0, 10000, 5000), false);
    });

    it('returns true when last detection exceeds timeout and heartbeat is null', () => {
      assert.equal(shouldFire(null, 1000, 10000, 5000), true);
    });

    it('returns false when last detection is within timeout and heartbeat is null', () => {
      assert.equal(shouldFire(null, 8000, 10000, 5000), false);
    });
  });

  describe('Detector.detectWithTimeout', () => {
    it('times out and returns empty array under 200ms', async () => {
      const detector = new Detector({ debug() {} }, '');
      detector.worker = null;
      detector.detect = () => new Promise(() => {});
      detector.init = () => Promise.resolve();

      const start = Date.now();
      const result = await detector.detectWithTimeout(null, 0.4, 50);
      const elapsed = Date.now() - start;

      assert.deepEqual(result, []);
      assert.ok(elapsed < 200, `Expected elapsed (${elapsed}ms) to be under 200ms`);
    });
  });
});

