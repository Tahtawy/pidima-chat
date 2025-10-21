import SocketService from './SocketService.js';

/**
 * MockSocketService - Simulates backend WebSocket communication
 * Uses EventBus internally for async simulation only
 * Communicates with ChatService via callbacks (not EventBus events)
 */
class MockSocketService extends SocketService {
  constructor(eventBus) {
    super(eventBus);
    this.isConnected = false;
    this.processingCount = 0;

    // Callback registry - ChatService will register these
    this.callbacks = {
      onMessageStatus: null,
      onTypingChange: null,
      onAIMessage: null
    };
  }

  /**
   * Register callback for message status updates
   * @param {Function} callback - Called with { messageId, status }
   */
  onMessageStatusChange(callback) {
    this.callbacks.onMessageStatus = callback;
  }

  /**
   * Register callback for typing indicator changes
   * @param {Function} callback - Called with boolean (true = typing, false = stopped)
   */
  onTypingIndicatorChange(callback) {
    this.callbacks.onTypingChange = callback;
  }

  /**
   * Register callback for AI messages
   * @param {Function} callback - Called with { messageId, text, timestamp }
   */
  onAIMessageReceived(callback) {
    this.callbacks.onAIMessage = callback;
  }

  /**
   * Connect to mock backend
   */
  connect() {
    setTimeout(() => {
      this.isConnected = true;
    }, 500);
  }

  /**
   * Disconnect from mock backend
   */
  disconnect() {
    this.isConnected = false;
  }

  /**
   * Send a user message to the mock backend
   * @param {Object} data - { messageId, text }
   */
  send(data) {
    if (!this.isConnected) {
      return;
    }

    // Process the user message
    this.handleUserMessage(data);
  }

  /**
   * Handle user message internally
   * Simulates backend processing and calls ChatService via callbacks
   * @private
   */
  async handleUserMessage({ messageId, text }) {
    if (!this.isConnected) {
      return;
    }

    // Simulate message delivery status
    await this.delay(500);
    if (this.callbacks.onMessageStatus) {
      this.callbacks.onMessageStatus({
        messageId,
        status: 'delivered'
      });
    }

    // Simulate message read status
    await this.delay(1500);
    if (this.callbacks.onMessageStatus) {
      this.callbacks.onMessageStatus({
        messageId,
        status: 'read'
      });
    }

    // Start typing indicator after message is read
    this.processingCount++;
    if (this.processingCount === 1 && this.callbacks.onTypingChange) {
      this.callbacks.onTypingChange(true);
    }

    // Simulate AI processing time
    await this.delay(1500);

    // Generate AI response
    const aiResponse = this.generateAIResponse(text);

    // Stop typing indicator
    this.processingCount--;
    if (this.processingCount === 0 && this.callbacks.onTypingChange) {
      this.callbacks.onTypingChange(false);
    }

    // Send AI message via callback
    if (this.callbacks.onAIMessage) {
      this.callbacks.onAIMessage({
        messageId: Date.now(),
        text: aiResponse,
        timestamp: Date.now()
      });
    }
  }

  generateAIResponse(userText) {
    const lowerText = userText.toLowerCase();

    // Contextual responses based on keywords
    const responses = {
      hello: 'Hi! I\'m the Pidima AI Assistant. How can I help you with our documentation today?',
      hi: 'Hello! What would you like to know about Pidima\'s documentation?',
      help: 'I can assist you with:\n• API documentation\n• Integration guides\n• Code examples\n• Best practices\n\nWhat would you like to explore?',
      api: 'Our API provides comprehensive endpoints for documentation management. You can find details about authentication, rate limits, and all available endpoints in our API reference. What specific API feature are you interested in?',
      authentication: 'Pidima uses API key authentication. You can generate your API key from the dashboard under Settings > API Keys. Include it in your requests using the "Authorization: Bearer YOUR_API_KEY" header.',
      integration: 'We support integration with popular platforms like GitHub, GitLab, Slack, and more. Which platform would you like to integrate with?',
      pricing: 'We offer flexible pricing plans:\n• Free tier for personal projects\n• Pro plan for teams\n• Enterprise solutions\n\nVisit our pricing page for detailed information.',
      documentation: 'I can help you navigate our documentation. Are you looking for getting started guides, API references, or specific integration instructions?',
      thanks: 'You\'re welcome! Feel free to ask if you need anything else.',
      thank: 'Happy to help! Let me know if you have more questions.',
      bye: 'Goodbye! Feel free to come back anytime you need assistance.',
    };

    // Check for keyword matches
    for (const [key, response] of Object.entries(responses)) {
      if (lowerText.includes(key)) {
        return response;
      }
    }

    // Default response
    return `I understand you're asking about "${userText}". Let me help you find the relevant documentation. Could you provide more details about what specific information you're looking for?`;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export default MockSocketService;