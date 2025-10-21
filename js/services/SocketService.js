// Base interface for socket services
class SocketService {
  constructor(eventBus) {
    if (new.target === SocketService) {
      throw new TypeError("Cannot construct SocketService instances directly");
    }
    this.eventBus = eventBus;
  }

  connect() {
    throw new Error("Method 'connect()' must be implemented");
  }

  disconnect() {
    throw new Error("Method 'disconnect()' must be implemented");
  }

  send(data) {
    throw new Error("Method 'send()' must be implemented");
  }
}

export default SocketService;