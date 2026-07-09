import cron from "node-cron";
import { sendConfirmationNudge } from "./nudge.js";
import { sendScheduledReminder } from "./remind.js";

// In-memory store for scheduled jobs
const scheduledJobs = new Map();

// Schedule event jobs (48h nudge, 24h reminder)
export async function scheduleEventJobs(eventId, confirmNudgeAt, finalReminderAt) {
  console.log(`📅 Scheduling jobs for event ${eventId}`);

  // For prototype: we'll just store the schedule info
  // In production, these would be EventBridge Scheduler rules
  scheduledJobs.set(eventId, {
    confirmNudgeAt,
    finalReminderAt,
  });

  console.log(`   Nudge at: ${confirmNudgeAt}`);
  console.log(`   Reminder at: ${finalReminderAt}`);
}

// Unschedule event jobs (on cancellation)
export async function unscheduleEventJobs(eventId) {
  if (scheduledJobs.has(eventId)) {
    scheduledJobs.delete(eventId);
    console.log(`✓ Unscheduled jobs for event ${eventId}`);
  }
}

// Manual trigger for confirmation nudge (for demo purposes)
export async function triggerNudgeManually(eventId) {
  console.log(`\n🔔 Manual nudge trigger for event ${eventId}`);
  await sendConfirmationNudge(eventId);
}

// Manual trigger for reminder (for demo purposes)
export async function triggerReminderManually(eventId) {
  console.log(`\n🔔 Manual reminder trigger for event ${eventId}`);
  await sendScheduledReminder(eventId);
}

// Check for jobs that need to run (in real implementation, EventBridge would do this)
function checkScheduledJobs() {
  const now = new Date();

  for (const [eventId, schedule] of scheduledJobs.entries()) {
    const nudgeTime = new Date(schedule.confirmNudgeAt);
    const reminderTime = new Date(schedule.finalReminderAt);

    // Check if nudge should fire (within 1 minute window)
    if (Math.abs(now - nudgeTime) < 60000 && !schedule.nudgeSent) {
      console.log(`\n⏰ Auto-firing confirmation nudge for event ${eventId}`);
      sendConfirmationNudge(eventId).catch(console.error);
      schedule.nudgeSent = true;
    }

    // Check if reminder should fire (within 1 minute window)
    if (Math.abs(now - reminderTime) < 60000 && !schedule.reminderSent) {
      console.log(`\n⏰ Auto-firing reminder for event ${eventId}`);
      sendScheduledReminder(eventId).catch(console.error);
      schedule.reminderSent = true;
    }
  }
}

// Start background job checker (runs every minute)
export function startJobScheduler() {
  console.log("🚀 Starting job scheduler (checks every minute)");

  // Check every minute for jobs to run
  cron.schedule("* * * * *", () => {
    checkScheduledJobs();
  });
}

// Get scheduled jobs (for admin view)
export function getScheduledJobs() {
  return Array.from(scheduledJobs.entries()).map(([eventId, schedule]) => ({
    eventId,
    confirmNudgeAt: schedule.confirmNudgeAt,
    finalReminderAt: schedule.finalReminderAt,
    nudgeSent: schedule.nudgeSent || false,
    reminderSent: schedule.reminderSent || false,
  }));
}
