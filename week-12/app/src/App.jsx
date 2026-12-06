import React, { useState } from 'react';
import { evaluateAvailability, FIXED_BOOKINGS, ROOM_NAME } from './booking.js';
import { explainAvailability, mockAdapter } from './explain.js';

export default function App() {
  const [bookings] = useState(FIXED_BOOKINGS);
  const [now, setNow] = useState('09:00');
  const [roomBlocked, setRoomBlocked] = useState('no');
  const [start, setStart] = useState('11:30');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [decision, setDecision] = useState(null);
  const [explanationState, setExplanationState] = useState(null);
  const [isExplaining, setIsExplaining] = useState(false);

  const computeDecision = () =>
    evaluateAvailability({
      start,
      durationMinutes,
      roomBlocked,
      now,
      bookings
    });

  const handleCheck = () => {
    setDecision(computeDecision());
    setExplanationState(null);
  };

  const handleExplain = async () => {
    const nextDecision = computeDecision();
    setDecision(nextDecision);
    setIsExplaining(true);

    try {
      const res = await explainAvailability(
        {
          roomLabel: ROOM_NAME,
          start: nextDecision.start || start,
          end: nextDecision.end || '00:00',
          isAvailable: nextDecision.isAvailable,
          reasonCode: nextDecision.reasonCode
        },
        mockAdapter
      );
      setExplanationState({
        text: res.explanation,
        usedFallback: res.usedFallback,
        error: null
      });
    } catch (err) {
      setExplanationState({
        text: null,
        usedFallback: false,
        error: err.message || 'Invalid explanation request.'
      });
    } finally {
      setIsExplaining(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <div className="header">
          <h1>Smart Campus Room Availability Checker</h1>
          <p>
            Checking <strong>{ROOM_NAME}</strong> against the fixed campus booking contract (SC1–SC6).
          </p>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="now-input">Current Time (`now`)</label>
            <input
              id="now-input"
              type="time"
              className="form-control"
              value={now}
              onChange={e => {
                setNow(e.target.value);
                setExplanationState(null);
              }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="room-blocked">Room Blocked (`roomBlocked`)</label>
            <select
              id="room-blocked"
              className="form-control"
              value={roomBlocked}
              onChange={e => {
                setRoomBlocked(e.target.value);
                setExplanationState(null);
              }}
            >
              <option value="no">no (Open)</option>
              <option value="yes">yes (Blocked)</option>
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="start-time">Start Time (`start`)</label>
            <input
              id="start-time"
              type="time"
              className="form-control"
              value={start}
              onChange={e => {
                setStart(e.target.value);
                setExplanationState(null);
              }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="duration-minutes">Duration in Minutes (`durationMinutes`)</label>
            <input
              id="duration-minutes"
              type="text"
              inputMode="numeric"
              className="form-control"
              placeholder="e.g. 60"
              value={durationMinutes}
              onChange={e => {
                setDurationMinutes(e.target.value);
                setExplanationState(null);
              }}
            />
          </div>
        </div>

        <div className="button-row">
          <button id="check-btn" className="btn" onClick={handleCheck}>
            Check Availability
          </button>
          <button
            id="explain-btn"
            className="btn btn-secondary"
            onClick={handleExplain}
            disabled={isExplaining}
          >
            {isExplaining ? 'Explaining...' : 'Explain availability'}
          </button>
        </div>

        {decision && (
          <div
            className={`result-card ${decision.isAvailable ? 'available' : 'unavailable'}`}
            data-testid="decision-card"
          >
            <div className="result-header">
              <div>
                <strong>{decision.isAvailable ? 'Available' : 'Unavailable'}</strong>
                <div className="meta-row">
                  <span>
                    <code>isAvailable</code>: <strong>{String(decision.isAvailable)}</strong>
                  </span>
                  <span>
                    <code>reasonCode</code>:{' '}
                    <code className="reason-pill" data-testid="reason-code">
                      {decision.reasonCode}
                    </code>
                  </span>
                </div>
              </div>
              <span className={`badge ${decision.isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
                {decision.isAvailable ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <p className="result-reason" data-testid="decision-message">
              {decision.message}
            </p>
          </div>
        )}

        {explanationState && (
          <div className="explanation-card">
            <div className="explanation-label">
              {explanationState.usedFallback ? 'Deterministic fallback explanation' : 'Generated explanation (mock)'}
            </div>
            {explanationState.error ? (
              <p className="explanation-error">{explanationState.error}</p>
            ) : (
              <p className="explanation-text">{explanationState.text}</p>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ fontSize: '16px', marginBottom: '12px', color: '#0f172a' }}>
          Existing Bookings for {ROOM_NAME}
        </h2>
        <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>
          Fixed daily bookings (SC5: never modified by availability checks).
        </p>

        {bookings.map(b => (
          <div key={b.id} className="booking-item" data-testid={`booking-${b.id}`}>
            <span>
              <strong>{b.id}</strong> — {b.title}
            </span>
            <strong>{b.timeStr}</strong>
          </div>
        ))}

        <ul className="rules-list">
          <li>SC1: Start time must be in the future (`start &gt; now`).</li>
          <li>SC2: Duration must be a whole number from 1 to 120 minutes, ending by 24:00.</li>
          <li>SC3: Overlapping bookings are unavailable; touching endpoints are allowed.</li>
          <li>SC4: Blocked room (`roomBlocked = yes`) is unavailable.</li>
          <li>SC5–SC6: Clear decision and reasonCode without altering existing bookings.</li>
        </ul>
      </div>
    </div>
  );
}
