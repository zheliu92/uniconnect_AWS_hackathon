import { getEvent } from "./db.js";
import { requireAdmin } from "./userLookup.js";
import { fanOutSNS, buildReminderMessage } from "./notify.js";

// Manual reminder trigger (Admin only)
export async function sendManualReminder(userId, eventId) {
  // Verify admin
  await requireAdmin(userId);

  const event = await getEvent(eventId);

  if (!event) {
    const error = new Error("Event not found");
    error.status = 404;
    throw error;
  }

  if (event.status === "CANCELLED") {
    const error = new Error("Cannot send reminder for cancelled event");
    error.status = 422;
    throw error;
  }

  console.log(`📢 Manual reminder triggered for: ${event.title}`);

  // Send reminder to all GOING attendees
  const message = buildReminderMessage(event.title, event.location, event.startTime);
  const results = await fanOutSNS(eventId, "GOING", message);

  return {
    message: "Reminder sent",
    recipientCount: results.success + results.failed,
    success: results.success,
    failed: results.failed,
  };
}

// Scheduled reminder job (triggered by job scheduler)
export async function sendScheduledReminder(eventId) {
  const event = await getEvent(eventId);

  if (!event) {
    console.error(`Scheduled reminder failed: Event ${eventId} not found`);
    return;
  }

  if (event.status === "CANCELLED") {
    console.log(`Skipping reminder for cancelled event: ${event.title}`);
    return;
  }

  console.log(`⏰ Scheduled reminder fired for: ${event.title}`);

  const message = buildReminderMessage(event.title, event.location, event.startTime);
  await fanOutSNS(eventId, "GOING", message);
}
