import { useState, useEffect } from 'react';
import { api } from '../api';
import ConfirmAttendanceBanner from '../components/ConfirmAttendanceBanner';
import EmbeddedCalendar from '../components/EmbeddedCalendar';
import WaitlistPositionBadge from '../components/WaitlistPositionBadge';
import { Link } from 'react-router-dom';

function MyRSVPsScreen({ currentUser, showToast }) {
  const [rsvps, setRsvps] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDateEvents, setSelectedDateEvents] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    loadRSVPs();
  }, [currentUser]);

  const loadRSVPs = async () => {
    try {
      setLoading(true);
      const rsvpData = await api.getMyRSVPs();
      setRsvps(rsvpData);

      // Load event details for each RSVP
      const eventPromises = rsvpData.map((rsvp) => api.getEvent(rsvp.eventId));
      const eventData = await Promise.all(eventPromises);
      setEvents(eventData);
    } catch (error) {
      showToast('Failed to load RSVPs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (eventId, action) => {
    try {
      await api.confirmAttendance(eventId, action);
      if (action === 'CONFIRM') {
        showToast('Attendance confirmed!', 'success');
      } else {
        showToast('RSVP cancelled', 'success');
      }
      await loadRSVPs();
    } catch (error) {
      showToast(error.message || 'Failed to process confirmation', 'error');
    }
  };

  const handleDateClick = (date, eventsOnDate) => {
    setSelectedDate(date);
    setSelectedDateEvents(eventsOnDate);
  };

  const closeDatePanel = () => {
    setSelectedDate(null);
    setSelectedDateEvents(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-600">Loading your RSVPs...</div>
      </div>
    );
  }

  const goingRSVPs = rsvps.filter((r) => r.status === 'GOING');
  const waitlistRSVPs = rsvps.filter((r) => r.status === 'WAITLIST');

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">My RSVPs</h1>
        <p className="text-gray-600 mt-1">View and manage your event registrations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RSVP Lists */}
        <div className="lg:col-span-2 space-y-6">
          {/* Confirmation Banners */}
          {goingRSVPs.map((rsvp) => {
            const event = events.find((e) => e.eventId === rsvp.eventId);
            return event ? (
              <ConfirmAttendanceBanner
                key={rsvp.eventId}
                event={event}
                rsvp={rsvp}
                onConfirm={(action) => handleConfirm(event.eventId, action)}
              />
            ) : null;
          })}

          {/* Going Events */}
          {goingRSVPs.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Going ({goingRSVPs.length})
              </h2>
              <div className="space-y-3">
                {goingRSVPs.map((rsvp) => {
                  const event = events.find((e) => e.eventId === rsvp.eventId);
                  if (!event) return null;

                  const startTime = new Date(event.startTime);
                  const isCancelled = event.status === 'CANCELLED';

                  return (
                    <Link
                      key={rsvp.eventId}
                      to={`/events/${event.eventId}`}
                      className="block p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {event.title}
                            {isCancelled && (
                              <span className="ml-2 badge badge-danger">CANCELLED</span>
                            )}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            📍 {event.location}
                          </p>
                          <p className="text-sm text-gray-600">
                            🗓️ {startTime.toLocaleDateString()} at{' '}
                            {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <div>
                          {rsvp.confirmed ? (
                            <span className="badge badge-success">Confirmed</span>
                          ) : (
                            <span className="badge badge-warning">Not Confirmed</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Waitlist Events */}
          {waitlistRSVPs.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Waitlist ({waitlistRSVPs.length})
              </h2>
              <div className="space-y-3">
                {waitlistRSVPs
                  .sort((a, b) => a.rsvpAt.localeCompare(b.rsvpAt))
                  .map((rsvp, index) => {
                    const event = events.find((e) => e.eventId === rsvp.eventId);
                    if (!event) return null;

                    const startTime = new Date(event.startTime);

                    return (
                      <Link
                        key={rsvp.eventId}
                        to={`/events/${event.eventId}`}
                        className="block p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{event.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">
                              📍 {event.location}
                            </p>
                            <p className="text-sm text-gray-600">
                              🗓️ {startTime.toLocaleDateString()} at{' '}
                              {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          <WaitlistPositionBadge position={index + 1} />
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </div>
          )}

          {rsvps.length === 0 && (
            <div className="card text-center py-12">
              <p className="text-gray-600">You haven't RSVP'd to any events yet.</p>
              <Link to="/" className="btn btn-primary mt-4">
                Browse Events
              </Link>
            </div>
          )}
        </div>

        {/* Calendar */}
        <div className="lg:col-span-1">
          <div className="card sticky top-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Calendar</h2>
            <EmbeddedCalendar
              rsvps={rsvps}
              events={events}
              onDateClick={handleDateClick}
            />
          </div>
        </div>
      </div>

      {/* Date Panel Modal */}
      {selectedDateEvents && selectedDate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">
                Events on {selectedDate.toLocaleDateString()}
              </h3>
              <button
                onClick={closeDatePanel}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="space-y-3">
              {selectedDateEvents.map((event) => {
                const startTime = new Date(event.startTime);
                return (
                  <Link
                    key={event.eventId}
                    to={`/events/${event.eventId}`}
                    onClick={closeDatePanel}
                    className="block p-3 bg-gray-50 hover:bg-gray-100 rounded-lg"
                  >
                    <h4 className="font-semibold text-gray-900">{event.title}</h4>
                    <p className="text-sm text-gray-600">📍 {event.location}</p>
                    <p className="text-sm text-gray-600">
                      ⏰ {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyRSVPsScreen;
