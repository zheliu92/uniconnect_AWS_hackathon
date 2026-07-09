# UniConnect Architecture Documentation

## System Overview

UniConnect is a local prototype of a university event platform that demonstrates AWS-based architecture patterns without requiring AWS account deployment. The system uses a client-server architecture with simulated cloud services.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          USER ENVIRONMENT                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────────────────────────┐                                       │
│  │   Browser (React + Vite SPA)     │                                       │
│  │  ┌────────────────────────────┐  │                                       │
│  │  │  UserSwitcher (Navbar)     │  │  ← Holds currentUser in state        │
│  │  │  [Select: Prof Sarah / ▼]  │  │                                       │
│  │  └────────────────────────────┘  │                                       │
│  │           ↓                        │                                       │
│  │  ┌────────────────────────────┐  │                                       │
│  │  │   Route-based Views        │  │                                       │
│  │  │  • DiscoveryScreen         │  │                                       │
│  │  │  • MyRSVPsScreen           │  │                                       │
│  │  │  • AdminDashboard          │  │                                       │
│  │  │  • CreateEventScreen       │  │                                       │
│  │  └────────────────────────────┘  │                                       │
│  │           ↓                        │                                       │
│  │  x-user-id: admin1 (header)       │                                       │
│  └──────────────────────────────────┘                                       │
│           ▼ HTTP (fetch via proxy)                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                     LOCAL BACKEND SERVICES                                  │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────┐      │
│  │           Express.js Server (localhost:3001)                     │      │
│  │  ┌──────────────────────────────────────────────────────────┐   │      │
│  │  │  Path-based Router                                       │   │      │
│  │  │  POST   /events              → events.createEvent        │   │      │
│  │  │  GET    /events              → events.listEvents (GSI1)  │   │      │
│  │  │  GET    /events/:id          → events.getEventById       │   │      │
│  │  │  POST   /events/:id/rsvp     → rsvp.createRSVP           │   │      │
│  │  │  DELETE /events/:id/rsvp     → rsvp.cancelRSVP           │   │      │
│  │  │  POST   /events/:id/confirm  → confirm.confirmAttendance │   │      │
│  │  │  POST   /events/:id/cancel   → cancel.cancelEvent        │   │      │
│  │  │  POST   /events/:id/remind   → remind.sendManualReminder │   │      │
│  │  │  POST   /__internal/nudge    ← jobScheduler (48h)        │   │      │
│  │  │  POST   /__internal/reminder ← jobScheduler (24h)        │   │      │
│  │  └──────────────────────────────────────────────────────────┘   │      │
│  │                        ↓                                         │      │
│  │  ┌──────────────────────────────────────────────────────────┐   │      │
│  │  │  Business Logic Modules                                  │   │      │
│  │  │  • events.js (CRUD, validation, job scheduling)          │   │      │
│  │  │  • rsvp.js (capacity checks, promotion algorithm)        │   │      │
│  │  │  • confirm.js (attendance confirmation logic)            │   │      │
│  │  │  • cancel.js (event cancellation + SNS fan-out)          │   │      │
│  │  │  • remind.js (manual + scheduled reminders)              │   │      │
│  │  │  • nudge.js (48h confirmation nudges)                    │   │      │
│  │  │  • notify.js (SNS fan-out with fault isolation)          │   │      │
│  │  └──────────────────────────────────────────────────────────┘   │      │
│  │                        ↓                                         │      │
│  │  ┌──────────────────────────────────────────────────────────┐   │      │
│  │  │  Support Services                                        │   │      │
│  │  │  • db.js (DynamoDB client wrapper, typed helpers)        │   │      │
│  │  │  • validation.js (input schema validation)               │   │      │
│  │  │  • userLookup.js (auth checks, role verification)        │   │      │
│  │  │  • jobScheduler.js (node-cron based scheduling)          │   │      │
│  │  │  • mockSNS.js (simulated SNS with 10% failure rate)      │   │      │
│  │  └──────────────────────────────────────────────────────────┘   │      │
│  └──────────────────────────────────────────────────────────────────┘      │
│           ↓                                ↓                               │
│  ┌────────────────────┐        ┌────────────────────────────┐             │
│  │ DynamoDB Local     │        │  Job Scheduler + Mock SNS  │             │
│  │ (localhost:8000)   │        │  (Node.js in-process)      │             │
│  │                    │        │                            │             │
│  │ Table: UniConnect  │        │ • Cron checks every minute │             │
│  │ PK / SK schema     │        │ • Auto-fires scheduled jobs│             │
│  │ GSI1 for events    │        │ • Manual trigger endpoints │             │
│  │                    │        │ • Simulates SNS publish    │             │
│  │ • USER# records    │        │ • Logs all notifications   │             │
│  │ • EVENT# records   │        │ • Sets contactStatus flags │             │
│  │ • RSVP# records    │        │                            │             │
│  └────────────────────┘        └────────────────────────────┘             │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Service Selection Rationale

### Why React + Vite?
- **Fast Refresh**: Hot module replacement for rapid development
- **Modern Tooling**: ESM-first, optimized builds
- **Minimal Config**: Works out-of-the-box with sensible defaults
- **Production Ready**: Used by major companies at scale

### Why Express.js?
- **Simplicity**: Minimal boilerplate for REST APIs
- **Flexibility**: Easy to organize with modular routing
- **Ecosystem**: Rich middleware and tool support
- **Performance**: Non-blocking I/O suitable for I/O-heavy workloads

### Why DynamoDB (Local)?
- **Single-Table Design**: Models complex access patterns efficiently
- **Scalability**: In production, handles millions of requests per second
- **NoSQL Flexibility**: Schema evolution without migrations
- **GSI Support**: Secondary indexes enable multiple query patterns
- **Local Development**: DynamoDB Local enables offline development

### Why node-cron (vs EventBridge)?
- **Local Execution**: No AWS account required
- **Simple API**: Cron syntax familiar to developers
- **Lightweight**: Runs in the same process as the server
- **Manual Triggers**: Easy to add demo buttons for testing

### Why Mock SNS (vs real SNS)?
- **No External Dependencies**: No email service setup required
- **Console Logging**: Notifications visible in terminal
- **Failure Simulation**: 10% failure rate tests error handling
- **Fast Feedback**: Instant notification in logs

## Data Flow Examples

### RSVP Creation Flow

```
1. Student clicks "RSVP Now"
   ↓
2. Frontend: POST /events/{id}/rsvp with x-user-id header
   ↓
3. Backend: rsvp.createRSVP()
   ↓
4. Check event exists and is ACTIVE
   ↓
5. Check for duplicate RSVP
   ↓
6. Attempt conditional write: goingCount < capacity
   ↓
7a. Success → status = GOING, increment goingCount
7b. Failure → status = WAITLIST, don't increment
   ↓
8. Create RSVP record with status, rsvpAt timestamp
   ↓
9. Return { status, rsvp } to frontend
   ↓
10. Frontend shows "You're Going!" or "On Waitlist" badge
```

### Waitlist Promotion Flow

```
1. Student with GOING status cancels RSVP
   ↓
2. Backend: rsvp.cancelRSVP()
   ↓
3. Delete RSVP record
   ↓
4. Decrement event's goingCount
   ↓
5. Query for WAITLIST RSVPs, sorted by rsvpAt (earliest first)
   ↓
6. If waitlist exists, get earliest entry
   ↓
7. Conditional update: SET status = GOING WHERE status = WAITLIST
   ↓
8. If successful, increment goingCount
   ↓
9. Log promotion in console
```

### Event Cancellation Flow

```
1. Admin clicks "Cancel Event"
   ↓
2. Frontend confirms with dialog
   ↓
3. Backend: cancel.cancelEvent()
   ↓
4. Verify admin role
   ↓
5. Update event status to CANCELLED
   ↓
6. Unschedule reminder and nudge jobs
   ↓
7. Query all RSVPs (GOING + WAITLIST)
   ↓
8. For each RSVP (with per-recipient try/catch):
   a. Attempt mockSNS.publish()
   b. On success: log notification
   c. On failure: log error, set contactStatus = INVALID
   ↓
9. Return { success, failed } counts to admin
```

## Key Algorithms

### Capacity Enforcement (Atomic)

Uses DynamoDB conditional writes to prevent race conditions:

```javascript
try {
  await updateItem({
    Key: { PK: `EVENT#${eventId}`, SK: "META" },
    UpdateExpression: "SET goingCount = goingCount + :inc",
    ConditionExpression: "goingCount < :capacity",
    ExpressionAttributeValues: {
      ":inc": 1,
      ":capacity": event.capacity
    }
  });
  // Success - assign GOING
} catch (error) {
  if (error.name === "ConditionalCheckFailedException") {
    // At capacity - assign WAITLIST
  }
}
```

### SNS Fan-out with Fault Isolation

Ensures one failure doesn't block others:

```javascript
for (const rsvp of rsvps) {
  try {
    await mockSNS.publish({ Message, MessageAttributes: { email: rsvp.contact } });
    results.success++;
  } catch (error) {
    console.error(`Failed for ${rsvp.userId}`);
    await markContactInvalid(eventId, rsvp.userId);
    results.failed++;
  }
}
```

### Waitlist Position Calculation

```javascript
const waitlisted = await getWaitlistedRSVPs(eventId);
// Sort by rsvpAt (ISO 8601 string comparison)
waitlisted.sort((a, b) => a.rsvpAt.localeCompare(b.rsvpAt));
// Position = index + 1
```

## Production AWS Mapping

For production deployment, replace local services with AWS equivalents:

| Local Service | AWS Service | Migration Notes |
|---|---|---|
| DynamoDB Local | DynamoDB | Same API, add IAM roles |
| node-cron | EventBridge Scheduler | Convert cron to EventBridge rules |
| Mock SNS | Amazon SNS | Use real email/SMS endpoints |
| Express on localhost | Lambda + API Gateway | Wrap handlers in Lambda functions |
| Seed script | CDK/CloudFormation | Infrastructure as Code |

## Security Considerations

### Prototype Simplifications
- ❌ No authentication (user switcher only)
- ❌ No authorization checks beyond role verification
- ❌ No input sanitization beyond validation
- ❌ No rate limiting
- ❌ No HTTPS (localhost only)

### Production Requirements
- ✅ Add Cognito for user authentication
- ✅ Implement API Gateway authorizers
- ✅ Add input sanitization and XSS protection
- ✅ Enable WAF and rate limiting
- ✅ Use HTTPS with ACM certificates
- ✅ Add audit logging (CloudTrail)
- ✅ Encrypt data at rest and in transit

## Performance Characteristics

### Expected Load (Prototype)
- 1-5 concurrent users
- <100 events total
- <1000 RSVPs total
- Negligible latency

### Production Scaling (AWS)
- DynamoDB: Auto-scales to millions of requests/sec
- Lambda: Concurrent execution limits (1000 default, can increase)
- API Gateway: 10,000 requests/sec (default, can increase)
- SNS: 30,000 publishes/sec

## Monitoring & Observability

### Prototype
- Console logs only
- No metrics collection
- No distributed tracing

### Production (Recommended)
- CloudWatch Logs for application logs
- CloudWatch Metrics for custom metrics
- X-Ray for distributed tracing
- CloudWatch Alarms for alerts
- CloudWatch Dashboards for visualization

## Cost Estimate (AWS Production)

Assuming 1000 active users, 50 events/month:

| Service | Usage | Cost/Month |
|---|---|---|
| DynamoDB | 1M reads, 200K writes | ~$2 |
| Lambda | 500K invocations | ~$1 |
| API Gateway | 500K requests | ~$2 |
| SNS | 10K notifications | ~$1 |
| CloudWatch | Basic monitoring | ~$5 |
| **Total** | | **~$11/month** |

## Future Enhancements

1. **Real-time Updates**: Add WebSocket support for live RSVP counts
2. **Email Templates**: Rich HTML emails with branding
3. **Event Photos**: S3 storage for event images
4. **Analytics**: Event performance metrics and insights
5. **Mobile App**: React Native for iOS/Android
6. **Social Features**: Comments, ratings, event sharing
7. **Calendar Sync**: iCal/Google Calendar integration
8. **Payment Integration**: Stripe for paid events
