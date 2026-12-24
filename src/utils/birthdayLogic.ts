export interface BirthdayDateValidation {
  valid: boolean;
  error?: string;
}

/**
 * Validates that the entered month and day match the configured birthday date.
 * Rejects missing or out-of-range calendar values explicitly.
 */
export function validateBirthdayDate(
  monthInput: string | number,
  dayInput: string | number,
  expectedMonth: number,
  expectedDay: number
): BirthdayDateValidation {
  const month = typeof monthInput === 'string' ? Number.parseInt(monthInput, 10) : monthInput;
  const day = typeof dayInput === 'string' ? Number.parseInt(dayInput, 10) : dayInput;

  if (!Number.isFinite(month) || !Number.isFinite(day)) {
    return {
      valid: false,
      error: 'Please select both your birth month and day to unlock your memories.',
    };
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return {
      valid: false,
      error: 'That date does not look quite right. Try choosing a valid month and day.',
    };
  }

  const maxDaysByMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day > maxDaysByMonth[month - 1]) {
    return {
      valid: false,
      error: 'That day does not exist in the selected month. Give it another try.',
    };
  }

  if (month !== expectedMonth || day !== expectedDay) {
    return {
      valid: false,
      error: 'Almost! That is not quite the special day saved in the stars. Try again or peek at the clue below.',
    };
  }

  return { valid: true };
}

/**
 * Circular index navigation helpers for slideshows and card decks.
 */
export function getNextIndex(current: number, length: number): number {
  if (length <= 0) return 0;
  return (current + 1) % length;
}

export function getPrevIndex(current: number, length: number): number {
  if (length <= 0) return 0;
  return (current - 1 + length) % length;
}

/**
 * Formats a month index (1-12) to its readable name.
 */
export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function getDaysInMonth(month: number): number {
  if (!Number.isFinite(month) || month < 1 || month > 12) return 31;
  const maxDays = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return maxDays[month - 1];
}

/**
 * Clamps a numeric wish text to a clean display summary.
 */
export function sanitizeWishText(raw: string, maxLength = 220): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1)}…`;
}

/**
 * Returns deterministic celebratory burst particle velocities distributed in a ring.
 */
export function computeBurstAngles(count: number, offsetRad = 0): number[] {
  if (count <= 0) return [];
  const angles: number[] = [];
  for (let i = 0; i < count; i += 1) {
    angles.push(offsetRad + (Math.PI * 2 * i) / count);
  }
  return angles;
}
