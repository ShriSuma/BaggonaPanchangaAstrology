/**
 * Single source of truth for the displayed Baggona Panchanga deployment version.
 *
 * Versioning scheme (strict base-10 rollover per place):
 *   Initial version: 1.0.0.0
 *   Each deployment bumps the rightmost digit by 1:
 *     1.0.0.0 -> 1.0.0.1 -> ... -> 1.0.0.9 -> 1.0.1.0
 *     1.0.9.9 -> 1.1.0.0
 *     1.9.9.9 -> 2.0.0.0
 *
 * Run `npm run version:bump` on each deployment to increment automatically.
 */
export const APP_VERSION = "1.0.0.0";

/**
 * Increments a 4-part deployment version string (a.b.c.d) with carry rollover at 9:
 * when a digit reaches 9 and is incremented, it wraps to 0 and increments the digit to its left.
 */
export function bumpDeploymentVersion(version: string): string {
  const parts = version.trim().split(".").map((segment) => Number.parseInt(segment, 10));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 9)) {
    throw new Error(`Invalid 4-part deployment version "${version}". Expected digits 0-9 like "1.0.0.0".`);
  }

  const next = [...parts];
  for (let i = 3; i >= 0; i -= 1) {
    if (next[i] < 9) {
      next[i] += 1;
      return next.join(".");
    }
    if (i === 0) {
      // Allow major digit to increment past 9 if ever reached
      next[0] = parts[0] + 1;
      next[1] = 0;
      next[2] = 0;
      next[3] = 0;
      return next.join(".");
    }
    next[i] = 0;
  }

  return next.join(".");
}
