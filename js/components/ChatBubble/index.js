import './ChatBubble.css';
import { Component } from '@core/Component.js';

export class ChatBubble extends Component {
  constructor(props = {}) {
    super(props);
    this.state = {
      hidden: false
    };
  }

  render() {
    const hiddenAttr = this.state.hidden ? 'data-hidden="true"' : '';
    return `
      <button
        aria-label="Toggle chat"
        class="chat-bubble"
        id="chat-toggle"
        ${hiddenAttr}
      >
        <span class="chat-bubble__icon">💬</span>
      </button>
    `;
  }

  attachEvents(element) {
    element.addEventListener('click', () => {
      if (this.props.onToggle) {
        this.props.onToggle();
      }
    });
  }

  setHidden(hidden) {
    this.setState({ hidden });
  }
}
