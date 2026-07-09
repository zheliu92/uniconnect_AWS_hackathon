import { v4 as uuidv4 } from "uuid";
import { putItem, getEvent, getActiveEvents } from "./db.js";
import { requireAdmin } from "./userLookup.js";
import { validateEventPayload } from "./validation.js";
import { scheduleEventJobs } from "./jobScheduler.js";

// Create new event (Admin only)
export async function createEvent(userId, payload) {
  // Verify admin
  const user = await requireAdmin(userId);

  // Validate payload
  validateEventPayload(payload);

  // Generate event ID
  const eventId = uuidv4();

  // Calculate schedule times
  const startTime = new Date(payload.startTime);
  const confirmNudgeAt = new Date(startTime.getTime() - 48 * 60 * 60 * 1000);
  const finalReminderAt = new Date(startTime.getTime() - 24 * 60 * 60 * 1000);
  const waitlistClosesAt = new Date(startTime.getTime() - 24 * 60 * 60 * 1000);

  // Create event record
  const event = {
    PK: `EVENT#${eventId}`,
    SK: "META",
    eventId,
    title: payload.title.trim(),
    description: payload.description?.trim() || "",
    location: payload.location.trim(),
    startTime: payload.startTime,
    endTime: payload.endTime,
    capacity: parseInt(payload.capacity),
    goingCount: 0,
    waitlistCount: 0,
    status: "ACTIVE",
    createdBy: userId,
    confirmNudgeAt: confirmNudgeAt.toISOString(),
    finalReminderAt: finalReminderAt.toISOString(),
    waitlistClosesAt: waitlistClosesAt.toISOString(),
    GSI1PK: "EVENTLIST",
    GSI1SK: payload.startTime,
  };

  await putItem(event);

  // Schedule jobs for reminders (48h nudge, 24h reminder)
  await scheduleEventJobs(eventId, event.confirmNudgeAt, event.finalReminderAt);

  console.log(`✓ Created event: ${event.title} (${eventId})`);

  return event;
}

// Get all active events (sorted by start time)
export async function listEvents() {
  const events = await getActiveEvents();

  // Add derived spotsLeft field
  return events.map((event) => ({
    ...event,
    spotsLeft: event.capacity - event.goingCount,
  }));
}

// Get single event by ID
export async function getEventById(eventId) {
  const event = await getEvent(eventId);

  if (!event) {
    const error = new Error("Event not found");
    error.status = 404;
    throw error;
  }

  // Add derived spotsLeft field
  return {
    ...event,
    spotsLeft: event.capacity - event.goingCount,
  };
}
