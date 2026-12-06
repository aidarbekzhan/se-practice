import { formatMinutesHHMM, validateAvailabilityInput } from './validation.js';

export const ROOM_NAME = 'Room A-101';

export const FIXED_BOOKINGS = Object.freeze([
  Object.freeze({ id: 'B1', title: 'Existing Booking B1', start: 600, end: 660, timeStr: '10:00-11:00' }),
  Object.freeze({ id: 'B2', title: 'Existing Booking B2', start: 840, end: 900, timeStr: '14:00-15:00' })
]);

/**
 * Deterministic reason code for room availability.
 * Implements Acceptance Criteria AC1 - AC5 and Week 12 rules 1 - 6.
 *
 * @param {Object} params
 * @param {number} params.start - Candidate start time in minutes from midnight (0..1440)
 * @param {number} params.end - Candidate end time in minutes from midnight (0..1440)
 * @param {number} params.now - Current time in minutes from midnight
 * @param {boolean} params.blocked - Whether the room is blocked
 * @param {Array<{start: number, end: number}>} [params.bookings=[]] - Existing room bookings
 * @returns {'available'|'invalid_time'|'past_time'|'too_long'|'room_blocked'|'overlap'}
 */
export function availabilityReason({ start, end, now, blocked, bookings = [] } = {}) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || !Number.isInteger(now)) return 'invalid_time';
  if (!(0 <= start && start < end && end <= 1440) || now < 0 || now > 1440) return 'invalid_time';
  if (!(start > now)) return 'past_time';
  if (end - start > 120) return 'too_long';
  if (blocked) return 'room_blocked';
  const list = Array.isArray(bookings) ? bookings : [];
  for (const b of list) {
    if (start < b.end && end > b.start) return 'overlap';
  }
  return 'available';
}

/**
 * Decision function for room availability.
 * Implements Acceptance Criteria AC1 - AC5.
 *
 * @param {Object} params
 * @param {number} params.start - Candidate start time in minutes from midnight (0..1440)
 * @param {number} params.end - Candidate end time in minutes from midnight (0..1440)
 * @param {number} params.now - Current time in minutes from midnight
 * @param {boolean} params.blocked - Whether the room is blocked
 * @param {Array<{start: number, end: number}>} [params.bookings=[]] - Existing room bookings
 * @returns {boolean} true if available, false if unavailable
 */
export function canBook(params = {}) {
  return availabilityReason(params) === 'available';
}

/**
 * Evaluate the Week 12 Smart Campus availability contract without mutating bookings.
 *
 * @param {Object} params
 * @param {string} params.start - Candidate start time (HH:MM)
 * @param {number|string} params.durationMinutes - Duration in whole minutes
 * @param {string|boolean} params.roomBlocked - 'yes' | 'no' | boolean
 * @param {string} params.now - Current time (HH:MM)
 * @param {Array<{id?: string, start: number, end: number, timeStr?: string}>} [params.bookings=FIXED_BOOKINGS]
 * @returns {{ isAvailable: boolean, reasonCode: string, message: string, start: string, end: string|null }}
 */
export function evaluateAvailability({
  start,
  durationMinutes,
  roomBlocked = 'no',
  now = '09:00',
  bookings = FIXED_BOOKINGS
} = {}) {
  const validation = validateAvailabilityInput({ start, durationMinutes, roomBlocked, now });
  if (!validation.ok) {
    return {
      isAvailable: false,
      reasonCode: validation.reasonCode,
      message: validation.message,
      start: typeof start === 'string' ? start : '',
      end: null
    };
  }

  const { startMinutes, endMinutes, nowMinutes, roomBlocked: blocked } = validation.parsed;
  const list = Array.isArray(bookings) ? bookings : [];
  const reasonCode = availabilityReason({
    start: startMinutes,
    end: endMinutes,
    now: nowMinutes,
    blocked,
    bookings: list
  });

  const startLabel = formatMinutesHHMM(startMinutes);
  const endLabel = formatMinutesHHMM(endMinutes);

  if (reasonCode === 'past_time') {
    return {
      isAvailable: false,
      reasonCode,
      message: `Choose a start time later than now (${formatMinutesHHMM(nowMinutes)}).`,
      start: startLabel,
      end: endLabel
    };
  }

  if (reasonCode === 'too_long') {
    return {
      isAvailable: false,
      reasonCode,
      message: 'A booking can last at most 120 minutes.',
      start: startLabel,
      end: endLabel
    };
  }

  if (reasonCode === 'room_blocked') {
    return {
      isAvailable: false,
      reasonCode,
      message: `${ROOM_NAME} is blocked.`,
      start: startLabel,
      end: endLabel
    };
  }

  if (reasonCode === 'overlap') {
    const conflict = list.find(b => startMinutes < b.end && endMinutes > b.start);
    const conflictLabel = conflict
      ? `${conflict.id ? conflict.id + ' ' : ''}${conflict.timeStr || `${formatMinutesHHMM(conflict.start)}-${formatMinutesHHMM(conflict.end)}`}`
      : 'existing booking';
    return {
      isAvailable: false,
      reasonCode,
      message: `Overlaps the booking ${conflictLabel}.`,
      start: startLabel,
      end: endLabel
    };
  }

  return {
    isAvailable: true,
    reasonCode: 'available',
    message: `${ROOM_NAME} is available ${startLabel}-${endLabel}.`,
    start: startLabel,
    end: endLabel
  };
}
