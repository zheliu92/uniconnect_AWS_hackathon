import { Link } from 'react-router-dom';
import CapacityBar from './CapacityBar';
import SpotsLeftBadge from './SpotsLeftBadge';

function EventCard({ event }) {
  const startTime = new Date(event.startTime);
  const isCancelled = event.status === 'CANCELLED';

  return (
    <Link to={`/events/${event.eventId}`} className="block">
      <div className={`card hover:shadow-lg transition-shadow ${isCancelled ? 'opacity-60' : ''}`}>
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 flex-1">
            {event.title}
            {isCancelled && (
              <span className="ml-2 badge badge-danger">CANCELLED</span>
            )}
          </h3>
          <SpotsLeftBadge spotsLeft={event.spotsLeft} capacity={event.capacity} />
        </div>

        {/* Location */}
        <p className="text-sm text-gray-600 mb-1 flex items-center">
          <span className="mr-1">📍</span>
          {event.location}
        </p>

        {/* Date/Time */}
        <p className="text-sm text-gray-600 mb-3 flex items-center">
          <span className="mr-1">🗓️</span>
          {startTime.toLocaleDateString()} at {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>

        {/* Capacity Bar */}
        {!isCancelled && (
          <CapacityBar goingCount={event.goingCount} capacity={event.capacity} />
        )}
      </div>
    </Link>
  );
}

export default EventCard;
