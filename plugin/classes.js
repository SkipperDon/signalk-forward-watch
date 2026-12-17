'use strict';

// Must list the model's classes in its output order: the detector reads one
// score row per entry, so a class missing here is never reported.
const CLASS_NAMES = ['ship', 'boat', 'debris', 'buoy', 'kayak', 'log', 'dock', 'person'];

module.exports = { CLASS_NAMES };
