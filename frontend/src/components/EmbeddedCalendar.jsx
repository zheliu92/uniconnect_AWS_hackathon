import { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

function EmbeddedCalendar({ rsvps, events, onDateClick }) {
  const [selectedDate, setSelectedDate] = useState(null);

  // Get dates with GOING RSVPs
  const highlightedDates = new Set();
  const eventsByDate = new Map();

  rsvps.forEach((rsvp) => {
    if (rsvp.status === 'GOING') {
      const event = events.find((e) => e.eventId === rsvp.eventId);
      if (event) {
        const dateKey = event.startTime.slice(0, 10); // YYYY-MM-DD
        highlightedDates.add(dateKey);

        if (!eventsByDate.has(dateKey)) {
          eventsByDate.set(dateKey, []);
        }
        eventsByDate.get(dateKey).push(event);
      }
    }
  });

  // Custom tile class to highlight dates
  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      const dateKey = date.toISOString().slice(0, 10);
      if (highlightedDates.has(dateKey)) {
        return 'has-event';
      }
    }
    return null;
  };

  // Handle date click
  const handleDateClick = (date) => {
    const dateKey = date.toISOString().slice(0, 10);
    const eventsOnDate = eventsByDate.get(dateKey) || [];

    if (eventsOnDate.length > 0) {
      setSelectedDate(date);
      onDateClick(date, eventsOnDate);
    }
  };

  return (
    <div className="embedded-calendar">
      <style>{`
        .embedded-calendar .react-calendar {
          border: none;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          font-family: inherit;
        }
        .embedded-calendar .react-calendar__tile--active,
        .embedded-calendar .react-calendar__tile--now {
          background: #3b82f6;
        }
        .embedded-calendar .react-calendar__tile.has-event {
          background: #dbeafe;
          color: #1e40af;
          font-weight: 600;
        }
        .embedded-calendar .react-calendar__tile.has-event:hover {
          background: #bfdbfe;
        }
      `}</style>
      <Calendar
        onClickDay={handleDateClick}
        tileClassName={tileClassName}
      />
    </div>
  );
}

export default EmbeddedCalendar;
