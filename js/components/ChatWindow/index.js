import './ChatWindow.css';
import { Component } from '@core/Component.js';
import { ChatHeader } from '@components/ChatHeader/index.js';
import { MessageList } from '@components/MessageList/index.js';
import { MessageInput } from '@components/MessageInput/index.js';
import { TypingIndicator } from '@components/TypingIndicator/index.js';

export class ChatWindow extends Component {
  constructor(props = {}) {
    super(props);
    this.state = {
      isOpen: false
    };

    // Initialize child components
    this.header = new ChatHeader({
      title: props.title || 'Pidima Assistant',
      subtitle: props.subtitle || 'AI Documentation Help',
      onClose: () => this.close()
    });

    this.messageList = new MessageList();

    this.typingIndicator = new TypingIndicator();

    this.messageInput = new MessageInput({
      placeholder: props.placeholder || 'Ask about documentation...'
    });
  }

  render() {
    const stateAttr = this.state.isOpen ? 'open' : 'closed';

    return `
      <article class="chat-container" data-state="${stateAttr}" id="chat-window" role="dialog" aria-labelledby="chat-title" aria-modal="true">
        <header id="chat-header-container"></header>
        <section id="message-list-container" class="message-list-container" aria-live="polite"></section>
        <div id="typing-indicator-container"></div>
        <footer id="message-input-container"></footer>
      </article>
    `;
  }

  attachEvents(element) {
    // Mount child components after the main element is created
    const headerContainer = element.querySelector('#chat-header-container');
    const messageListContainer = element.querySelector('#message-list-container');
    const typingContainer = element.querySelector('#typing-indicator-container');
    const inputContainer = element.querySelector('#message-input-container');

    if (headerContainer) {
      this.header.mount(headerContainer);
    }

    if (messageListContainer) {
      this.messageList.mount(messageListContainer);
    }

    if (typingContainer) {
      this.typingIndicator.mount(typingContainer);
    }

    if (inputContainer) {
      this.messageInput.mount(inputContainer);
    }
  }

  open() {
    // Update state without triggering re-render (performance optimization)
    this.state.isOpen = true;

    // Update DOM directly - O(1) instead of O(n)
    if (this.element) {
      this.element.setAttribute('data-state', 'open');
    }

    if (this.props.onOpen) {
      this.props.onOpen();
    }
  }

  close() {
    // Update state without triggering re-render (performance optimization)
    this.state.isOpen = false;

    // Update DOM directly - O(1) instead of O(n)
    if (this.element) {
      this.element.setAttribute('data-state', 'closed');
    }

    if (this.props.onClose) {
      this.props.onClose();
    }
  }

  toggle() {
    if (this.state.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  isOpen() {
    return this.state.isOpen;
  }

  onUnmount() {
    // Clean up child components
    this.header.unmount();
    this.messageList.unmount();
    this.typingIndicator.unmount();
    this.messageInput.unmount();
  }
}
