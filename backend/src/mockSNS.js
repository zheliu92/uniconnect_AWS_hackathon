// Mock SNS service for local prototype
// Simulates AWS SNS PublishCommand with console logging

export class MockSNS {
  constructor() {
    this.sentMessages = [];
  }

  // Simulate SNS publish with random failure rate for testing
  async publish({ Message, MessageAttributes }) {
    const recipient = MessageAttributes?.email || "unknown@university.edu";
    
    // Simulate 10% failure rate for testing contactStatus updates
    const shouldFail = Math.random() < 0.1;

    if (shouldFail) {
      const error = new Error(`SNS delivery failed for ${recipient}`);
      error.name = "MessageRejectedException";
      console.error(`❌ SNS FAILED: ${recipient} - ${Message.substring(0, 50)}...`);
      throw error;
    }

    // Success - log the notification
    const notification = {
      recipient,
      message: Message,
      timestamp: new Date().toISOString(),
    };

    this.sentMessages.push(notification);
    console.log(`✉️  SNS SENT: ${recipient}`);
    console.log(`   Subject: ${Message.split('\n')[0]}`);
    
    return { MessageId: `mock-${Date.now()}-${Math.random()}` };
  }

  // Get sent messages (for debugging)
  getSentMessages() {
    return this.sentMessages;
  }

  // Clear message history
  clearHistory() {
    this.sentMessages = [];
  }
}

export const mockSNS = new MockSNS();
