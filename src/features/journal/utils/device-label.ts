/** Checked in order: an iPad's user agent can also mention Mac, an Android one Linux. */
const DEVICE_PATTERNS: [RegExp, string][] = [
  [/iPhone/i, "iPhone"],
  [/iPad/i, "iPad"],
  [/Android/i, "Android"],
  [/Macintosh|Mac OS X/i, "Mac"],
  [/Windows/i, "Windows"],
  [/CrOS/i, "Chromebook"],
  [/Linux/i, "Linux"],
];

/** A name for a new passkey that tells it apart in the list: "iPhone passkey". */
function describeDevice(userAgent: string): string {
  const match = DEVICE_PATTERNS.find(([pattern]) => pattern.test(userAgent));

  return match === undefined ? "Passkey" : `${match[1]} passkey`;
}

export { describeDevice };
