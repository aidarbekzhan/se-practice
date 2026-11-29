/**
 * Deterministic reason code for room availability.
 * Implements Acceptance Criteria AC1 - AC5.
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
  if (start === undefined || end === undefined || now === undefined) return 'invalid_time';
  if (!(0 <= start && start < end && end <= 1440)) return 'invalid_time';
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
