import './MessagesNavigationButton.css';
import { Component } from '@core/Component.js';

export class MessagesNavigationButton extends Component {
  constructor(props = {}) {
    super(props);
    this.state = {
      direction: props.direction || 'up', // 'up' or 'down'
      visible: props.visible !== undefined ? props.visible : false
    };

    // AbortController for automatic cleanup
    this.abortController = new AbortController();
  }

  render() {
    const icon = this.state.direction === 'up' ? '↑' : '↓';
    const label = this.state.direction === 'up' ? 'Go to top' : 'Go to bottom';
    const visibleClass = this.state.visible ? 'visible' : '';
    const directionClass = this.state.direction;

    return `
      <button
        class="scroll-nav-btn ${visibleClass} ${directionClass}"
        id="scroll-nav-btn"
        aria-label="${label}"
      >
        <span class="scroll-nav-btn__icon">${icon}</span>
      </button>
    `;
  }

  attachEvents(element) {
    element.addEventListener('click', () => {
      if (this.props.onClick) {
        this.props.onClick(this.state.direction);
      }
    }, { signal: this.abortController.signal });
  }

  setDirection(direction) {
    this.setState({ direction });
  }

  setVisible(visible) {
    this.setState({ visible });
  }

  onUnmount() {
    // Cleanup all event listeners automatically
    this.abortController.abort();
  }
}
