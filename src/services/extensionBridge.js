// Extension Bridge Service - Communication between React App and Chrome Extension
class ExtensionBridge {
  constructor() {
    this.extensionId = null;
    this.isConnected = false;
    this.listeners = new Map();
    this.init();
  }

  init() {
    // Listen for messages from extension
    window.addEventListener('message', this.handleMessage.bind(this));
    console.log('Extension Bridge initialized');
  }

  handleMessage(event) {
    // Only accept messages from our extension
    if (event.source !== window) return;
    
    const message = event.data;
    if (message.source === 'kids-storybook-extension') {
      console.log('Received message from extension:', message);
      this.emit(message.action, message.data);
    }
  }

  // Send message to extension
  async sendToExtension(action, data) {
    if (!window.chrome?.runtime) {
      console.warn('Chrome extension API not available');
      return { success: false, error: 'Extension not available' };
    }

    try {
      // Post message to content script
      window.postMessage({
        source: 'kids-storybook-app',
        action,
        data
      }, '*');

      return { success: true };
    } catch (error) {
      console.error('Error sending to extension:', error);
      return { success: false, error: error.message };
    }
  }

  // Generate image with Perchance
  async generateImage(prompt, params = {}) {
    return this.sendToExtension('fillPerchanceForm', {
      prompt,
      params
    });
  }

  // Set active project in extension
  async setActiveProject(project) {
    return this.sendToExtension('setActiveProject', project);
  }

  // Register event listener
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  // Remove event listener
  off(event, callback) {
    if (!this.listeners.has(event)) return;
    const callbacks = this.listeners.get(event);
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }

  // Emit event to listeners
  emit(event, data) {
    if (!this.listeners.has(event)) return;
    this.listeners.get(event).forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in event listener:', error);
      }
    });
  }

  // Check if extension is installed
  async checkExtension() {
    // Try to send a test message
    const result = await this.sendToExtension('ping', {});
    this.isConnected = result.success;
    return this.isConnected;
  }
}

// Create singleton instance
const extensionBridge = new ExtensionBridge();

export default extensionBridge;
