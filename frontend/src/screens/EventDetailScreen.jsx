import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import CapacityBar from '../components/CapacityBar';
import RSVPButton from '../components/RSVPButton';
import AttendeeRoster from '../components/AttendeeRoster';

function EventDetailScreen({ currentUser, showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [userRSVP, setUserRSVP] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEventDetails();
  }, [id, currentUser]);

  const loadEventDetails = async () => {
    try {
      setLoading(true);
      const eventData = await api.getEvent(id);
      setEvent(eventData);

      // Load user's RSVP if student
      if (currentUser?.role === 'STUDENT') {
        const rsvps = await api.getMyRSVPs();
        const myRSVP = rsvps.find((r) => r.eventId === id);
        setUserRSVP(myRSVP || null);
      }

      // Load attendees if admin
      if (currentUser?.role === 'ADMIN') {
        const attendeeData = await api.getAttendees(id);
        setAttendees(attendeeData);
      }
    } catch (error) {
      showToast('Failed to load event details', 'error');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleRSVP = async () => {
    try {
      const result = await api.createRSVP(id);
      if (result.status === 'GOING') {
        showToast('RSVP successful! You\'re going!', 'success');
      } else {
        showToast('Added to waitlist', 'info');
      }
      await loadEventDetails();
    } catch (error) {
      showToast(error.message || 'Failed to RSVP', 'error');
    }
  };

  const handleCancelRSVP = async () => {
    try {
      await api.cancelRSVP(id);
      showToast('RSVP cancelled', 'success');
      await loadEventDetails();
    } catch (error) {
      showToast(error.message || 'Failed to cancel RSVP', 'error');
    }
  };

  const handleCancelEvent = async () => {
    if (!confirm('Are you sure you want to cancel this event? All attendees will be notified.')) {
      return;
    }

    try {
      await api.cancelEvent(id);
      showToast('Event cancelled and attendees notified', 'success');
      await loadEventDetails();
    } catch (error) {
      showToast(error.message || 'Failed to cancel event', 'error');
    }
  };

  const handleSendReminder = async () => {
    try {
      await api.sendReminder(id);
      showToast('Reminder sent to all attendees', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to send reminder', 'error');
    }
  };

  const handleTriggerNudge = async () => {
    try {
      await api.triggerNudge(id);
      showToast('Confirmation nudge sent (demo)', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to trigger nudge', 'error');
    }
  };

  if (loading || !event) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-600">Loading event...</div>
      </div>
    );
  }

  const startTime = new Date(event.startTime);
  const endTime = new Date(event.endTime);
  const isCancelled = event.status === 'CANCELLED';

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-primary-600 hover:text-primary-700 flex items-center"
      >
        ← Back
      </button>

      {/* Event Header */}
      <div className="card mb-6">
        {isCancelled && (
          <div className="bg-red-100 border-l-4 border-red-500 p-4 mb-4">
            <p className="text-red-800 font-semibold">
              ⚠️ This event has been cancelled
            </p>
          </div>
        )}

        <h1 className="text-3xl font-bold text-gray-900 mb-4">{event.title}</h1>

        {event.description && (
          <p className="text-gray-700 mb-4">{event.description}</p>
        )}

        <div className="space-y-2 mb-6">
          <div className="flex items-center text-gray-700">
            <span className="mr-2">📍</span>
            <span className="font-medium">Location:</span>
            <span className="ml-2">{event.location}</span>
          </div>

          <div className="flex items-center text-gray-700">
            <span className="mr-2">🗓️</span>
            <span className="font-medium">Date:</span>
            <span className="ml-2">{startTime.toLocaleDateString()}</span>
          </div>

          <div className="flex items-center text-gray-700">
            <span className="mr-2">⏰</span>
            <span className="font-medium">Time:</span>
            <span className="ml-2">
              {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
              {endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        {!isCancelled && (
          <div className="mb-6">
            <CapacityBar goingCount={event.goingCount} capacity={event.capacity} />
          </div>
        )}

        {/* Student Actions */}
        {currentUser?.role === 'STUDENT' && !isCancelled && (
          <RSVPButton
            event={event}
            userRSVP={userRSVP}
            onRSVP={handleRSVP}
            onCancel={handleCancelRSVP}
          />
        )}

        {/* Admin Actions */}
        {currentUser?.role === 'ADMIN' && (
          <div className="space-y-3 border-t pt-4 mt-4">
            <h3 className="font-semibold text-gray-900">Admin Actions</h3>
            <div className="flex flex-wrap gap-2">
              {!isCancelled && (
                <>
                  <button
                    onClick={handleSendReminder}
                    className="btn btn-primary btn-sm"
                  >
                    📧 Send Reminder Now
                  </button>
                  <button
                    onClick={handleTriggerNudge}
                    className="btn btn-secondary btn-sm"
                  >
                    🔔 Trigger Confirmation Nudge (Demo)
                  </button>
                  <button
                    onClick={handleCancelEvent}
                    className="btn btn-danger btn-sm"
                  >
                    ❌ Cancel Event
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Attendee Roster (Admin only) */}
      {currentUser?.role === 'ADMIN' && (
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Attendees</h2>
          <AttendeeRoster attendees={attendees} />
        </div>
      )}
    </div>
  );
}

export default EventDetailScreen;
