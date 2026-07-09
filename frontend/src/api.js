// API client with automatic x-user-id header injection

const API_BASE = '/api';

class APIClient {
  constructor() {
    this.currentUserId = null;
  }

  setCurrentUser(userId) {
    this.currentUserId = userId;
  }

  async request(method, path, body = null) {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (this.currentUserId) {
      headers['x-user-id'] = this.currentUserId;
    }

    const options = {
      method,
      headers,
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE}${path}`, options);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new APIError(error.error || 'Request failed', response.status, error.fields);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return null;
    }

    return await response.json();
  }

  // User endpoints
  async getUsers() {
    return await this.request('GET', '/users');
  }

  // Event endpoints
  async getEvents() {
    return await this.request('GET', '/events');
  }

  async getEvent(eventId) {
    return await this.request('GET', `/events/${eventId}`);
  }

  async createEvent(payload) {
    return await this.request('POST', '/events', payload);
  }

  async cancelEvent(eventId) {
    return await this.request('POST', `/events/${eventId}/cancel`);
  }

  async sendReminder(eventId) {
    return await this.request('POST', `/events/${eventId}/remind`);
  }

  async getAttendees(eventId) {
    return await this.request('GET', `/events/${eventId}/attendees`);
  }

  // RSVP endpoints
  async createRSVP(eventId) {
    return await this.request('POST', `/events/${eventId}/rsvp`);
  }

  async cancelRSVP(eventId) {
    return await this.request('DELETE', `/events/${eventId}/rsvp`);
  }

  async confirmAttendance(eventId, action) {
    return await this.request('POST', `/events/${eventId}/confirm`, { action });
  }

  async getMyRSVPs() {
    return await this.request('GET', '/my-rsvps');
  }

  // Internal/manual trigger endpoints
  async triggerNudge(eventId) {
    return await this.request('POST', '/__internal/nudge', { eventId });
  }

  async triggerReminder(eventId) {
    return await this.request('POST', '/__internal/reminder', { eventId });
  }
}

class APIError extends Error {
  constructor(message, status, fields = null) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.fields = fields;
  }
}

export const api = new APIClient();
export { APIError };
