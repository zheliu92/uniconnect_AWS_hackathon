function AttendeeRoster({ attendees }) {
  const goingAttendees = attendees.filter((a) => a.status === 'GOING');
  const waitlistAttendees = attendees.filter((a) => a.status === 'WAITLIST');

  return (
    <div className="space-y-6">
      {/* Going Attendees */}
      <div>
        <h3 className="text-lg font-semibold mb-3">
          Going ({goingAttendees.length})
        </h3>
        {goingAttendees.length === 0 ? (
          <p className="text-gray-500 text-sm">No attendees yet</p>
        ) : (
          <div className="space-y-2">
            {goingAttendees.map((attendee) => (
              <div
                key={attendee.userId}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-semibold">
                    {attendee.userName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{attendee.userName}</p>
                    <p className="text-sm text-gray-500">{attendee.contact}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {attendee.confirmed ? (
                    <span className="badge badge-success">Confirmed</span>
                  ) : (
                    <span className="badge badge-warning">Not Confirmed</span>
                  )}
                  {attendee.contactStatus === 'INVALID' && (
                    <span className="badge badge-danger">Invalid Contact</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Waitlist */}
      {waitlistAttendees.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">
            Waitlist ({waitlistAttendees.length})
          </h3>
          <div className="space-y-2">
            {waitlistAttendees
              .sort((a, b) => a.rsvpAt.localeCompare(b.rsvpAt))
              .map((attendee, index) => (
                <div
                  key={attendee.userId}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-400 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{attendee.userName}</p>
                      <p className="text-sm text-gray-500">{attendee.contact}</p>
                    </div>
                  </div>
                  {attendee.contactStatus === 'INVALID' && (
                    <span className="badge badge-danger">Invalid Contact</span>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AttendeeRoster;
