/**
 * Input validation for the Smart Campus availability contract (Week 12).
 * Separates input parsing and format/boundary validation from booking rules.
 */

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const INTEGER_RE = /^-?\d+$/;

/**
 * Parse a strict HH:MM (00:00-23:59) time string into minutes from midnight.
 * Returns -1 when invalid.
 */
export function parseTimeHHMM(value) {
  if (typeof value !== 'string') return -1;
  const trimmed = value.trim();
  const match = TIME_RE.exec(trimmed);
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Format minutes from midnight as HH:MM (supports 1440 as 24:00).
 */
export function formatMinutesHHMM(minutes) {
  if (minutes === 1440) return '24:00';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Validate raw contract inputs before running deterministic availability rules.
 *
 * @param {Object} raw
 * @param {string} raw.start - HH:MM
 * @param {number|string} raw.durationMinutes - whole number of minutes
 * @param {string|boolean} raw.roomBlocked - 'yes'|'no' or boolean
 * @param {string} raw.now - HH:MM
 * @returns {{ ok: boolean, reasonCode?: 'invalid_time', message?: string, parsed?: Object }}
 */
export function validateAvailabilityInput({ start, durationMinutes, roomBlocked, now } = {}) {
  const startMinutes = parseTimeHHMM(start);
  const nowMinutes = parseTimeHHMM(now);

  if (startMinutes < 0) {
    return {
      ok: false,
      reasonCode: 'invalid_time',
      message: 'Enter a valid start time in HH:MM format (00:00-23:59).'
    };
  }

  if (nowMinutes < 0) {
    return {
      ok: false,
      reasonCode: 'invalid_time',
      message: 'Enter a valid current time in HH:MM format (00:00-23:59).'
    };
  }

  let duration;
  if (typeof durationMinutes === 'number') {
    if (!Number.isInteger(durationMinutes)) {
      return {
        ok: false,
        reasonCode: 'invalid_time',
        message: 'Enter a duration from 1 to 120 minutes (whole number).'
      };
    }
    duration = durationMinutes;
  } else if (typeof durationMinutes === 'string') {
    const trimmed = durationMinutes.trim();
    if (!INTEGER_RE.test(trimmed)) {
      return {
        ok: false,
        reasonCode: 'invalid_time',
        message: 'Enter a duration from 1 to 120 minutes (whole number).'
      };
    }
    duration = Number(trimmed);
  } else {
    return {
      ok: false,
      reasonCode: 'invalid_time',
      message: 'Enter a duration from 1 to 120 minutes (whole number).'
    };
  }

  if (duration <= 0) {
    return {
      ok: false,
      reasonCode: 'invalid_time',
      message: 'Enter a duration from 1 to 120 minutes.'
    };
  }

  const endMinutes = startMinutes + duration;
  if (endMinutes > 1440) {
    return {
      ok: false,
      reasonCode: 'invalid_time',
      message: 'Booking end time cannot be after 24:00.'
    };
  }

  const normalizedBlocked =
    typeof roomBlocked === 'boolean'
      ? roomBlocked
      : String(roomBlocked).trim().toLowerCase() === 'yes';

  return {
    ok: true,
    parsed: {
      startMinutes,
      endMinutes,
      durationMinutes: duration,
      nowMinutes,
      roomBlocked: normalizedBlocked
    }
  };
}
