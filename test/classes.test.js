const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { CLASS_NAMES } = require('../plugin/classes');
const OpenCPNOutput = require('../plugin/opencpn-output');

// Ultralytics stores the class list in the ONNX metadata as a Python dict literal.
function modelClassNames() {
  const model = fs.readFileSync(path.join(__dirname, '..', 'models', 'forward-watch.onnx'));
  const match = model.toString('latin1').match(/\{0: '[^}]*\}/);
  assert.ok(match, 'class names not found in model metadata');
  return [...match[0].matchAll(/(\d+): '([^']*)'/g)]
    .sort((a, b) => Number(a[1]) - Number(b[1]))
    .map(m => m[2]);
}

describe('classes', () => {
  it('lists the bundled model\'s classes in its output order', () => {
    assert.deepEqual(CLASS_NAMES, modelClassNames());
  });

  it('shows every class as a fake AIS vessel', () => {
    const contexts = [];
    const app = { handleMessage: (_id, delta) => contexts.push(delta.context), debug: () => {} };
    new OpenCPNOutput(app).sendDetections(CLASS_NAMES.map(class_name => ({
      class_name,
      confidence: 0.9,
      bearing: 0,
      position: { latitude: 0, longitude: 0 }
    })));
    assert.equal(new Set(contexts).size, CLASS_NAMES.length);
  });
});
