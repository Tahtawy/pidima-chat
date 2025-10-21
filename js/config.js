const CONFIG = {
  API_BASE_URL: 'https://api.pidima.ai/v1', // Future integration
  WS_URL: 'wss://api.pidima.ai/ws', // Future WebSocket URL

  // Message settings
  MAX_MESSAGE_LENGTH: 2000,
  MESSAGE_DELAY: 1500,

  // Pagination
  MESSAGES_PER_PAGE: 20,

  // Storage
  STORAGE_KEY: 'pidima_chat_history',
  THEME_KEY: 'pidima_theme',

  // Timeouts
  TYPING_TIMEOUT: 3000,
  CONNECTION_TIMEOUT: 5000,
};

const API_ENDPOINTS = {
  SEND_MESSAGE: '/chat/message',
  GET_HISTORY: '/chat/history',
  SEARCH_DOCS: '/docs/search',
};

export { CONFIG, API_ENDPOINTS };