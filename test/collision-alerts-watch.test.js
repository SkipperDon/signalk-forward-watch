const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const CollisionAlertsWatch = require('../plugin/collision-alerts-watch');

function fakeApp() {
  const app = { listener: null, unsubscribed: false };
  app.onPropertyValues = (name, cb) => {
    assert.equal(name, 'collisionAlerts');
    app.listener = cb;
    return () => { app.unsubscribed = true; };
  };
  return app;
}

describe('CollisionAlertsWatch', () => {
  it('is not running before collision alerts announces itself', () => {
    const watch = new CollisionAlertsWatch();
    watch.start(fakeApp());
    assert.equal(watch.running(), false);
  });

  it('follows the latest announcement', () => {
    const app = fakeApp();
    const watch = new CollisionAlertsWatch();
    watch.start(app);
    app.listener([{ value: { evaluatesTargets: true } }]);
    assert.equal(watch.running(), true);
    app.listener([{ value: { evaluatesTargets: true } }, { value: { evaluatesTargets: false } }]);
    assert.equal(watch.running(), false);
  });

  it('forgets the announcement on stop', () => {
    const app = fakeApp();
    const watch = new CollisionAlertsWatch();
    watch.start(app);
    app.listener([{ value: { evaluatesTargets: true } }]);
    watch.stop();
    assert.equal(watch.running(), false);
    assert.equal(app.unsubscribed, true);
  });

  it('stays off on a server without PropertyValues', () => {
    const watch = new CollisionAlertsWatch();
    watch.start({});
    assert.equal(watch.running(), false);
  });
});
