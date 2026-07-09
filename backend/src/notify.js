import { getEventRSVPs, updateItem } from "./db.js";
import { mockSNS } from "./mockSNS.js";

// Fan-out SNS notifications to event RSVPs with fault isolation
export async function fanOutSNS(eventId, filter, message) {
  console.log(`\n📤 Starting SNS fan-out for event ${eventId} (filter: ${filter})`);

  // Get RSVPs based on filter
  let rsvps = await getEventRSVPs(eventId);

  // Apply filter
  if (filter === "GOING") {
    rsvps = rsvps.filter((r) => r.status === "GOING");
  } else if (filter === "GOING_UNCONFIRMED") {
    rsvps = rsvps.filter((r) => r.status === "GOING" && r.confirmed !== true);
  } else if (filter === "WAITLIST") {
    rsvps = rsvps.filter((r) => r.status === "WAITLIST");
  } else if (filter === "ALL") {
    // Send to all RSVPs
  }

  console.log(`   Found ${rsvps.length} recipients`);

  const results = {
    success: 0,
    failed: 0,
    recipients: [],
  };

  // Process each recipient with per-recipient try/catch for fault isolation
  for (const rsvp of rsvps) {
    try {
      await mockSNS.publish({
        Message: message,
        MessageAttributes: { email: rsvp.contact },
      });

      results.success++;
      results.recipients.push({ userId: rsvp.userId, success: true });
    } catch (error) {
      console.error(`   Failed to send to ${rsvp.userId}: ${error.message}`);

      // Mark contact as invalid in RSVP record
      await markContactInvalid(eventId, rsvp.userId);

      results.failed++;
      results.recipients.push({ userId: rsvp.userId, success: false });
    }
  }

  console.log(`✓ Fan-out complete: ${results.success} sent, ${results.failed} failed\n`);
  return results;
}

// Mark contact status as INVALID on SNS failure
async function markContactInvalid(eventId, userId) {
  try {
    await updateItem({
      Key: { PK: `EVENT#${eventId}`, SK: `RSVP#${userId}` },
      UpdateExpression: "SET contactStatus = :invalid",
      ExpressionAttributeValues: {
        ":invalid": "INVALID",
      },
    });
  } catch (error) {
    console.error(`Failed to mark contact invalid for ${userId}:`, error);
  }
}

// Helper: Build notification messages
export function buildCancellationMessage(eventTitle, startTime) {
  return `EVENT CANCELLED: ${eventTitle}

Unfortunately, this event scheduled for ${new Date(startTime).toLocaleString()} has been cancelled.

We apologize for any inconvenience.

- UniConnect Team`;
}

export function buildReminderMessage(eventTitle, location, startTime) {
  return `REMINDER: ${eventTitle}

This is a reminder that you're registered for:

Event: ${eventTitle}
Location: ${location}
Time: ${new Date(startTime).toLocaleString()}

See you there!

- UniConnect Team`;
}

export function buildConfirmationNudgeMessage(eventTitle, startTime, eventId) {
  return `CONFIRM YOUR ATTENDANCE: ${eventTitle}

You're registered for ${eventTitle} on ${new Date(startTime).toLocaleString()}.

Please confirm you're still planning to attend, or cancel your RSVP so others can take your spot.

Event ID: ${eventId}

- UniConnect Team`;
}
