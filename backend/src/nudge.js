import { getEvent } from "./db.js";
import { fanOutSNS, buildConfirmationNudgeMessage } from "./notify.js";

// Scheduled confirmation nudge job (48 hours before event)
export async function sendConfirmationNudge(eventId) {
  const event = await getEvent(eventId);

  if (!event) {
    console.error(`Confirmation nudge failed: Event ${eventId} not found`);
    return;
  }

  if (event.status === "CANCELLED") {
    console.log(`Skipping nudge for cancelled event: ${event.title}`);
    return;
  }

  console.log(`⏰ Confirmation nudge fired for: ${event.title}`);

  // Send to GOING attendees who haven't confirmed
  const message = buildConfirmationNudgeMessage(
    event.title,
    event.startTime,
    eventId
  );
  await fanOutSNS(eventId, "GOING_UNCONFIRMED", message);
}
