import '@css/base.css';
import '@css/reset.css';
import './ThemeToggle.css';
import '@css/variables.css';
import '@css/responsive.css';
import { Component } from '@core/Component.js';
import { chatService } from '@/dependencies.js';
import { ChatBubble } from '@components/ChatBubble';
import { ChatWindow } from '@components/ChatWindow';

export class App extends Component {
  constructor(props = {}) {
    super(props);
    this.state = {
      isInitialized: false
    };

    // Initialize child components
    this.chatWindow = new ChatWindow({
      title: 'Pidima Assistant',
      subtitle: 'AI Documentation Help',
      placeholder: 'Ask about documentation...',
      onOpen: () => this.handleChatOpen(),
      onClose: () => this.handleChatClose()
    });

    this.chatBubble = new ChatBubble({
      onToggle: () => this.handleBubbleToggle()
    });

    // Connect to chat service
    chatService.connect();
  }

  render() {
    return `
      <div class="chat-app">
        <div id="chat-bubble-container"></div>
        <div id="chat-window-container"></div>
      </div>
    `;
  }

  attachEvents(element) {
    // Mount child components
    const bubbleContainer = element.querySelector('#chat-bubble-container');
    const windowContainer = element.querySelector('#chat-window-container');

    if (bubbleContainer) {
      this.chatBubble.mount(bubbleContainer);
    }

    if (windowContainer) {
      this.chatWindow.mount(windowContainer);
    }

    this.setState({ isInitialized: true });
  }

  handleBubbleToggle() {
    this.chatWindow.open();
  }

  handleChatOpen() {
    this.chatBubble.setHidden(true);
  }

  handleChatClose() {
    this.chatBubble.setHidden(false);
  }

  // Public API
  openChat() {
    this.chatWindow.open();
  }

  closeChat() {
    this.chatWindow.close();
  }

  onUnmount() {
    // Disconnect chat service
    chatService.disconnect();

    // Clean up child components
    this.chatBubble.unmount();
    this.chatWindow.unmount();
  }
}
