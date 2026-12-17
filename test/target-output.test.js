const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { TargetOutput } = require('../plugin/target-output');

function capture() {
  const deltas = [];
  return { deltas, output: new TargetOutput({ handleMessage: (_id, delta) => deltas.push(delta) }) };
}

const track = (class_name, id) =>
  ({ id, detection: { class_name, position: { latitude: 1, longitude: 2 } } });

describe('TargetOutput', () => {
  it('publishes a stationary object with speed 0', () => {
    const { deltas, output } = capture();
    output.send({ updated: [track('log', 3)], lost: [] });
    assert.deepEqual(deltas, [{
      context: 'targets.camera:forward-watch-log-3',
      updates: [{ values: [
        { path: 'navigation.position', value: { latitude: 1, longitude: 2 } },
        { path: 'navigation.speedOverGround', value: 0 }
      ] }]
    }]);
  });

  it('publishes a moving object without course or speed', () => {
    const { deltas, output } = capture();
    output.send({ updated: [track('boat', 4)], lost: [] });
    assert.deepEqual(deltas[0].updates[0].values.map(v => v.path), ['navigation.position']);
  });

  it('publishes null for a lost object', () => {
    const { deltas, output } = capture();
    output.send({ updated: [], lost: [track('kayak', 6)] });
    assert.equal(deltas[0].context, 'targets.camera:forward-watch-kayak-6');
    assert.deepEqual(deltas[0].updates[0].values.map(v => v.value), [null, null, null]);
  });
});
