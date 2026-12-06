import React, { useState } from 'react';
import { availabilityReason, canBook } from './booking';
import { checkRoomAvailability, toMinutes } from './availability.js';
import { explainAvailability, mockAdapter } from './explain.js';

const INITIAL_ROOMS = [
  {
    id: 'room-101',
    name: 'Room 101 (Seminar Room)',
    isBlocked: false,
    bookings: [
      { id: 'b1', title: 'Calculus Discussion', start: 600, end: 660, timeStr: '10:00 - 11:00' }
    ]
  },
  {
    id: 'room-102',
    name: 'Room 102 (Lab)',
    isBlocked: true,
    bookings: []
  }
];

export default function App() {
  const [rooms] = useState(INITIAL_ROOMS);
  const [selectedRoomId, setSelectedRoomId] = useState('room-101');
  const [isBlocked, setIsBlocked] = useState(false);
  const [currentTime, setCurrentTime] = useState('09:00');
  const [startTime, setStartTime] = useState('11:00');
  const [endTime, setEndTime] = useState('12:00');
  const [isEndOfDay, setIsEndOfDay] = useState(false);
  const [decision, setDecision] = useState(null);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [explanationState, setExplanationState] = useState(null);
  const [isExplaining, setIsExplaining] = useState(false);

  const currentRoom = rooms.find(r => r.id === selectedRoomId) || rooms[0];

  const computeDecision = () => {
    const startMinutes = toMinutes(startTime);
    const endMinutes = isEndOfDay ? 1440 : toMinutes(endTime);
    const currentMinutes = toMinutes(currentTime);

    const roomToCheck = {
      ...currentRoom,
      isBlocked: isBlocked || currentRoom.isBlocked
    };

    const params = {
      start: startMinutes,
      end: endMinutes,
      now: currentMinutes,
      blocked: roomToCheck.isBlocked,
      bookings: roomToCheck.bookings
    };

    // Evaluated via pure extracted canBook decision engine
    const available = canBook(params);
    const reasonCode = availabilityReason(params);

    // Pure check: provides descriptive feedback while respecting canBook decision
    const result = checkRoomAvailability(roomToCheck, startMinutes, endMinutes, currentMinutes);
    return {
      available,
      reasonCode,
      reason: result.reason,
      roomLabel: currentRoom.name,
      start: startTime,
      end: isEndOfDay ? '24:00' : endTime
    };
  };

  const handleCheck = () => {
    setDecision(computeDecision());
    setExplanationState(null);
  };

  const handleExplain = async () => {
    const nextDecision = computeDecision();
    setDecision(nextDecision);
    setIsExplaining(true);

    const failingAdapter = async () => {
      throw new Error('Simulated adapter failure');
    };

    try {
      const res = await explainAvailability(
        {
          roomLabel: nextDecision.roomLabel,
          start: nextDecision.start,
          end: nextDecision.end,
          isAvailable: nextDecision.available,
          reasonCode: nextDecision.reasonCode
        },
        simulateFailure ? failingAdapter : mockAdapter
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
          <p>Verify room availability for meeting slots according to campus booking policy.</p>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="room-select">Selected Room</label>
            <select
              id="room-select"
              className="form-control"
              value={selectedRoomId}
              onChange={e => {
                const id = e.target.value;
                setSelectedRoomId(id);
                const r = rooms.find(item => item.id === id);
                setIsBlocked(r ? r.isBlocked : false);
                setDecision(null);
                setExplanationState(null);
              }}
            >
              {rooms.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name} {r.isBlocked ? '(Blocked)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="current-time">Supplied Current Time</label>
            <input
              id="current-time"
              type="time"
              className="form-control"
              value={currentTime}
              onChange={e => {
                setCurrentTime(e.target.value);
                setExplanationState(null);
              }}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={isBlocked}
              onChange={e => {
                setIsBlocked(e.target.checked);
                setExplanationState(null);
              }}
            />
            Mark room as blocked (Maintenance / Reserved)
          </label>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="start-time">Candidate Start Time</label>
            <input
              id="start-time"
              type="time"
              className="form-control"
              value={startTime}
              onChange={e => {
                setStartTime(e.target.value);
                setExplanationState(null);
              }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="end-time">Candidate End Time</label>
            <input
              id="end-time"
              type="time"
              className="form-control"
              value={endTime}
              disabled={isEndOfDay}
              onChange={e => {
                setEndTime(e.target.value);
                setExplanationState(null);
              }}
            />
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={isEndOfDay}
                onChange={e => {
                  setIsEndOfDay(e.target.checked);
                  setExplanationState(null);
                }}
              />
              Book until End of Day (24:00)
            </label>
          </div>
        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={e => setSimulateFailure(e.target.checked)}
            />
            Simulate API failure (show deterministic fallback)
          </label>
        </div>

        <div className="button-row">
          <button className="btn" onClick={handleCheck}>
            Check Availability
          </button>
          <button className="btn btn-secondary" onClick={handleExplain} disabled={isExplaining}>
            {isExplaining ? 'Explaining...' : 'Explain availability'}
          </button>
        </div>

        {decision && (
          <div className={`result-card ${decision.available ? 'available' : 'unavailable'}`}>
            <div className="result-header">
              <strong>Availability Decision:</strong>
              <span className={`badge ${decision.available ? 'badge-available' : 'badge-unavailable'}`}>
                {decision.available ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <div className="result-reason">{decision.reason}</div>
          </div>
        )}

        {explanationState && (
          <div className="explanation-card">
            <div className="explanation-label">
              {explanationState.usedFallback
                ? 'Generated explanation (deterministic fallback), not a booking decision'
                : 'Generated explanation (mock), not a booking decision'}
            </div>
            {explanationState.error ? (
              <div className="explanation-error">{explanationState.error}</div>
            ) : (
              <p className="explanation-text">{explanationState.text}</p>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Existing Bookings for {currentRoom.name}</h3>
        <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>
          Checking availability does not alter or confirm any bookings (AC5).
        </p>
        {currentRoom.bookings.length === 0 ? (
          <div style={{ color: '#64748b', fontSize: '14px' }}>No existing bookings for today.</div>
        ) : (
          currentRoom.bookings.map(b => (
            <div key={b.id} className="booking-item">
              <span>{b.title}</span>
              <strong>{b.timeStr}</strong>
            </div>
          ))
        )}

        <ul className="rules-list">
          <li>• AC1: Candidate interval [start, end) must be strictly after supplied current time.</li>
          <li>• AC2: Maximum booking length is 120 minutes.</li>
          <li>• AC3: Blocked rooms cannot be booked.</li>
          <li>• AC4: Overlaps are rejected; touching endpoints (e.g. 11:00-12:00 after 10:00-11:00) are allowed.</li>
        </ul>
      </div>
    </div>
  );
}
