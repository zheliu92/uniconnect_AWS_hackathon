import { getRSVP, updateItem, deleteItem, decrementGoingCount, getWaitlistedRSVPs, promoteRSVP, getEvent } from "./db.js";
import { validateConfirmAction } from "./validation.js";

// Confirm or cancel attendance
export async function confirmAttendance(userId, eventId, action) {
  validateConfirmAction(action);

  const rsvp = await getRSVP(eventId, userId);

  if (!rsvp) {
    const error = new Error("RSVP not found");
    error.status = 404;
    throw error;
  }

  if (rsvp.status !== "GOING") {
    const error = new Error("Can only confirm/cancel for GOING RSVPs");
    error.status = 400;
    throw error;
  }

  if (action === "CONFIRM") {
    // Set confirmed flag to true
    await updateItem({
      Key: { PK: `EVENT#${eventId}`, SK: `RSVP#${userId}` },
      UpdateExpression: "SET confirmed = :true",
      ExpressionAttributeValues: {
        ":true": true,
      },
    });

    console.log(`✓ Confirmed attendance: ${rsvp.userName}`);

    return { message: "Attendance confirmed" };
  } else if (action === "CANCEL") {
    // Delete RSVP and promote from waitlist (same logic as cancelRSVP)
    await deleteItem(`EVENT#${eventId}`, `RSVP#${userId}`);
    await decrementGoingCount(eventId);
    await promoteFromWaitlist(eventId);

    console.log(`✓ Cancelled attendance: ${rsvp.userName}`);

    return { message: "Attendance cancelled, spot freed" };
  }
}

// Promote earliest waitlisted attendee to GOING
async function promoteFromWaitlist(eventId) {
  const waitlisted = await getWaitlistedRSVPs(eventId);

  if (waitlisted.length === 0) {
    return null;
  }

  const earliest = waitlisted[0];

  const promoted = await promoteRSVP(eventId, earliest.userId);

  if (promoted) {
    await updateItem({
      Key: { PK: `EVENT#${eventId}`, SK: "META" },
      UpdateExpression: "SET goingCount = goingCount + :inc",
      ExpressionAttributeValues: { ":inc": 1 },
    });

    console.log(`✓ Promoted from waitlist: ${earliest.userName}`);
    return earliest;
  }

  return null;
}
