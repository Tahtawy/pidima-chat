class ChatState {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.messages = [];
    this.currentPage = 0;
    this.pageSize = 20;
    this.hasMore = true;
    this.STORAGE_KEY = 'pidima_chat_history';

    this.loadHistory();
  }

  addMessage(message) {
    const messageWithDefaults = {
      id: message.id || Date.now(),
      text: message.text,
      sender: message.sender, // 'user' or 'ai'
      timestamp: message.timestamp || Date.now(),
      status: message.status || (message.sender === 'user' ? 'sent' : null)
    };

    this.messages.push(messageWithDefaults);
    this.saveHistory();
    this.eventBus.emit('state:message:added', messageWithDefaults);
    return messageWithDefaults;
  }

  updateMessageStatus(messageId, status) {
    const message = this.messages.find(msg => msg.id === messageId);
    if (message) {
      message.status = status;
      this.saveHistory();
      this.eventBus.emit('state:message:status:updated', { messageId, status });
    }
  }

  getMessages() {
    return [...this.messages];
  }

  loadHistory() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const allMessages = JSON.parse(saved);
        // Load last 20 messages initially
        this.messages = allMessages.slice(-this.pageSize);
        this.hasMore = allMessages.length > this.pageSize;
      }
    } catch (error) {
      console.error('Error loading history:', error);
      this.messages = [];
    }
  }

  saveHistory() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.messages));
    } catch (error) {
      console.error('Error saving history:', error);
      // Handle quota exceeded
      if (error.name === 'QuotaExceededError') {
        this.clearOldMessages();
      }
    }
  }

  clearOldMessages() {
    // Keep only last 100 messages if quota exceeded
    this.messages = this.messages.slice(-100);
    this.saveHistory();
  }

  clearHistory() {
    this.messages = [];
    localStorage.removeItem(this.STORAGE_KEY);
    this.eventBus.emit('state:history:cleared');
  }

  loadMoreMessages() {
    // For pagination - load older messages
    // This would be implemented when adding scroll pagination
    if (!this.hasMore) return;

    this.currentPage++;
    // Implementation depends on how you want to handle pagination
  }
}

export default ChatState;