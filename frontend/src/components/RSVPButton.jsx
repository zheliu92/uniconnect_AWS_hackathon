import { useState } from 'react';

function RSVPButton({ event, userRSVP, onRSVP, onCancel }) {
  const [loading, setLoading] = useState(false);

  const handleRSVP = async () => {
    setLoading(true);
    try {
      await onRSVP();
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setLoading(true);
    try {
      await onCancel();
    } finally {
      setLoading(false);
    }
  };

  // Event is cancelled
  if (event.status === 'CANCELLED') {
    return (
      <button disabled className="btn btn-secondary w-full opacity-50 cursor-not-allowed">
        Event Cancelled
      </button>
    );
  }

  // User has RSVP
  if (userRSVP) {
    return (
      <div className="space-y-2">
        <div className="text-center">
          {userRSVP.status === 'GOING' ? (
            <span className="badge badge-success text-base px-4 py-2">You're Going!</span>
          ) : (
            <span className="badge badge-warning text-base px-4 py-2">On Waitlist</span>
          )}
        </div>
        <button
          onClick={handleCancel}
          disabled={loading}
          className="btn btn-danger btn-sm w-full"
        >
          {loading ? 'Cancelling...' : 'Cancel RSVP'}
        </button>
      </div>
    );
  }

  // User hasn't RSVP'd
  const isFull = event.goingCount >= event.capacity;

  return (
    <button
      onClick={handleRSVP}
      disabled={loading}
      className={`btn w-full ${isFull ? 'btn-secondary' : 'btn-primary'}`}
    >
      {loading ? 'Processing...' : isFull ? 'Join Waitlist' : 'RSVP Now'}
    </button>
  );
}

export default RSVPButton;
