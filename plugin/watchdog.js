'use strict';

// Pure watchdog logic, testable without Signal K.

function shouldFire(lastFrameAt, startedAt, now, thresholdMs) {
  const reference = lastFrameAt ?? startedAt;
  return (now - reference) > thresholdMs;
}

module.exports = { shouldFire };

