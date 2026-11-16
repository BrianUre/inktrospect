/** Swipes closer together than this count as rushing. */
const RUSHED_SWIPE_GAP_MS = 1000;

/** How many consecutive rushed swipes trigger the "slow down" pause. */
const RUSHED_SWIPE_COUNT = 3;

const SWIPE_PAUSE_MS = 5000;

/** Keeps only the timestamps that matter for pace detection. */
function recordSwipe(timestamps: number[], timestamp: number): number[] {
  return [...timestamps, timestamp].slice(-RUSHED_SWIPE_COUNT);
}

/** True when the last few swipes all came in quick succession. */
function isSwipingTooFast(timestamps: number[]): boolean {
  if (timestamps.length < RUSHED_SWIPE_COUNT) {
    return false;
  }

  return timestamps
    .slice(1)
    .every(
      (timestamp, index) =>
        timestamp - timestamps[index] <= RUSHED_SWIPE_GAP_MS,
    );
}

export { isSwipingTooFast, recordSwipe, RUSHED_SWIPE_GAP_MS, SWIPE_PAUSE_MS };
