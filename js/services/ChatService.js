/**
 * ChatService - Business Logic Layer
 *
 * Architecture:
 * - UI Components talk ONLY to ChatService
 * - ChatService talks ONLY to MockSocketService (via callbacks)
 * - MockSocketService uses EventBus internally (hidden implementation detail)
 *
 * Benefits:
 * - Change UI framework → ChatService API stays same
 * - Change backend (MockSocketService → RealWebSocket) → UI unchanged
 * - Change EventBus → Only MockSocketService changes
 */
class ChatService {
  /**
   * @param {Object} dependencies - Injected dependencies
   * @param {ChatState} dependencies.chatState - Chat state management
   * @param {SocketService} dependencies.socketService - Backend service (MockSocketService)
   */
  constructor({ chatState, socketService }) {
    this.chatState = chatState;
    this.socketService = socketService;

    // Component subscriber registry
    this.subscribers = {
      onNewMessage: [],
      onMessageStatusUpdate: [],
      onTypingChange: [],
      onHistoryCleared: []
    };

    // Register callbacks with MockSocketService
    this.setupSocketCallbacks();

    // Listen to ChatState events for history cleared
    this.setupStateListeners();
  }

  /**
   * Register callbacks with MockSocketService
   * ChatService is the ONLY consumer of MockSocketService
   * @private
   */
  setupSocketCallbacks() {
    // Handle AI messages from backend
    this.socketService.onAIMessageReceived((data) => {
      // Update state
      const message = this.chatState.addMessage({
        id: data.messageId,
        text: data.text,
        sender: 'ai',
        timestamp: data.timestamp
      });

      // Notify UI components
      this.notifySubscribers('onNewMessage', message);
    });

    // Handle message status updates from backend
    this.socketService.onMessageStatusChange((data) => {
      // Update state
      this.chatState.updateMessageStatus(data.messageId, data.status);

      // Notify UI components
      this.notifySubscribers('onMessageStatusUpdate', data);
    });

    // Handle typing indicator from backend
    this.socketService.onTypingIndicatorChange((isTyping) => {
      // Notify UI components
      this.notifySubscribers('onTypingChange', isTyping);
    });
  }

  /**
   * Setup listeners for ChatState events
   * @private
   */
  setupStateListeners() {
    // We need to listen to state events since chatState.clearHistory() emits them
    // This is acceptable because ChatState is managed by ChatService
    if (this.chatState.eventBus) {
      this.chatState.eventBus.on('state:history:cleared', () => {
        this.notifySubscribers('onHistoryCleared');
      });

      this.chatState.eventBus.on('state:message:added', (message) => {
        // Only notify if it's a user message (AI messages handled by socket callback)
        if (message.sender === 'user') {
          this.notifySubscribers('onNewMessage', message);
        }
      });

      this.chatState.eventBus.on('state:message:status:updated', (data) => {
        this.notifySubscribers('onMessageStatusUpdate', data);
      });
    }
  }

  /**
   * Notify all subscribers of a specific event
   * @private
   */
  notifySubscribers(event, data) {
    if (this.subscribers[event]) {
      this.subscribers[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ChatService subscriber for ${event}:`, error);
        }
      });
    }
  }

  // ==================== Public API for UI Components ====================

  /**
   * Send a user message
   * @param {string} text - Message text
   * @returns {Object|null} The created message object, or null if invalid
   */
  sendMessage(text) {
    // Validate input
    const trimmedText = text.trim();
    if (!trimmedText) {
      return null;
    }

    // Add user message to state
    const message = this.chatState.addMessage({
      text: trimmedText,
      sender: 'user',
      timestamp: Date.now()
    });

    // Send to backend via MockSocketService
    this.socketService.send({
      messageId: message.id,
      text: message.text
    });

    return message;
  }

  /**
   * Get all messages
   * @returns {Array} Array of message objects
   */
  getMessages() {
    return this.chatState.getMessages();
  }

  /**
   * Clear chat history
   */
  clearHistory() {
    this.chatState.clearHistory();
  }

  /**
   * Subscribe to new message events
   * @param {Function} callback - Called when a new message is added
   * @returns {Function} Unsubscribe function
   */
  onNewMessage(callback) {
    this.subscribers.onNewMessage.push(callback);

    // Return unsubscribe function
    return () => {
      const index = this.subscribers.onNewMessage.indexOf(callback);
      if (index > -1) {
        this.subscribers.onNewMessage.splice(index, 1);
      }
    };
  }

  /**
   * Subscribe to message status updates
   * @param {Function} callback - Called when message status changes
   * @returns {Function} Unsubscribe function
   */
  onMessageStatusUpdate(callback) {
    this.subscribers.onMessageStatusUpdate.push(callback);

    // Return unsubscribe function
    return () => {
      const index = this.subscribers.onMessageStatusUpdate.indexOf(callback);
      if (index > -1) {
        this.subscribers.onMessageStatusUpdate.splice(index, 1);
      }
    };
  }

  /**
   * Subscribe to AI typing indicator changes
   * @param {Function} callback - Called with true when AI starts typing, false when stops
   * @returns {Function} Unsubscribe function
   */
  onTypingChange(callback) {
    this.subscribers.onTypingChange.push(callback);

    // Return unsubscribe function
    return () => {
      const index = this.subscribers.onTypingChange.indexOf(callback);
      if (index > -1) {
        this.subscribers.onTypingChange.splice(index, 1);
      }
    };
  }

  /**
   * Subscribe to AI message received events (for enabling input)
   * @param {Function} callback - Called when AI sends a message
   * @returns {Function} Unsubscribe function
   */
  onAIMessage(callback) {
    // AI messages are part of onNewMessage, but we keep this for backward compatibility
    // Components use this to re-enable input after AI responds
    return this.onNewMessage((message) => {
      if (message && message.sender === 'ai') {
        callback(message);
      }
    });
  }

  /**
   * Subscribe to history cleared events
   * @param {Function} callback - Called when history is cleared
   * @returns {Function} Unsubscribe function
   */
  onHistoryCleared(callback) {
    this.subscribers.onHistoryCleared.push(callback);

    // Return unsubscribe function
    return () => {
      const index = this.subscribers.onHistoryCleared.indexOf(callback);
      if (index > -1) {
        this.subscribers.onHistoryCleared.splice(index, 1);
      }
    };
  }

  /**
   * Connect to backend service
   */
  connect() {
    this.socketService.connect();
  }

  /**
   * Disconnect from backend service
   */
  disconnect() {
    this.socketService.disconnect();
  }
}

export default ChatService;
