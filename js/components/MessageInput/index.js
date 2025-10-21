import './MessageInput.css';
import { Component } from '@core/Component.js';
import { chatService } from '@/dependencies.js';

export class MessageInput extends Component {
  constructor(props = {}) {
    super(props);
    this.state = {
      value: '',
      isDisabled: false
    };

    this.setupEventListeners();
  }

  setupEventListeners() {
    // Enable input when AI finishes replying
    chatService.onAIMessage(() => {
      this.setState({ isDisabled: false });
    });
  }

  render() {
    const {
      placeholder = 'Ask about documentation...',
      maxLength = 2000,
      buttonText = 'Send'
    } = this.props;

    const disabledAttr = this.state.isDisabled ? 'disabled' : '';
    const disabledPlaceholder = this.state.isDisabled
      ? 'AI is responding...'
      : placeholder;

    return `
      <div class="input-container" id="message-form" aria-label="Message input">
        <label for="message-input" class="visually-hidden">Type your message</label>
        <input
          class="message-input"
          id="message-input"
          maxlength="${maxLength}"
          placeholder="${disabledPlaceholder}"
          type="text"
          value="${this.state.value}"
          ${disabledAttr}
        >
        <button class="send-button" type="button" id="send-button" ${disabledAttr}>${buttonText}</button>
      </div>
    `;
  }

  attachEvents(element) {
    const input = element.querySelector('#message-input');
    const button = element.querySelector('#send-button');

    if (input) {
      input.addEventListener('input', (e) => {
        this.state.value = e.target.value;
      });

      // Handle Enter key press
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.handleSend();
        }
      });
    }

    if (button) {
      button.addEventListener('click', () => {
        this.handleSend();
      });
    }
  }

  handleSend() {
    const text = this.state.value.trim();

    // Don't send if input is disabled or empty
    if (!text || this.state.isDisabled) return;

    // Send message via chat service
    chatService.sendMessage(text);

    // Clear input directly without triggering re-render yet
    const input = this.element.querySelector('#message-input');
    if (input) {
      input.value = '';
    }

    // Update state and disable
    this.state.value = '';
    this.setState({
      isDisabled: true
    });
  }
}
