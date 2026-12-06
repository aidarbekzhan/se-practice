import { describe, expect, test } from 'vitest';
import { evaluateAvailability, FIXED_BOOKINGS } from './booking.js';
import { validateAvailabilityInput } from './validation.js';

describe('Week 12 Smart Campus availability contract (T1-T8)', () => {
  test('T1: valid free interval (11:30, 60 min) -> available', () => {
    const res = evaluateAvailability({
      start: '11:30',
      durationMinutes: 60,
      roomBlocked: 'no',
      now: '09:00',
      bookings: FIXED_BOOKINGS
    });
    expect(res.isAvailable).toBe(true);
    expect(res.reasonCode).toBe('available');
    expect(res.message).toContain('11:30-12:30');
  });

  test('T2: overlap with existing booking B1 (10:30, 60 min) -> overlap', () => {
    const res = evaluateAvailability({
      start: '10:30',
      durationMinutes: 60,
      roomBlocked: 'no',
      now: '09:00',
      bookings: FIXED_BOOKINGS
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe('overlap');
    expect(res.message).toContain('10:00-11:00');
  });

  test('T3: blocked room (11:30, 60 min, blocked=yes) -> room_blocked', () => {
    const res = evaluateAvailability({
      start: '11:30',
      durationMinutes: 60,
      roomBlocked: 'yes',
      now: '09:00',
      bookings: FIXED_BOOKINGS
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe('room_blocked');
  });

  test('T4: duration = 0 (11:30, 0 min) -> invalid_time', () => {
    const res = evaluateAvailability({
      start: '11:30',
      durationMinutes: 0,
      roomBlocked: 'no',
      now: '09:00',
      bookings: FIXED_BOOKINGS
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe('invalid_time');
  });

  test('T5: duration = 121 minutes (11:30, 121 min) -> too_long', () => {
    const res = evaluateAvailability({
      start: '11:30',
      durationMinutes: 121,
      roomBlocked: 'no',
      now: '09:00',
      bookings: FIXED_BOOKINGS
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe('too_long');
  });

  test('T6: past start time (08:00, 30 min, now 09:00) -> past_time', () => {
    const res = evaluateAvailability({
      start: '08:00',
      durationMinutes: 30,
      roomBlocked: 'no',
      now: '09:00',
      bookings: FIXED_BOOKINGS
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe('past_time');
  });

  test('T7: adjacent non-overlapping interval (13:00, 60 min ending at B2 14:00) -> available', () => {
    const res = evaluateAvailability({
      start: '13:00',
      durationMinutes: 60,
      roomBlocked: 'no',
      now: '09:00',
      bookings: FIXED_BOOKINGS
    });
    expect(res.isAvailable).toBe(true);
    expect(res.reasonCode).toBe('available');
  });

  test('T8: booking data remains exactly B1 and B2 after running T1-T7', () => {
    const snapshot = JSON.stringify(FIXED_BOOKINGS);
    const inputs = [
      { start: '11:30', durationMinutes: 60, roomBlocked: 'no', now: '09:00' },
      { start: '10:30', durationMinutes: 60, roomBlocked: 'no', now: '09:00' },
      { start: '11:30', durationMinutes: 60, roomBlocked: 'yes', now: '09:00' },
      { start: '11:30', durationMinutes: 0, roomBlocked: 'no', now: '09:00' },
      { start: '11:30', durationMinutes: 121, roomBlocked: 'no', now: '09:00' },
      { start: '08:00', durationMinutes: 30, roomBlocked: 'no', now: '09:00' },
      { start: '13:00', durationMinutes: 60, roomBlocked: 'no', now: '09:00' }
    ];
    for (const input of inputs) {
      evaluateAvailability({ ...input, bookings: FIXED_BOOKINGS });
    }
    expect(FIXED_BOOKINGS).toHaveLength(2);
    expect(FIXED_BOOKINGS[0].timeStr).toBe('10:00-11:00');
    expect(FIXED_BOOKINGS[1].timeStr).toBe('14:00-15:00');
    expect(JSON.stringify(FIXED_BOOKINGS)).toBe(snapshot);
  });

  test('Validation rejects non-integer, negative, hostile strings, and end > 24:00', () => {
    for (const bad of ['abc', '-5', '1.5', '<img src=x onerror=alert(1)>', '']) {
      const v = validateAvailabilityInput({
        start: '11:30',
        durationMinutes: bad,
        roomBlocked: 'no',
        now: '09:00'
      });
      expect(v.ok).toBe(false);
      expect(v.reasonCode).toBe('invalid_time');
    }

    const afterMidnight = evaluateAvailability({
      start: '23:30',
      durationMinutes: 60,
      roomBlocked: 'no',
      now: '09:00'
    });
    expect(afterMidnight.reasonCode).toBe('invalid_time');
  });

  test('Rule precedence: invalid_time before past_time, past_time before too_long', () => {
    expect(
      evaluateAvailability({ start: '08:00', durationMinutes: 0, roomBlocked: 'yes', now: '09:00' }).reasonCode
    ).toBe('invalid_time');
    expect(
      evaluateAvailability({ start: '08:00', durationMinutes: 121, roomBlocked: 'yes', now: '09:00' }).reasonCode
    ).toBe('past_time');
  });
});
