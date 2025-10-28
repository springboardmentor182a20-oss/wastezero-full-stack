// time-ago.helper.ts

/**
 * @fileoverview Utility functions for calculating and formatting "time ago" strings.
 * This helper provides a human-readable representation of the time difference between a given date and now.
 */

/**
 * Interface for a time interval object.
 * Defines a human-readable label and its equivalent duration in seconds.
 */
interface TimeInterval {
  label: string;
  seconds: number;
}

/**
 * A constant array defining the time intervals used for calculation.
 * The order is critical (from largest to smallest) for the loop logic to work correctly.
 */
const intervals: readonly TimeInterval[] = [
  { label: 'year', seconds: 31536000 },
  { label: 'month', seconds: 2592000 },
  { label: 'day', seconds: 86400 },
  { label: 'hour', seconds: 3600 },
  { label: 'minute', seconds: 60 },
  { label: 'second', seconds: 1 },
];

/**
 * Calculates a "time ago" string from a given date.
 * @param date The date to compare against. Accepts a string, a Date object, or a number (milliseconds since epoch).
 * @returns A formatted string like "5 minutes ago", "just now", "invalid date", or "in the future".
 */
export function timeAgo(date: string | Date | number): string {
  // 1. Handle edge case for missing or null input date.
  if (!date) {
    return 'just now';
  }

  // 2. Safely convert the input into a Date object.
  const dateObject: Date = new Date(date);

  // 3. Validate the date object's validity.
  if (isNaN(dateObject.getTime())) {
    console.error('Invalid date provided to timeAgo:', date);
    return 'invalid date';
  }

  // 4. Calculate the total difference in seconds (time elapsed).
  const seconds: number = Math.floor((Date.now() - dateObject.getTime()) / 1000);

  // 5. Handle special cases: future dates and very recent past.
  if (seconds < 0) {
    // Date is in the future relative to the current time.
    return 'in the future';
  }

  if (seconds < 5) {
    // Use a small buffer (e.g., 5 seconds) before displaying "seconds ago".
    return 'just now';
  }

  // 6. Loop through intervals to find the largest match.
  for (const interval of intervals) {
    const count: number = Math.floor(seconds / interval.seconds);

    // Find the first interval where the difference is at least one unit.
    if (count >= 1) {
      // Return the formatted string, correctly handling pluralization.
      const label = interval.label;
      const pluralSuffix = count !== 1 ? 's' : '';
      return `${count} ${label}${pluralSuffix} ago`;
    }
  }

  // 7. Fallback for any dates less than the smallest interval (1 second) but not caught by seconds < 5.
  return 'just now';
}