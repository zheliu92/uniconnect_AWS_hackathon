import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import EventForm from '../components/EventForm';

function CreateEventScreen({ currentUser, showToast }) {
  const navigate = useNavigate();

  // Redirect if not admin
  if (currentUser?.role !== 'ADMIN') {
    navigate('/');
    return null;
  }

  const handleSubmit = async (formData) => {
    try {
      // Convert datetime-local format to ISO 8601
      const payload = {
        ...formData,
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString(),
        capacity: parseInt(formData.capacity),
      };

      const event = await api.createEvent(payload);
      showToast('Event created successfully!', 'success');
      navigate(`/events/${event.eventId}`);
    } catch (error) {
      showToast(error.message || 'Failed to create event', 'error');
      throw error; // Re-throw to keep form in error state
    }
  };

  const handleCancel = () => {
    navigate('/admin');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin')}
          className="mb-4 text-primary-600 hover:text-primary-700 flex items-center"
        >
          ← Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Create New Event</h1>
        <p className="text-gray-600 mt-1">Fill in the details to create a new university event</p>
      </div>

      <div className="card">
        <EventForm onSubmit={handleSubmit} onCancel={handleCancel} />
      </div>
    </div>
  );
}

export default CreateEventScreen;
