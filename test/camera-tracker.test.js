const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const CameraTracker = require('../plugin/camera-tracker');

const log = (bearing, h = 0.1) => ({ class_name: 'log', bearing, h });
const ids = result => result.updated.map(t => t.id);

describe('CameraTracker', () => {
  it('publishes an object only once it is seen twice', () => {
    const tracker = new CameraTracker();
    assert.deepEqual(ids(tracker.update([log(10)])), []);
    assert.deepEqual(ids(tracker.update([log(12)])), [1]);
  });

  it('keeps the id while the object stays in view', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10)]);
    tracker.update([log(12)]);
    assert.deepEqual(ids(tracker.update([log(15)])), [1]);
  });

  it('matches across north', () => {
    const tracker = new CameraTracker();
    tracker.update([log(358)]);
    assert.deepEqual(ids(tracker.update([log(2)])), [1]);
  });

  it('starts a new object outside the bearing gate', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10)]);
    assert.deepEqual(ids(tracker.update([log(20)])), []);
  });

  it('does not match a box of very different size', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10, 0.1)]);
    assert.deepEqual(ids(tracker.update([log(10, 0.3)])), []);
  });

  it('does not match another class', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10)]);
    assert.deepEqual(ids(tracker.update([{ class_name: 'buoy', bearing: 10, h: 0.1 }])), []);
  });

  it('gives each of two nearby objects its own id', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10), log(13)]);
    const result = tracker.update([log(13.5), log(10.5)]);
    const byBearing = Object.fromEntries(result.updated.map(t => [t.detection.bearing, t.id]));
    assert.deepEqual(byBearing, { 10.5: 1, 13.5: 2 });
  });

  it('coasts through two missed frames and loses the object on the third', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10)]);
    tracker.update([log(10)]);
    assert.deepEqual(tracker.update([]).lost, []);
    assert.deepEqual(tracker.update([]).lost, []);
    assert.deepEqual(tracker.update([]).lost.map(t => t.id), [1]);
    assert.equal(tracker.following(), false);
  });

  it('picks the object up again after a missed frame', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10)]);
    tracker.update([log(10)]);
    tracker.update([]);
    assert.deepEqual(ids(tracker.update([log(11)])), [1]);
  });

  it('never reports an unconfirmed object as lost', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10)]);
    tracker.update([]);
    tracker.update([]);
    assert.deepEqual(tracker.update([]).lost, []);
  });

  it('never reuses an id', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10)]);
    tracker.update([log(10)]);
    tracker.update([]);
    tracker.update([]);
    tracker.update([]);
    tracker.update([log(10)]);
    assert.deepEqual(ids(tracker.update([log(10)])), [2]);
  });

  it('ignores detections without a bearing', () => {
    const tracker = new CameraTracker();
    tracker.update([{ class_name: 'log', h: 0.1 }]);
    assert.equal(tracker.following(), false);
  });

  it('returns the confirmed objects on reset', () => {
    const tracker = new CameraTracker();
    tracker.update([log(10), log(40)]);
    tracker.update([log(10)]);
    assert.deepEqual(tracker.reset().map(t => t.id), [1]);
    assert.equal(tracker.following(), false);
  });
});
