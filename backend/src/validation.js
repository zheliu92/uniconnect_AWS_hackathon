// Validate event creation payload
export function validateEventPayload(payload) {
  const errors = [];
  const fields = {};

  // Required fields
  if (!payload.title || payload.title.trim() === "") {
    errors.push("Title is required");
    fields.title = "Title is required";
  }

  if (!payload.location || payload.location.trim() === "") {
    errors.push("Location is required");
    fields.location = "Location is required";
  }

  if (!payload.startTime || payload.startTime.trim() === "") {
    errors.push("Start time is required");
    fields.startTime = "Start time is required";
  }

  if (!payload.endTime || payload.endTime.trim() === "") {
    errors.push("End time is required");
    fields.endTime = "End time is required";
  }

  if (payload.capacity === undefined || payload.capacity === null || payload.capacity === "") {
    errors.push("Capacity is required");
    fields.capacity = "Capacity is required";
  }

  // Capacity validation
  if (payload.capacity !== undefined && payload.capacity < 1) {
    errors.push("Capacity must be at least 1");
    fields.capacity = "Capacity must be at least 1";
  }

  // Time range validation
  if (payload.startTime && payload.endTime) {
    const start = new Date(payload.startTime);
    const end = new Date(payload.endTime);

    if (isNaN(start.getTime())) {
      errors.push("Invalid start time format");
      fields.startTime = "Invalid date format";
    }

    if (isNaN(end.getTime())) {
      errors.push("Invalid end time format");
      fields.endTime = "Invalid date format";
    }

    if (start.getTime() >= end.getTime()) {
      errors.push("End time must be after start time");
      fields.endTime = "End time must be after start time";
    }
  }

  if (errors.length > 0) {
    const error = new Error(errors.join("; "));
    error.status = 400;
    error.fields = fields;
    throw error;
  }
}

// Validate confirmation action
export function validateConfirmAction(action) {
  if (!action || (action !== "CONFIRM" && action !== "CANCEL")) {
    const error = new Error("Action must be either CONFIRM or CANCEL");
    error.status = 400;
    throw error;
  }
}
