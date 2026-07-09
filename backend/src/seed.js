import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  CreateTableCommand,
  DescribeTableCommand,
  DeleteTableCommand,
} from "@aws-sdk/client-dynamodb";
import { batchWriteItems, TABLE_NAME } from "./db.js";
import { v4 as uuidv4 } from "uuid";

const client = new DynamoDBClient({
  region: "local",
  endpoint: "http://localhost:8000",
  credentials: {
    accessKeyId: "dummy",
    secretAccessKey: "dummy",
  },
});

// Check if table exists
async function tableExists() {
  try {
    await client.send(new DescribeTableCommand({ TableName: TABLE_NAME }));
    return true;
  } catch (error) {
    if (error.name === "ResourceNotFoundException") {
      return false;
    }
    throw error;
  }
}

// Create UniConnect table with GSI1
async function createTable() {
  console.log(`Creating table: ${TABLE_NAME}...`);

  const command = new CreateTableCommand({
    TableName: TABLE_NAME,
    KeySchema: [
      { AttributeName: "PK", KeyType: "HASH" },
      { AttributeName: "SK", KeyType: "RANGE" },
    ],
    AttributeDefinitions: [
      { AttributeName: "PK", AttributeType: "S" },
      { AttributeName: "SK", AttributeType: "S" },
      { AttributeName: "GSI1PK", AttributeType: "S" },
      { AttributeName: "GSI1SK", AttributeType: "S" },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "GSI1",
        KeySchema: [
          { AttributeName: "GSI1PK", KeyType: "HASH" },
          { AttributeName: "GSI1SK", KeyType: "RANGE" },
        ],
        Projection: { ProjectionType: "ALL" },
        ProvisionedThroughput: {
          ReadCapacityUnits: 5,
          WriteCapacityUnits: 5,
        },
      },
    ],
    ProvisionedThroughput: {
      ReadCapacityUnits: 5,
      WriteCapacityUnits: 5,
    },
  });

  await client.send(command);
  console.log("✓ Table created successfully");

  // Wait for table to be active
  let tableActive = false;
  while (!tableActive) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const desc = await client.send(
      new DescribeTableCommand({ TableName: TABLE_NAME })
    );
    tableActive = desc.Table.TableStatus === "ACTIVE";
  }
  console.log("✓ Table is active");
}

// Delete table if it exists (for fresh start)
async function deleteTableIfExists() {
  if (await tableExists()) {
    console.log(`Deleting existing table: ${TABLE_NAME}...`);
    await client.send(new DeleteTableCommand({ TableName: TABLE_NAME }));
    // Wait for deletion
    let deleted = false;
    while (!deleted) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      deleted = !(await tableExists());
    }
    console.log("✓ Table deleted");
  }
}

// Generate realistic future times
function getEventTimes(daysFromNow, durationHours) {
  const now = new Date();
  const startTime = new Date(now.getTime() + daysFromNow * 24 * 60 * 60 * 1000);
  startTime.setHours(14, 0, 0, 0); // Set to 2 PM
  const endTime = new Date(startTime.getTime() + durationHours * 60 * 60 * 1000);

  return {
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    confirmNudgeAt: new Date(startTime.getTime() - 48 * 60 * 60 * 1000).toISOString(),
    finalReminderAt: new Date(startTime.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    waitlistClosesAt: new Date(startTime.getTime() - 24 * 60 * 60 * 1000).toISOString(),
  };
}

// Seed users
function getSeedUsers() {
  return [
    {
      PK: "USER#admin1",
      SK: "PROFILE",
      userId: "admin1",
      name: "Professor Sarah Chen",
      role: "ADMIN",
      contact: "sarah.chen@university.edu",
      clubId: "techclub",
    },
    {
      PK: "USER#student1",
      SK: "PROFILE",
      userId: "student1",
      name: "Marcus Johnson",
      role: "STUDENT",
      contact: "marcus.j@university.edu",
    },
    {
      PK: "USER#student2",
      SK: "PROFILE",
      userId: "student2",
      name: "Priya Patel",
      role: "STUDENT",
      contact: "priya.p@university.edu",
    },
    {
      PK: "USER#student3",
      SK: "PROFILE",
      userId: "student3",
      name: "Tyler Brooks",
      role: "STUDENT",
      contact: "tyler.b@university.edu",
    },
  ];
}

// Seed events
function getSeedEvents() {
  const event1Times = getEventTimes(3, 2); // 3 days from now, 2 hours
  const event2Times = getEventTimes(7, 4); // 7 days from now, 4 hours
  const event3Times = getEventTimes(5, 3); // 5 days from now, 3 hours

  return [
    {
      PK: "EVENT#evt-001",
      SK: "META",
      eventId: "evt-001",
      title: "React Workshop",
      description: "Hands-on intro to React hooks, context, and Vite tooling.",
      location: "Tech Lab 101",
      startTime: event1Times.startTime,
      endTime: event1Times.endTime,
      capacity: 30,
      goingCount: 0,
      waitlistCount: 0,
      status: "ACTIVE",
      createdBy: "admin1",
      confirmNudgeAt: event1Times.confirmNudgeAt,
      finalReminderAt: event1Times.finalReminderAt,
      waitlistClosesAt: event1Times.waitlistClosesAt,
      GSI1PK: "EVENTLIST",
      GSI1SK: event1Times.startTime,
    },
    {
      PK: "EVENT#evt-002",
      SK: "META",
      eventId: "evt-002",
      title: "Career Fair 2026",
      description: "Meet recruiters from 50+ companies. Bring your resume.",
      location: "Main Hall",
      startTime: event2Times.startTime,
      endTime: event2Times.endTime,
      capacity: 200,
      goingCount: 0,
      waitlistCount: 0,
      status: "ACTIVE",
      createdBy: "admin1",
      confirmNudgeAt: event2Times.confirmNudgeAt,
      finalReminderAt: event2Times.finalReminderAt,
      waitlistClosesAt: event2Times.waitlistClosesAt,
      GSI1PK: "EVENTLIST",
      GSI1SK: event2Times.startTime,
    },
    {
      PK: "EVENT#evt-003",
      SK: "META",
      eventId: "evt-003",
      title: "Music Club Jam Session",
      description: "Open-mic style jam. All instruments welcome.",
      location: "Arts Building B2",
      startTime: event3Times.startTime,
      endTime: event3Times.endTime,
      capacity: 50,
      goingCount: 0,
      waitlistCount: 0,
      status: "ACTIVE",
      createdBy: "admin1",
      confirmNudgeAt: event3Times.confirmNudgeAt,
      finalReminderAt: event3Times.finalReminderAt,
      waitlistClosesAt: event3Times.waitlistClosesAt,
      GSI1PK: "EVENTLIST",
      GSI1SK: event3Times.startTime,
    },
  ];
}

// Main seed function
async function seed() {
  try {
    console.log("🌱 Starting seed process...\n");

    // Step 1: Delete existing table
    await deleteTableIfExists();

    // Step 2: Create new table
    await createTable();

    // Step 3: Seed users
    console.log("\n📥 Seeding users...");
    const users = getSeedUsers();
    await batchWriteItems(users);
    console.log(`✓ Seeded ${users.length} users`);

    // Step 4: Seed events
    console.log("\n📥 Seeding events...");
    const events = getSeedEvents();
    await batchWriteItems(events);
    console.log(`✓ Seeded ${events.length} events`);

    console.log("\n✅ Seed completed successfully!\n");
    console.log("Seeded users:");
    users.forEach((u) => console.log(`  - ${u.name} (${u.role})`));
    console.log("\nSeeded events:");
    events.forEach((e) => console.log(`  - ${e.title} (${e.location})`));

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
}

// Run seed
seed();
