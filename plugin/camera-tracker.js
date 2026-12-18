'use strict';

// Frames come seconds apart and the boat yaws between them, so boxes are
// matched by true bearing, which yaw does not move, rather than box overlap.
const BEARING_GATE_DEG = 5;
// Box height stands in for range; between frames it changes by far less than this.
const MIN_HEIGHT_RATIO = 0.5;
const MAX_HEIGHT_RATIO = 2;
// A single false detection never becomes a target.
const CONFIRM_HITS = 2;
// A track missed in more frames than this in a row is lost.
const MAX_MISSES = 2;

function bearingDiff(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function heightsMatch(a, b) {
  const ratio = a / b;
  return ratio >= MIN_HEIGHT_RATIO && ratio <= MAX_HEIGHT_RATIO;
}

/**
 * Follows camera detections across frames, so each object keeps one id while
 * it stays in view. Detections need `class_name`, `bearing` (degrees true)
 * and `h` (box height, 0-1); other fields ride along on the track.
 */
class CameraTracker {
  constructor() {
    this.tracks = [];
    this.nextId = 1;
  }

  /**
   * Takes one frame's detections.
   * @returns {{ updated: object[], lost: object[] }} confirmed tracks seen in
   *   this frame, and confirmed tracks lost with it
   */
  update(detections) {
    const unmatched = new Set(this.tracks);
    const pairs = [];
    for (const detection of detections) {
      if (typeof detection.bearing !== 'number' || typeof detection.h !== 'number') continue;
      for (const track of this.tracks) {
        const diff = bearingDiff(track.detection.bearing, detection.bearing);
        if (track.detection.class_name === detection.class_name &&
            diff <= BEARING_GATE_DEG &&
            heightsMatch(track.detection.h, detection.h)) {
          pairs.push({ track, detection, diff });
        }
      }
    }

    const used = new Set();
    pairs.sort((a, b) => a.diff - b.diff);
    for (const { track, detection } of pairs) {
      if (!unmatched.has(track) || used.has(detection)) continue;
      unmatched.delete(track);
      used.add(detection);
      track.detection = detection;
      track.hits++;
      track.misses = 0;
    }

    for (const detection of detections) {
      if (used.has(detection) || typeof detection.bearing !== 'number' || typeof detection.h !== 'number') continue;
      this.tracks.push({ id: null, detection, hits: 1, misses: 0 });
    }

    const lost = [];
    for (const track of unmatched) {
      track.misses++;
      if (track.misses > MAX_MISSES) {
        this.tracks.splice(this.tracks.indexOf(track), 1);
        if (track.id !== null) lost.push(track);
      }
    }

    const updated = [];
    for (const track of this.tracks) {
      if (track.misses > 0 || track.hits < CONFIRM_HITS) continue;
      if (track.id === null) track.id = this.nextId++;
      updated.push(track);
    }
    return { updated, lost };
  }

  /** Whether anything is in view or still being followed. */
  following() {
    return this.tracks.length > 0;
  }

  /** Ends every track; returns the confirmed ones. */
  reset() {
    const confirmed = this.tracks.filter(t => t.id !== null);
    this.tracks = [];
    return confirmed;
  }
}

module.exports = CameraTracker;
