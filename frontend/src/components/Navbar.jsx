import { Link, useLocation } from 'react-router-dom';

function Navbar({ currentUser, users, onUserSwitch }) {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'bg-primary-700' : 'hover:bg-primary-700';
  };

  return (
    <nav className="bg-primary-600 text-white shadow-lg">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <Link to="/" className="text-xl font-bold">
            UniConnect
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-1">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/')}`}
            >
              Events
            </Link>

            {currentUser?.role === 'STUDENT' && (
              <Link
                to="/my-rsvps"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/my-rsvps')}`}
              >
                My RSVPs
              </Link>
            )}

            {currentUser?.role === 'ADMIN' && (
              <>
                <Link
                  to="/admin"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/admin')}`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin/create-event"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/admin/create-event')}`}
                >
                  Create Event
                </Link>
              </>
            )}
          </div>

          {/* User Switcher */}
          <div className="flex items-center space-x-3">
            <span className="text-sm text-primary-100">Acting as:</span>
            <select
              value={currentUser?.userId || ''}
              onChange={(e) => {
                const user = users.find((u) => u.userId === e.target.value);
                if (user) onUserSwitch(user);
              }}
              className="bg-primary-700 text-white px-3 py-1.5 rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-white"
            >
              {users.map((user) => (
                <option key={user.userId} value={user.userId}>
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
