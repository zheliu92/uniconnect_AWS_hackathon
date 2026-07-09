import express from "express";
import cors from "cors";
import { createEvent, listEvents, getEventById } from "./events.js";
import { createRSVP, cancelRSVP } from "./rsvp.js";
import { confirmAttendance } from "./confirm.js";
import { cancelEvent } from "./cancel.js";
import { sendManualReminder } from "./remind.js";
import { triggerNudgeManually, triggerReminderManually, startJobScheduler } from "./jobScheduler.js";
import { getAllUsers, getUserRSVPs, getEventRSVPs } from "./db.js";

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  const userId = req.headers["x-user-id"];
  console.log(`${req.method} ${req.path} [user: ${userId || "none"}]`);
  next();
});

// ============================================================================
// USER ROUTES
// ============================================================================

// Get all users (for user switcher)
app.get("/users", async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ============================================================================
// EVENT ROUTES
// ============================================================================

// Create event (Admin only)
app.post("/events", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ error: "User ID required in x-user-id header" });
    }

    const event = await createEvent(userId, req.body);
    res.status(201).json(event);
  } catch (error) {
    console.error("Error creating event:", error);
    const status = error.status || 500;
    const response = { error: error.message };
    if (error.fields) {
      response.fields = error.fields;
    }
    res.status(status).json(response);
  }
});

// Get all active events
app.get("/events", async (req, res) => {
  try {
    const events = await listEvents();
    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single event by ID
app.get("/events/:id", async (req, res) => {
  try {
    const event = await getEventById(req.params.id);
    res.json(event);
  } catch (error) {
    console.error("Error fetching event:", error);
    const status = error.status || 500;
    res.status(status).json({ error: error.message });
  }
});

// Cancel event (Admin only)
app.post("/events/:id/cancel", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ error: "User ID required in x-user-id header" });
    }

    const result = await cancelEvent(userId, req.params.id);
    res.json(result);
  } catch (error) {
    console.error("Error cancelling event:", error);
    const status = error.status || 500;
    res.status(status).json({ error: error.message });
  }
});

// Send manual reminder (Admin only)
app.post("/events/:id/remind", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ error: "User ID required in x-user-id header" });
    }

    const result = await sendManualReminder(userId, req.params.id);
    res.json(result);
  } catch (error) {
    console.error("Error sending reminder:", error);
    const status = error.status || 500;
    res.status(status).json({ error: error.message });
  }
});

// ============================================================================
// RSVP ROUTES
// ============================================================================

// Create RSVP
app.post("/events/:id/rsvp", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ error: "User ID required in x-user-id header" });
    }

    const result = await createRSVP(userId, req.params.id);
    res.status(201).json(result);
  } catch (error) {
    console.error("Error creating RSVP:", error);
    const status = error.status || 500;
    res.status(status).json({ error: error.message });
  }
});

// Cancel RSVP
app.delete("/events/:id/rsvp", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ error: "User ID required in x-user-id header" });
    }

    const result = await cancelRSVP(userId, req.params.id);
    res.json(result);
  } catch (error) {
    console.error("Error cancelling RSVP:", error);
    const status = error.status || 500;
    res.status(status).json({ error: error.message });
  }
});

// Confirm attendance
app.post("/events/:id/confirm", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ error: "User ID required in x-user-id header" });
    }

    const { action } = req.body;
    const result = await confirmAttendance(userId, req.params.id, action);
    res.json(result);
  } catch (error) {
    console.error("Error confirming attendance:", error);
    const status = error.status || 500;
    res.status(status).json({ error: error.message });
  }
});

// Get user's RSVPs
app.get("/my-rsvps", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ error: "User ID required in x-user-id header" });
    }

    const rsvps = await getUserRSVPs(userId);
    res.json(rsvps);
  } catch (error) {
    console.error("Error fetching user RSVPs:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get event attendees (for admin roster view)
app.get("/events/:id/attendees", async (req, res) => {
  try {
    const attendees = await getEventRSVPs(req.params.id);
    res.json(attendees);
  } catch (error) {
    console.error("Error fetching attendees:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ============================================================================
// INTERNAL/ADMIN ROUTES (for manual job triggers)
// ============================================================================

// Manual trigger for confirmation nudge
app.post("/__internal/nudge", async (req, res) => {
  try {
    const { eventId } = req.body;
    if (!eventId) {
      return res.status(400).json({ error: "eventId required" });
    }

    await triggerNudgeManually(eventId);
    res.json({ message: "Confirmation nudge triggered" });
  } catch (error) {
    console.error("Error triggering nudge:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Manual trigger for reminder
app.post("/__internal/reminder", async (req, res) => {
  try {
    const { eventId } = req.body;
    if (!eventId) {
      return res.status(400).json({ error: "eventId required" });
    }

    await triggerReminderManually(eventId);
    res.json({ message: "Reminder triggered" });
  } catch (error) {
    console.error("Error triggering reminder:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(PORT, () => {
  console.log("\n🚀 UniConnect Backend Server");
  console.log(`   Listening on http://localhost:${PORT}`);
  console.log(`   DynamoDB Local: http://localhost:8000`);
  console.log("\n📋 Available Routes:");
  console.log("   GET    /users");
  console.log("   POST   /events");
  console.log("   GET    /events");
  console.log("   GET    /events/:id");
  console.log("   POST   /events/:id/cancel");
  console.log("   POST   /events/:id/remind");
  console.log("   POST   /events/:id/rsvp");
  console.log("   DELETE /events/:id/rsvp");
  console.log("   POST   /events/:id/confirm");
  console.log("   GET    /my-rsvps");
  console.log("   GET    /events/:id/attendees");
  console.log("   POST   /__internal/nudge");
  console.log("   POST   /__internal/reminder");
  console.log("\n✨ Ready to accept requests!\n");

  // Start job scheduler
  startJobScheduler();
});
