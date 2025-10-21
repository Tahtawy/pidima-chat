export class Component {
  constructor(props = {}) {
    this.props = props;
    this.state = {};
    this.element = null;
  }

  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.update();
  }

  update() {
    if (!this.element) return;
    const newElement = this.createElement();
    this.element.replaceWith(newElement);
    this.element = newElement;
  }

  createElement() {
    const template = this.render();
    const div = document.createElement('div');
    div.innerHTML = template.trim();
    const element = div.firstChild;
    this.attachEvents(element);
    return element;
  }

  mount(container) {
    this.element = this.createElement();
    container.appendChild(this.element);
    this.onMount();
    return this.element;
  }

  unmount() {
    if (this.element) {
      this.element.remove();
      this.onUnmount();
    }
  }

  render() {
    return '<div>Override render method</div>';
  }

  attachEvents(element) {}
  onMount() {}
  onUnmount() {}
}