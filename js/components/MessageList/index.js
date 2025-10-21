import './MessageList.css';
import { Component } from '@core/Component.js';
import { chatService } from '@/dependencies.js';
import { MessagesNavigationButton } from '@components/MessagesNavigationButton';

export class MessageList extends Component {
  constructor(props = {}) {
    super(props);
    this.state = {
      messages: []
    };

    // AbortController for automatic cleanup
    this.abortController = new AbortController();

    // Create navigation button component
    this.navButton = new MessagesNavigationButton({
      direction: 'up',
      visible: false,
      onClick: (direction) => this.handleNavButtonClick(direction)
    });

    // Setup event listeners
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Listen for new messages
    chatService.onNewMessage(() => {
      this.loadMessages();
    });

    // Listen for message status updates
    chatService.onMessageStatusUpdate(() => {
      this.loadMessages();
    });
  }

  loadMessages() {
    const messages = chatService.getMessages();
    this.setState({ messages });

    // Auto-scroll to bottom when new messages arrive
    this.scrollToBottom();

    // Update scroll button state after render
    setTimeout(() => {
      this.updateScrollButton();
    }, 0);
  }

  render() {
    return `
      <div class="message-list-wrapper">
        <div id="nav-button-container"></div>
        <ul class="message-list" id="messages" role="log" aria-label="Chat messages">
          ${this.state.messages.map(msg => this.renderMessage(msg)).join('')}
        </ul>
      </div>
    `;
  }

  renderMessage(message) {
    const sender = message.sender || 'user';
    const text = message.text || '';
    const timestamp = message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    const status = message.status || 'sent';

    return `
      <li class="message message--${sender}" data-role="${sender}" data-status="${status}">
        <article class="message__content">${this.escapeHtml(text)}</article>
        <footer class="message__meta">
          ${timestamp ? `<time class="message__timestamp" datetime="${message.timestamp}">${timestamp}</time>` : ''}
          ${sender === 'user' ? `<span class="message__status" data-status="${status}" aria-label="Message ${status}"></span>` : ''}
        </footer>
      </li>
    `;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  attachEvents(element) {
    const messageList = element.querySelector('#messages');
    const navButtonContainer = element.querySelector('#nav-button-container');

    if (!messageList || !navButtonContainer) return;

    // Mount navigation button
    this.navButton.mount(navButtonContainer);

    // Optimized scroll handler with requestAnimationFrame
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          this.updateScrollButton();
          ticking = false;
        });
        ticking = true;
      }
    };

    // Add scroll listener with AbortController for auto-cleanup
    messageList.addEventListener('scroll', handleScroll, {
      passive: true, // Performance boost
      signal: this.abortController.signal
    });

    // Initial button state
    this.updateScrollButton();
  }

  /**
   * Update button visibility and direction based on scroll position
   * @private
   */
  updateScrollButton() {
    if (!this.element) return;

    const messageList = this.element.querySelector('#messages');
    if (!messageList) return;

    const scrollTop = messageList.scrollTop;
    const scrollHeight = messageList.scrollHeight;
    const clientHeight = messageList.clientHeight;

    // Ignore invalid measurements (DOM not ready yet)
    if (scrollHeight === 0 || clientHeight === 0) {
      return;
    }

    // Calculate scroll percentage (0 to 1)
    const maxScroll = scrollHeight - clientHeight;
    const scrollPercentage = maxScroll > 0 ? scrollTop / maxScroll : 0;

    // Check if there's scrollable content
    const hasScrollableContent = scrollHeight > clientHeight;

    if (!hasScrollableContent) {
      // No scrollable content - hide button
      this.navButton.setVisible(false);
    } else if (scrollPercentage < 0.5) {
      // Less than 50% scrolled (closer to top) - show "go to bottom"
      this.navButton.setDirection('down');
      this.navButton.setVisible(true);
    } else {
      // More than 50% scrolled (closer to bottom) - show "go to top"
      this.navButton.setDirection('up');
      this.navButton.setVisible(true);
    }
  }

  /**
   * Handle scroll navigation button click
   * @private
   */
  handleNavButtonClick(direction) {
    if (!this.element) return;

    const messageList = this.element.querySelector('#messages');
    if (!messageList) return;

    if (direction === 'up') {
      // Scroll to top
      messageList.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Scroll to bottom
      messageList.scrollTo({
        top: messageList.scrollHeight,
        behavior: 'smooth'
      });
    }
  }

  onMount() {
    // Load initial messages from state
    this.loadMessages();
  }

  scrollToBottom() {
    if (this.element) {
      const messageList = this.element.querySelector('#messages');
      if (messageList) {
        setTimeout(() => {
          messageList.scrollTop = messageList.scrollHeight;
        }, 0);
      }
    }
  }

  clear() {
    this.setState({ messages: [] });
  }

  onUnmount() {
    // Cleanup navigation button
    if (this.navButton) {
      this.navButton.unmount();
    }

    // Cleanup all event listeners automatically
    this.abortController.abort();
  }
}
