# UniConnect - University Event Platform

UniConnect is a university event platform prototype that enables Club Admins to create, manage, and cancel events, while Students can discover, RSVP to, and confirm attendance for those events.

## 🏗️ Architecture

This prototype runs entirely locally and simulates AWS services:

- **Frontend**: React + Vite + Tailwind CSS (mobile-first)
- **Backend**: Express.js server (localhost:3001)
- **Database**: DynamoDB Local (localhost:8000)
- **Job Scheduling**: node-cron (simulates EventBridge Scheduler)
- **Notifications**: Mock SNS service (console logs)

## 📋 Prerequisites

Before running the prototype, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **Docker** (for DynamoDB Local)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Start DynamoDB Local

You have two options:

**Option A: Using Docker (Recommended)**
```bash
docker run -p 8000:8000 amazon/dynamodb-local
```

**Option B: Using npm package**
```bash
cd backend
npm install -g dynamodb-local
dynamodb-local
```

Keep this terminal running.

### 3. Seed the Database

In a new terminal:

```bash
cd backend
npm run seed
```

This will:
- Create the `UniConnect` table with GSI1
- Seed 1 admin user and 3 student users
- Seed 3 events with realistic future times

### 4. Start the Backend Server

In a new terminal:

```bash
cd backend
npm run dev
```

The server will start on `http://localhost:3001`

### 5. Start the Frontend

In a new terminal:

```bash
cd frontend
npm run dev
```

The app will open at `http://localhost:3000`

## 👥 Seeded Users

The prototype includes 4 pre-seeded users:

### Admin
- **Name**: Professor Sarah Chen
- **Role**: ADMIN
- **Email**: sarah.chen@university.edu

### Students
- **Name**: Marcus Johnson
- **Role**: STUDENT
- **Email**: marcus.j@university.edu

- **Name**: Priya Patel
- **Role**: STUDENT
- **Email**: priya.p@university.edu

- **Name**: Tyler Brooks
- **Role**: STUDENT
- **Email**: tyler.b@university.edu

## 📅 Seeded Events

Three events are created with realistic future times:

1. **React Workshop** - 3 days from now (capacity: 30)
2. **Career Fair 2026** - 7 days from now (capacity: 200)
3. **Music Club Jam Session** - 5 days from now (capacity: 50)

## 🎯 Key Features

### Student Features
- Browse upcoming events
- RSVP to events (GOING or WAITLIST)
- View personal RSVPs with calendar view
- Confirm or cancel attendance
- Get visual capacity indicators
- See waitlist position

### Admin Features
- Create new events with validation
- View admin dashboard with stats
- View attendee roster (with confirmation status)
- Cancel events (notifies all attendees)
- Send manual reminders
- Trigger confirmation nudges (for demo)

## 🔄 Testing Workflows

### Workflow 1: Student RSVP Flow
1. Switch to a student user (e.g., Marcus Johnson)
2. Browse events on the home page
3. Click on an event to view details
4. Click "RSVP Now" to register
5. View your RSVPs under "My RSVPs"
6. Use the calendar to see events by date

### Workflow 2: Capacity & Waitlist
1. As admin, create a small event (capacity: 2)
2. Switch to Student 1, RSVP (status: GOING)
3. Switch to Student 2, RSVP (status: GOING)
4. Switch to Student 3, RSVP (status: WAITLIST)
5. Switch back to Student 1, cancel RSVP
6. Student 3 is automatically promoted to GOING

### Workflow 3: Event Cancellation
1. Switch to admin user
2. Go to event detail page
3. Click "Cancel Event"
4. Check backend console - see SNS notifications sent
5. All RSVPs are notified (simulated)

### Workflow 4: Manual Reminders (Demo)
1. Switch to admin user
2. Go to event detail page
3. Click "Send Reminder Now"
4. Check backend console - see notifications
5. Click "Trigger Confirmation Nudge (Demo)"
6. See nudge notifications in console

### Workflow 5: Attendance Confirmation
1. As a student, RSVP to an event
2. Admin can manually trigger confirmation nudge
3. On "My RSVPs" screen, see confirmation banner
4. Click "Yes, I'm Going" to confirm
5. Status updates to "Confirmed"

## 📁 Project Structure

```
uniconnect/
├── backend/
│   ├── src/
│   │   ├── server.js          # Express server entry point
│   │   ├── db.js              # DynamoDB client & helpers
│   │   ├── seed.js            # Database seeding script
│   │   ├── events.js          # Event CRUD operations
│   │   ├── rsvp.js            # RSVP & waitlist logic
│   │   ├── confirm.js         # Attendance confirmation
│   │   ├── cancel.js          # Event cancellation
│   │   ├── remind.js          # Reminder notifications
│   │   ├── nudge.js           # Confirmation nudges
│   │   ├── notify.js          # SNS fan-out logic
│   │   ├── mockSNS.js         # Mock SNS service
│   │   ├── jobScheduler.js    # Cron-based scheduling
│   │   ├── userLookup.js      # User & role helpers
│   │   └── validation.js      # Input validation
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── main.jsx           # React entry point
│   │   ├── App.jsx            # Main app with routing
│   │   ├── api.js             # API client
│   │   ├── index.css          # Tailwind styles
│   │   ├── components/        # Reusable components
│   │   │   ├── Navbar.jsx
│   │   │   ├── EventCard.jsx
│   │   │   ├── CapacityBar.jsx
│   │   │   ├── RSVPButton.jsx
│   │   │   ├── EmbeddedCalendar.jsx
│   │   │   ├── ConfirmAttendanceBanner.jsx
│   │   │   └── ...
│   │   └── screens/           # Page components
│   │       ├── DiscoveryScreen.jsx
│   │       ├── EventDetailScreen.jsx
│   │       ├── MyRSVPsScreen.jsx
│   │       ├── AdminDashboardScreen.jsx
│   │       └── CreateEventScreen.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

## 🗄️ Database Schema

### Users Table
```
PK: USER#{userId}
SK: PROFILE
Fields: userId, name, role, contact, clubId (admin only)
```

### Events Table
```
PK: EVENT#{eventId}
SK: META
Fields: eventId, title, description, location, startTime, endTime,
        capacity, goingCount, status, createdBy, ...
GSI1PK: "EVENTLIST"
GSI1SK: startTime
```

### RSVPs Table
```
PK: EVENT#{eventId}
SK: RSVP#{userId}
Fields: eventId, userId, userName, contact, status (GOING|WAITLIST),
        confirmed, contactStatus, rsvpAt
```

## 🔧 API Endpoints

### Events
- `POST /events` - Create event (admin only)
- `GET /events` - List all active events
- `GET /events/:id` - Get single event
- `POST /events/:id/cancel` - Cancel event (admin only)
- `POST /events/:id/remind` - Send manual reminder (admin only)

### RSVPs
- `POST /events/:id/rsvp` - Create RSVP
- `DELETE /events/:id/rsvp` - Cancel RSVP
- `POST /events/:id/confirm` - Confirm/cancel attendance
- `GET /my-rsvps` - Get user's RSVPs

### Admin
- `GET /events/:id/attendees` - Get event attendees
- `POST /__internal/nudge` - Trigger confirmation nudge (demo)
- `POST /__internal/reminder` - Trigger reminder (demo)

### Users
- `GET /users` - Get all users (for switcher)

## 🎨 User Interface

- **Mobile-First Design**: Tailwind CSS responsive layout
- **User Switcher**: Persistent dropdown in navbar (no login screen)
- **Role-Based UI**: Different controls for students vs admins
- **Toast Notifications**: Success/error feedback
- **Embedded Calendar**: Monthly view with highlighted RSVP dates
- **Real-time Updates**: Optimistic UI updates

## 🧪 Testing Notes

### Simulated Failures
The mock SNS service has a 10% random failure rate to test the fault isolation logic. When a notification fails:
- The failure is logged in the console
- The RSVP's `contactStatus` is set to `INVALID`
- Other recipients still receive their notifications

### Manual Job Triggers
Since jobs are scheduled for future dates, admin buttons allow manual triggering:
- "Send Reminder Now" - sends reminder immediately
- "Trigger Confirmation Nudge (Demo)" - sends nudge immediately

### Background Job Scheduler
The job scheduler checks every minute for scheduled jobs. For testing:
- Jobs auto-fire when within 1 minute of scheduled time
- Logs appear in the backend console

## 🚨 Troubleshooting

### DynamoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:8000
```
**Solution**: Make sure DynamoDB Local is running on port 8000

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3001
```
**Solution**: Kill the process using the port or change the port in `backend/src/server.js`

### Seed Script Fails
**Solution**: 
1. Stop the seed script
2. Delete the table manually or restart DynamoDB Local
3. Run `npm run seed` again

### Frontend Can't Connect to Backend
**Solution**: 
1. Ensure backend is running on port 3001
2. Check Vite proxy config in `frontend/vite.config.js`
3. Clear browser cache and reload

## 📝 Notes

- **No Authentication**: User switcher holds currentUser in React state only
- **No Persistence**: User selection resets on page refresh
- **Local Only**: No deployment to AWS required
- **Mock Notifications**: SNS notifications logged to console only
- **Realistic Times**: Events seeded with future dates relative to current time

## 🎓 Requirements Validation

This prototype validates all 10 requirements from the specification:

1. ✅ User Switcher (no authentication)
2. ✅ Event Creation & Management (admin only)
3. ✅ Event Cancellation (with notifications)
4. ✅ Event Discovery (sorted by start time)
5. ✅ RSVP & Waitlist (with capacity enforcement)
6. ✅ Attendance Confirmation Nudge (48h before)
7. ✅ Reminders (manual trigger)
8. ✅ Embedded Calendar View (with date highlighting)
9. ✅ Role-Based UI (admin vs student controls)
10. ✅ Single-Table DynamoDB Model (with GSI1)

## 📄 License

This is a prototype for demonstration purposes only.
