const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const SignalkOutput = require('../plugin/signalk-output');

function raised(detections, handedOver) {
  const paths = [];
  const app = {
    handleMessage: (_id, delta) => {
      for (const v of delta.updates[0].values) {
        if (v.path.startsWith('notifications.') && v.value.state === 'alert') paths.push(v.path);
      }
    },
    debug: () => {}
  };
  const output = new SignalkOutput(app, { persistence_checks: 1, immediate_alert_m: 75 });
  output.sendDetections(detections, 3, handedOver);
  return paths;
}

const position = { latitude: 1, longitude: 2 };

describe('SignalkOutput hand-over', () => {
  it('raises its own alarm when nothing is handed over', () => {
    assert.deepEqual(raised([{ class_name: 'log', distance: 200, position }]), ['notifications.forwardWatch.log']);
  });

  it('leaves a handed-over class to the other plugin', () => {
    assert.deepEqual(raised([{ class_name: 'log', distance: 200, position }], new Set(['log'])), []);
  });

  it('keeps the alarm for a detection that has no position to publish', () => {
    assert.deepEqual(raised([{ class_name: 'log', distance: 200 }], new Set(['log'])), ['notifications.forwardWatch.log']);
  });

  it('keeps the immediate alarm for a close object', () => {
    assert.deepEqual(raised([{ class_name: 'log', distance: 40, position }], new Set(['log'])), ['notifications.forwardWatch.log']);
  });
});
