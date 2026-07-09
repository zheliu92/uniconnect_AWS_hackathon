import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import EventCard from '../components/EventCard';

function AdminDashboardScreen({ currentUser, showToast }) {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Redirect if not admin
  useEffect(() => {
    if (currentUser?.role !== 'ADMIN') {
      navigate('/');
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await api.getEvents();
      setEvents(data);
    } catch (error) {
      showToast('Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (currentUser?.role !== 'ADMIN') {
    return null;
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  const activeEvents = events.filter((e) => e.status === 'ACTIVE');
  const cancelledEvents = events.filter((e) => e.status === 'CANCELLED');

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage events and view attendance</p>
        </div>
        <Link to="/admin/create-event" className="btn btn-primary">
          + Create Event
        </Link>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-primary-50 border-2 border-primary-200">
          <h3 className="text-sm font-medium text-primary-800 mb-1">Active Events</h3>
          <p className="text-3xl font-bold text-primary-900">{activeEvents.length}</p>
        </div>
        <div className="card bg-green-50 border-2 border-green-200">
          <h3 className="text-sm font-medium text-green-800 mb-1">Total Attendees</h3>
          <p className="text-3xl font-bold text-green-900">
            {activeEvents.reduce((sum, e) => sum + e.goingCount, 0)}
          </p>
        </div>
        <div className="card bg-gray-50 border-2 border-gray-200">
          <h3 className="text-sm font-medium text-gray-800 mb-1">Cancelled Events</h3>
          <p className="text-3xl font-bold text-gray-900">{cancelledEvents.length}</p>
        </div>
      </div>

      {/* Active Events */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Active Events</h2>
        {activeEvents.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600 mb-4">No active events</p>
            <Link to="/admin/create-event" className="btn btn-primary">
              Create Your First Event
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeEvents.map((event) => (
              <div key={event.eventId}>
                <EventCard event={event} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancelled Events */}
      {cancelledEvents.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Cancelled Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cancelledEvents.map((event) => (
              <div key={event.eventId}>
                <EventCard event={event} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardScreen;
