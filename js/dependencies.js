// Singleton instances for EventBus, ChatState, SocketService, and ChatService
// Components should use chatService for all chat-related operations

import EventBus from '@core/EventBus.js';
import ChatState from '@state/ChatState.js';
import ChatService from '@services/ChatService.js';
import MockSocketService from '@services/MockSocketService.js';

// Create singleton instances
export const eventBus = new EventBus();
export const chatState = new ChatState(eventBus);
export const socketService = new MockSocketService(eventBus);

// ChatService with injected dependencies (Dependency Injection pattern)
// Note: ChatService doesn't need eventBus directly - it only talks to socketService
export const chatService = new ChatService({
  chatState,
  socketService
});
