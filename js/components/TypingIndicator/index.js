import './TypingIndicator.css';
import { Component } from '@core/Component.js';
import { chatService } from '@/dependencies.js';

export class TypingIndicator extends Component {
  constructor(props = {}) {
    super(props);
    this.state = {
      isTyping: false
    };

    this.setupEventListeners();
  }

  setupEventListeners() {
    // Listen for typing changes via chat service
    chatService.onTypingChange((isTyping) => {
      this.setState({ isTyping });
    });
  }

  render() {
    if (!this.state.isTyping) {
      return '<div class="typing-indicator" style="display: none;"></div>';
    }

    return `
      <div class="typing-indicator" data-visible="true">
        <div class="typing-indicator__dots">
          <span class="typing-indicator__dot"></span>
          <span class="typing-indicator__dot"></span>
          <span class="typing-indicator__dot"></span>
        </div>
        <span class="typing-indicator__text">AI is typing...</span>
      </div>
    `;
  }
}
