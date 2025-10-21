import './ChatHeader.css';
import { Component } from '@core/Component.js';

export class ChatHeader extends Component {
  constructor(props = {}) {
    super(props);
  }

  render() {
    const { title = 'Pidima Assistant', subtitle = 'AI Documentation Help' } = this.props;

    return `
      <div class="chat-header">
        <div>
          <h1 id="chat-title">${title}</h1>
          <p class="chat-header__subtitle">${subtitle}</p>
        </div>
        <button aria-label="Close chat" class="chat-close" id="chat-close">✕</button>
      </div>
    `;
  }

  attachEvents(element) {
    const closeButton = element.querySelector('#chat-close');
    if (closeButton && this.props.onClose) {
      closeButton.addEventListener('click', () => {
        this.props.onClose();
      });
    }
  }
}
