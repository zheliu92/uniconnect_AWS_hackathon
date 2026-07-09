import { getEvent, updateItem, getEventRSVPs } from "./db.js";
import { requireAdmin } from "./userLookup.js";
import { fanOutSNS, buildCancellationMessage } from "./notify.js";
import { unscheduleEventJobs } from "./jobScheduler.js";

// Cancel event (Admin only)
export async function cancelEvent(userId, eventId) {
  // Verify admin
  await requireAdmin(userId);

  const event = await getEvent(eventId);

  if (!event) {
    const error = new Error("Event not found");
    error.status = 404;
    throw error;
  }

  if (event.status === "CANCELLED") {
    const error = new Error("Event is already cancelled");
    error.status = 409;
    throw error;
  }

  // Update event status to CANCELLED
  await updateItem({
    Key: { PK: `EVENT#${eventId}`, SK: "META" },
    UpdateExpression: "SET #status = :cancelled",
    ExpressionAttributeNames: {
      "#status": "status",
    },
    ExpressionAttributeValues: {
      ":cancelled": "CANCELLED",
    },
  });

  console.log(`✓ Cancelled event: ${event.title}`);

  // Unschedule reminder jobs
  await unscheduleEventJobs(eventId);

  // Send cancellation notifications to all RSVP holders
  const message = buildCancellationMessage(event.title, event.startTime);
  await fanOutSNS(eventId, "ALL", message);

  return { message: "Event cancelled and attendees notified" };
}
