export const REASON_CODES = [
  'available',
  'invalid_time',
  'past_time',
  'too_long',
  'room_blocked',
  'overlap',
];

export const DEFAULT_TIMEOUT_MS = 2500;

export const SYSTEM_INSTRUCTION =
  'Turn the availability JSON into a student-friendly explanation in 1-2 sentences using only the provided fields. Do not invent facts or override isAvailable.\n' +
  'Example input: {"roomLabel":"Room 204","start":"14:00","end":"15:00","isAvailable":false,"reasonCode":"too_long"}\n' +
  'Example output: Room 204 is unavailable from 14:00 to 15:00 because the requested booking exceeds the maximum allowed duration.';

const START_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const END_TIME_RE = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;
const ANY_TIME_RE = /(?<!\d)\d{1,2}:\d{2}(?!\d)/g;
const AM_PM_TIME_RE = /\b(?:1[0-2]|0?[1-9])(?::[0-5]\d)?\s*(?:a\.?m\.?|p\.?m\.?)\b/i;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const URL_RE = /\b(?:https?:\/\/|www\.)\S+/i;

function validateInput(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('Explanation request must be an object.');
  }

  const { roomLabel, start, end, isAvailable, reasonCode } = input;

  if (typeof roomLabel !== 'string') {
    throw new Error('roomLabel must be a string.');
  }
  const trimmedRoom = roomLabel.trim();
  if (trimmedRoom.length === 0 || trimmedRoom.length > 60) {
    throw new Error('roomLabel must be 1 to 60 characters after trimming.');
  }
  if (CONTROL_CHAR_RE.test(roomLabel)) {
    throw new Error('roomLabel must not contain control characters.');
  }

  if (typeof start !== 'string' || !START_TIME_RE.test(start)) {
    throw new Error('start must be a valid HH:MM time.');
  }
  if (typeof end !== 'string' || !END_TIME_RE.test(end)) {
    throw new Error('end must be a valid HH:MM time (up to 24:00).');
  }
  if (typeof isAvailable !== 'boolean') {
    throw new Error('isAvailable must be a boolean.');
  }
  if (!REASON_CODES.includes(reasonCode)) {
    throw new Error('reasonCode must be one of the deterministic availability codes.');
  }
  if (isAvailable !== (reasonCode === 'available')) {
    throw new Error('isAvailable disagrees with reasonCode.');
  }

  return {
    roomLabel: trimmedRoom,
    start,
    end,
    isAvailable,
    reasonCode,
  };
}

export function buildFallbackExplanation({ roomLabel, start, end, reasonCode }) {
  switch (reasonCode) {
    case 'available':
      return `${roomLabel} is available from ${start} to ${end}.`;
    case 'invalid_time':
      return `${roomLabel} cannot be booked from ${start} to ${end} because the time range is invalid.`;
    case 'past_time':
      return `${roomLabel} cannot be booked from ${start} to ${end} because the start time is not in the future.`;
    case 'too_long':
      return `${roomLabel} cannot be booked from ${start} to ${end} because the request exceeds the 120-minute limit.`;
    case 'room_blocked':
      return `${roomLabel} is unavailable from ${start} to ${end} because the room is currently blocked.`;
    case 'overlap':
      return `${roomLabel} is unavailable from ${start} to ${end} because it overlaps an existing booking.`;
    default:
      return `${roomLabel} availability status for ${start} to ${end} could not be explained.`;
  }
}

function countSentences(text) {
  const parts = text
    .split(/[.!?]+/)
    .map(part => part.trim())
    .filter(Boolean);
  return parts.length;
}

function validateOutput(raw, input) {
  const text = typeof raw?.explanation === 'string' ? raw.explanation.trim() : '';
  if (!text || text.length > 280) {
    return null;
  }
  if (countSentences(text) > 2) {
    return null;
  }

  const lower = text.toLowerCase();
  if (input.isAvailable) {
    if (
      !/\bavailable\b/.test(lower) ||
      /\b(unavailable|not\s+available|cannot\s+be\s+booked|can't\s+be\s+booked|blocked|overlaps?|reserved|closed)\b/.test(lower)
    ) {
      return null;
    }
  } else {
    const statesUnavailable = /\b(unavailable|not\s+available|cannot\s+be\s+booked|can't\s+be\s+booked)\b/.test(lower);
    const claimsAvailable = /(?<!not\s)\b(is\s+available|can\s+be\s+booked|will\s+be\s+available|is\s+free|booking\s+is\s+permitted|permitted\s+to\s+book|allowed\s+to\s+book|free\s+to\s+book|slot\s+is\s+open)\b/.test(lower);
    if (!statesUnavailable || claimsAvailable) {
      return null;
    }
  }

  if (URL_RE.test(text)) {
    return null;
  }

  if (AM_PM_TIME_RE.test(text)) {
    return null;
  }

  const mentionedTimes = text.match(ANY_TIME_RE) || [];
  const allowedTimes = new Set([input.start, input.end]);
  for (const t of mentionedTimes) {
    if (!allowedTimes.has(t)) {
      return null;
    }
  }

  return text;
}

export async function mockAdapter(input) {
  const { roomLabel, start, end, reasonCode } = input;
  switch (reasonCode) {
    case 'available':
      return {
        explanation: `${roomLabel} is available for your requested slot from ${start} to ${end}. No conflicts or policy limits prevent this booking.`,
      };
    case 'invalid_time':
      return {
        explanation: `${roomLabel} is unavailable for ${start} to ${end} because the start time must be before the end time within the same day.`,
      };
    case 'past_time':
      return {
        explanation: `${roomLabel} is unavailable for ${start} to ${end} because the requested start time is not after the current time.`,
      };
    case 'too_long':
      return {
        explanation: `${roomLabel} is unavailable for ${start} to ${end} because campus policy limits bookings to 120 minutes.`,
      };
    case 'room_blocked':
      return {
        explanation: `${roomLabel} is unavailable from ${start} to ${end} because the room is marked as blocked.`,
      };
    case 'overlap':
      return {
        explanation: `${roomLabel} is unavailable from ${start} to ${end} because it overlaps with an existing booking.`,
      };
    default:
      return {
        explanation: buildFallbackExplanation(input),
      };
  }
}

export async function explainAvailability(input, adapter = mockAdapter, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const cleanInput = validateInput(input);
  const effectiveTimeout = typeof timeoutMs === 'number' && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  let timerId;

  try {
    const adapterPromise = Promise.resolve().then(() =>
      adapter(cleanInput, {
        signal: controller.signal,
        systemInstruction: SYSTEM_INSTRUCTION,
      })
    );

    const timeoutPromise = new Promise((_, reject) => {
      timerId = setTimeout(() => {
        controller.abort();
        reject(new Error('Explanation adapter timed out.'));
      }, effectiveTimeout);
    });

    const raw = await Promise.race([adapterPromise, timeoutPromise]);
    const validated = validateOutput(raw, cleanInput);
    if (validated) {
      return {
        explanation: validated,
        usedFallback: false,
        isAvailable: cleanInput.isAvailable,
        reasonCode: cleanInput.reasonCode,
      };
    }
  } catch {
    // Fall back to deterministic explanation on timeout or adapter failure.
  } finally {
    clearTimeout(timerId);
  }

  return {
    explanation: buildFallbackExplanation(cleanInput),
    usedFallback: true,
    isAvailable: cleanInput.isAvailable,
    reasonCode: cleanInput.reasonCode,
  };
}
