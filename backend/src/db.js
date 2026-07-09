import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
  DeleteCommand,
  BatchWriteCommand,
} from "@aws-sdk/lib-dynamodb";

// Configure DynamoDB Local client
const client = new DynamoDBClient({
  region: "local",
  endpoint: "http://localhost:8000",
  credentials: {
    accessKeyId: "dummy",
    secretAccessKey: "dummy",
  },
});

const docClient = DynamoDBDocumentClient.from(client);

export const TABLE_NAME = "UniConnect";

// Helper: Put item
export async function putItem(item) {
  const command = new PutCommand({
    TableName: TABLE_NAME,
    Item: item,
  });
  return await docClient.send(command);
}

// Helper: Get item
export async function getItem(pk, sk) {
  const command = new GetCommand({
    TableName: TABLE_NAME,
    Key: { PK: pk, SK: sk },
  });
  const response = await docClient.send(command);
  return response.Item;
}

// Helper: Query items
export async function queryItems(params) {
  const command = new QueryCommand({
    TableName: TABLE_NAME,
    ...params,
  });
  const response = await docClient.send(command);
  return response.Items || [];
}

// Helper: Scan items
export async function scanItems(params) {
  const command = new ScanCommand({
    TableName: TABLE_NAME,
    ...params,
  });
  const response = await docClient.send(command);
  return response.Items || [];
}

// Helper: Update item
export async function updateItem(params) {
  const command = new UpdateCommand({
    TableName: TABLE_NAME,
    ...params,
  });
  return await docClient.send(command);
}

// Helper: Delete item
export async function deleteItem(pk, sk) {
  const command = new DeleteCommand({
    TableName: TABLE_NAME,
    Key: { PK: pk, SK: sk },
  });
  return await docClient.send(command);
}

// Helper: Batch write (for seeding)
export async function batchWriteItems(items) {
  const command = new BatchWriteCommand({
    RequestItems: {
      [TABLE_NAME]: items.map((item) => ({
        PutRequest: { Item: item },
      })),
    },
  });
  return await docClient.send(command);
}

// User operations
export async function getUser(userId) {
  return await getItem(`USER#${userId}`, "PROFILE");
}

export async function getAllUsers() {
  return await scanItems({
    FilterExpression: "begins_with(PK, :prefix) AND SK = :sk",
    ExpressionAttributeValues: {
      ":prefix": "USER#",
      ":sk": "PROFILE",
    },
  });
}

// Event operations
export async function getEvent(eventId) {
  return await getItem(`EVENT#${eventId}`, "META");
}

export async function getActiveEvents() {
  return await queryItems({
    IndexName: "GSI1",
    KeyConditionExpression: "GSI1PK = :pk",
    FilterExpression: "#status = :active",
    ExpressionAttributeNames: {
      "#status": "status",
    },
    ExpressionAttributeValues: {
      ":pk": "EVENTLIST",
      ":active": "ACTIVE",
    },
  });
}

// RSVP operations
export async function getRSVP(eventId, userId) {
  return await getItem(`EVENT#${eventId}`, `RSVP#${userId}`);
}

export async function getUserRSVPs(userId) {
  // Scan all RSVPs and filter for this user
  const items = await scanItems({
    FilterExpression: "begins_with(PK, :prefix) AND begins_with(SK, :sk) AND userId = :userId",
    ExpressionAttributeValues: {
      ":prefix": "EVENT#",
      ":sk": "RSVP#",
      ":userId": userId,
    },
  });
  return items;
}

export async function getEventRSVPs(eventId, statusFilter = null) {
  const params = {
    KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
    ExpressionAttributeValues: {
      ":pk": `EVENT#${eventId}`,
      ":sk": "RSVP#",
    },
  };

  if (statusFilter) {
    params.FilterExpression = "#status = :status";
    params.ExpressionAttributeNames = { "#status": "status" };
    params.ExpressionAttributeValues[":status"] = statusFilter;
  }

  return await queryItems(params);
}

export async function getWaitlistedRSVPs(eventId) {
  const rsvps = await getEventRSVPs(eventId, "WAITLIST");
  // Sort by rsvpAt (earliest first)
  return rsvps.sort((a, b) => a.rsvpAt.localeCompare(b.rsvpAt));
}

// Conditional update for capacity enforcement
export async function incrementGoingCountIfUnderCapacity(eventId, capacity) {
  try {
    await updateItem({
      Key: { PK: `EVENT#${eventId}`, SK: "META" },
      UpdateExpression: "SET goingCount = goingCount + :inc",
      ConditionExpression: "goingCount < :capacity",
      ExpressionAttributeValues: {
        ":inc": 1,
        ":capacity": capacity,
      },
    });
    return true; // Success - assigned GOING
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      return false; // At capacity - assign WAITLIST
    }
    throw error;
  }
}

// Decrement going count
export async function decrementGoingCount(eventId) {
  await updateItem({
    Key: { PK: `EVENT#${eventId}`, SK: "META" },
    UpdateExpression: "SET goingCount = goingCount - :dec",
    ExpressionAttributeValues: {
      ":dec": 1,
    },
  });
}

// Promote RSVP from WAITLIST to GOING (conditional)
export async function promoteRSVP(eventId, userId) {
  try {
    await updateItem({
      Key: { PK: `EVENT#${eventId}`, SK: `RSVP#${userId}` },
      UpdateExpression: "SET #status = :going",
      ConditionExpression: "#status = :waitlist",
      ExpressionAttributeNames: {
        "#status": "status",
      },
      ExpressionAttributeValues: {
        ":going": "GOING",
        ":waitlist": "WAITLIST",
      },
    });
    return true;
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      return false; // Already promoted by another process
    }
    throw error;
  }
}

export { docClient };
