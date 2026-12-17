'use strict';

// signalk-collision-alerts announces itself under this PropertyValue while it runs.
const COLLISION_ALERTS_PROPERTY = 'collisionAlerts';

/**
 * Whether signalk-collision-alerts runs and evaluates sensor targets. Forward
 * Watch's own alarms for the targets it can judge stand down only then: while
 * that plugin is missing or stopped, a missing alarm would be worse than a
 * duplicate.
 */
class CollisionAlertsWatch {
  constructor() {
    this.latest = undefined;
    this.unsubscribe = undefined;
  }

  // The history replays on subscribe, so plugin start order does not matter.
  start(app) {
    this.stop();
    if (typeof app.onPropertyValues !== 'function') return;
    this.unsubscribe = app.onPropertyValues(COLLISION_ALERTS_PROPERTY, history => {
      this.latest = history[history.length - 1];
    });
  }

  stop() {
    if (this.unsubscribe) this.unsubscribe();
    this.unsubscribe = undefined;
    this.latest = undefined;
  }

  running() {
    const value = this.latest && this.latest.value;
    return typeof value === 'object' && value !== null && value.evaluatesTargets === true;
  }
}

module.exports = CollisionAlertsWatch;
