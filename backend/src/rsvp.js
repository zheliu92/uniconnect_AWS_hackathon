import {
  getEvent,
  getRSVP,
  putItem,
  deleteItem,
  incrementGoingCountIfUnderCapacity,
  decrementGoingCount,
  getWaitlistedRSVPs,
  promoteRSVP,
  updateItem,
} from "./db.js";
import { lookupUser } from "./userLookup.js";

// Create RSVP (with capacity check and waitlist logic)
export async function createRSVP(userId, eventId) {
  // Get user and event
  const user = await lookupUser(userId);
  const event = await getEvent(eventId);

  if (!event) {
    const error = new Error("Event not found");
    error.status = 404;
    throw error;
  }

  // Check if event is cancelled
  if (event.status === "CANCELLED") {
    const error = new Error("Cannot RSVP to a cancelled event");
    error.status = 422;
    throw error;
  }

  // Check for existing RSVP
  const existingRSVP = await getRSVP(eventId, userId);
  if (existingRSVP) {
    const error = new Error("Already RSVPed to this event");
    error.status = 409;
    throw error;
  }

  // Check if within 24 hours of start time (waitlist closed)
  const now = new Date();
  const startTime = new Date(event.startTime);
  const hoursUntilStart = (startTime - now) / (1000 * 60 * 60);

  // Attempt to increment goingCount if under capacity
  const assignedGoing = await incrementGoingCountIfUnderCapacity(
    eventId,
    event.capacity
  );

  let status;
  if (assignedGoing) {
    status = "GOING";
  } else {
    // At capacity - check if waitlist is open
    if (hoursUntilStart <= 24) {
      const error = new Error("Waitlist is closed (event starts within 24 hours)");
      error.status = 422;
      throw error;
    }
    status = "WAITLIST";
  }

  // Create RSVP record
  const rsvp = {
    PK: `EVENT#${eventId}`,
    SK: `RSVP#${userId}`,
    eventId,
    userId,
    userName: user.name,
    contact: user.contact,
    status,
    confirmed: false,
    contactStatus: "VALID",
    rsvpAt: new Date().toISOString(),
  };

  await putItem(rsvp);

  console.log(`✓ Created RSVP: ${user.name} → ${event.title} (${status})`);

  return { status, rsvp };
}

// Cancel RSVP (with promotion logic)
export async function cancelRSVP(userId, eventId) {
  const rsvp = await getRSVP(eventId, userId);

  if (!rsvp) {
    const error = new Error("RSVP not found");
    error.status = 404;
    throw error;
  }

  const wasGoing = rsvp.status === "GOING";

  // Delete the RSVP
  await deleteItem(`EVENT#${eventId}`, `RSVP#${userId}`);

  console.log(`✓ Deleted RSVP: ${rsvp.userName} (was ${rsvp.status})`);

  // If was GOING, decrement count and promote from waitlist
  if (wasGoing) {
    await decrementGoingCount(eventId);
    await promoteFromWaitlist(eventId);
  }

  return { message: "RSVP cancelled successfully" };
}

// Promote earliest waitlisted attendee to GOING
async function promoteFromWaitlist(eventId) {
  const waitlisted = await getWaitlistedRSVPs(eventId);

  if (waitlisted.length === 0) {
    console.log("  No waitlisted attendees to promote");
    return null;
  }

  const earliest = waitlisted[0];

  // Attempt promotion (conditional to prevent double-promotion)
  const promoted = await promoteRSVP(eventId, earliest.userId);

  if (promoted) {
    // Increment goingCount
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
