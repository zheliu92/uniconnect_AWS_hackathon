import { useState } from 'react';

function ConfirmAttendanceBanner({ event, rsvp, onConfirm }) {
  const [loading, setLoading] = useState(false);

  // Only show for GOING RSVPs that haven't confirmed
  if (!rsvp || rsvp.status !== 'GOING' || rsvp.confirmed) {
    return null;
  }

  // Check if event is within 48 hours
  const now = new Date();
  const startTime = new Date(event.startTime);
  const hoursUntilEvent = (startTime - now) / (1000 * 60 * 60);

  // Only show if within 48 hours
  if (hoursUntilEvent > 48) {
    return null;
  }

  const handleAction = async (action) => {
    setLoading(true);
    try {
      await onConfirm(action);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <span className="text-2xl">⏰</span>
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-yellow-800">
            Still planning to attend?
          </h3>
          <p className="mt-1 text-sm text-yellow-700">
            Please confirm your attendance for <strong>{event.title}</strong> so others can take your spot if you can't make it.
          </p>
          <div className="mt-3 flex space-x-3">
            <button
              onClick={() => handleAction('CONFIRM')}
              disabled={loading}
              className="btn btn-primary btn-sm"
            >
              {loading ? 'Processing...' : "Yes, I'm Going"}
            </button>
            <button
              onClick={() => handleAction('CANCEL')}
              disabled={loading}
              className="btn btn-secondary btn-sm"
            >
              {loading ? 'Processing...' : 'Cancel My RSVP'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmAttendanceBanner;
