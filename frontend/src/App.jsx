import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { api } from './api';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import DiscoveryScreen from './screens/DiscoveryScreen';
import EventDetailScreen from './screens/EventDetailScreen';
import MyRSVPsScreen from './screens/MyRSVPsScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import CreateEventScreen from './screens/CreateEventScreen';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch users on mount
  useEffect(() => {
    async function fetchUsers() {
      try {
        const fetchedUsers = await api.getUsers();
        setUsers(fetchedUsers);
        // Default to first user
        if (fetchedUsers.length > 0) {
          const defaultUser = fetchedUsers[0];
          setCurrentUser(defaultUser);
          api.setCurrentUser(defaultUser.userId);
        }
      } catch (error) {
        showToast('Failed to load users', 'error');
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  // Handle user switch
  const handleUserSwitch = (user) => {
    setCurrentUser(user);
    api.setCurrentUser(user.userId);
  };

  // Toast helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar
          currentUser={currentUser}
          users={users}
          onUserSwitch={handleUserSwitch}
        />
        <main className="container mx-auto px-4 py-6 max-w-7xl">
          <Routes>
            <Route path="/" element={<DiscoveryScreen currentUser={currentUser} showToast={showToast} />} />
            <Route path="/events/:id" element={<EventDetailScreen currentUser={currentUser} showToast={showToast} />} />
            <Route path="/my-rsvps" element={<MyRSVPsScreen currentUser={currentUser} showToast={showToast} />} />
            <Route path="/admin" element={<AdminDashboardScreen currentUser={currentUser} showToast={showToast} />} />
            <Route path="/admin/create-event" element={<CreateEventScreen currentUser={currentUser} showToast={showToast} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </Router>
  );
}

export default App;
