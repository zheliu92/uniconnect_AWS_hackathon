# Getting Started - UniConnect Prototype

## ⚠️ No Docker or Global npm Needed!

We use **Java-based DynamoDB Local**, which is more reliable and doesn't require Docker or global npm installations.

## 🚀 Step-by-Step Setup

### Step 1: One-Time Setup

From the project root:

```bash
./start.sh
```

Then setup DynamoDB Local:

```bash
cd backend && bash setup-dynamodb.sh
```

This downloads DynamoDB Local (53MB). You only need to do this once.

### Step 2: Start Services in Separate Terminals

You'll need 4 terminals open. Here's the order:

#### Terminal 1: Start DynamoDB Local

```bash
cd backend && npm run dynamodb
```

You should see:
```
Initializing DynamoDB Local with the following configuration:
...
DynamoDB Local started on port 8000
```

#### Terminal 2: Seed the Database (After DynamoDB is Running)

```bash
cd backend && npm run seed
```

You should see:
```
✓ Database seeded successfully!
- Created 1 admin user
- Created 3 student users
- Created 3 events
```

#### Terminal 3: Start the Backend Server

```bash
cd backend && npm run dev
```

You should see:
```
✓ Backend server running on http://localhost:3001
✓ Connected to DynamoDB Local
```

#### Terminal 4: Start the Frontend

```bash
cd frontend && npm run dev
```

You should see:
```
  VITE v... ready in ... ms

  ➜  Local:   http://localhost:3000/
```

### Step 3: Open in Browser

Visit **http://localhost:3000** and you're ready to go!

## 🎭 Test the App

Default users (no login needed, switch in navbar):

### Admin
- **Name**: Professor Sarah Chen
- **Email**: sarah.chen@university.edu

### Students
- Marcus Johnson
- Priya Patel
- Tyler Brooks

Try these workflows:

1. **As a student**: Browse events and RSVP
2. **As admin**: Create a new event
3. **As a student**: Confirm attendance on "My RSVPs"
4. **As admin**: Cancel an event and see notifications

## 🛠️ Troubleshooting

### Error: `Cannot start DynamoDB Local`

**Solution**: Check that Java is installed:
```bash
java -version
```

If not installed, install it via Homebrew:
```bash
brew install java
```

### Error: `Error: connect ECONNREFUSED 127.0.0.1:8000`

**Solution**: DynamoDB Local is not running. Check Terminal 1 and make sure it says "DynamoDB Local started on port 8000"

### Error: `Port 3001 already in use`

**Solution**: Kill the process using that port:
```bash
lsof -i :3001
# Find the PID and run:
kill -9 <PID>
```

### Error: `npm run seed` fails

**Solution**: 
1. Make sure DynamoDB Local is running (Terminal 1)
2. Wait a few seconds after DynamoDB starts
3. Try seeding again

### Frontend shows "Cannot connect to backend"

**Solution**:
1. Ensure backend is running on port 3001
2. Clear browser cache: CMD+Shift+Delete
3. Reload the page

## ✅ Quick Reference

| Service | Terminal | Command | Port |
|---------|----------|---------|------|
| DynamoDB | 1 | `cd backend && npm run dynamodb` | 8000 |
| Backend | 3 | `cd backend && npm run dev` | 3001 |
| Frontend | 4 | `cd frontend && npm run dev` | 3000 |

## 🎯 Next Time

You only need to run the 4 service terminals (you won't need to run `setup-dynamodb.sh` again).

Just remember:
1. Terminal 1: `cd backend && npm run dynamodb`
2. Terminal 2: `cd backend && npm run seed` (if database was reset)
3. Terminal 3: `cd backend && npm run dev`
4. Terminal 4: `cd frontend && npm run dev`

---

**Questions?** Check the main [README.md](./README.md) for more details about features and API endpoints.
