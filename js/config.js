/**
 * MagnaMarkets - Configuration
 * ============================
 * Global configuration and constants.
 */

const CONFIG = {
  // Site info
  SITE_NAME: 'MagnaMarkets',
  SITE_URL: 'https://magnamarkets.com',
  
  // API Endpoints
  API: {
    BINANCE_WS: 'wss://stream.binance.com:9443/stream',
    COINGECKO: 'https://api.coingecko.com/api/v3',
  },
  
  // Crypto symbols for ticker
  CRYPTO_SYMBOLS: [
    { symbol: 'BTCUSDT', name: 'Bitcoin', short: 'BTC', icon: '🟠', color: '#F7931A' },
    { symbol: 'ETHUSDT', name: 'Ethereum', short: 'ETH', icon: '🔷', color: '#627EEA' },
    { symbol: 'SOLUSDT', name: 'Solana', short: 'SOL', icon: '🟣', color: '#00FFA3' },
    { symbol: 'DOGEUSDT', name: 'Dogecoin', short: 'DOGE', icon: '🐕', color: '#C3A634' },
    { symbol: 'PEPEUSDT', name: 'Pepe', short: 'PEPE', icon: '🐸', color: '#3D9400' },
    { symbol: 'BNBUSDT', name: 'BNB', short: 'BNB', icon: '🔶', color: '#F3BA2F' },
    { symbol: 'XRPUSDT', name: 'XRP', short: 'XRP', icon: '⚫', color: '#23292F' },
    { symbol: 'ADAUSDT', name: 'Cardano', short: 'ADA', icon: '🔵', color: '#0033AD' },
    { symbol: 'AVAXUSDT', name: 'Avalanche', short: 'AVAX', icon: '🔺', color: '#E84142' },
    { symbol: 'LINKUSDT', name: 'Chainlink', short: 'LINK', icon: '🔗', color: '#2A5ADA' },
  ],
  
  // Animation settings
  ANIMATION: {
    SCROLL_OFFSET: 100,
    DURATION: {
      FAST: 150,
      BASE: 300,
      SLOW: 600,
    },
    EASING: {
      DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
      SPRING: 'cubic-bezier(0.16, 1, 0.3, 1)',
      BOUNCE: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    },
  },
  
  // Responsive breakpoints
  BREAKPOINTS: {
    SM: 640,
    MD: 768,
    LG: 1024,
    XL: 1280,
    XXL: 1536,
  },
  
  // WebSocket settings
  WEBSOCKET: {
    RECONNECT_ATTEMPTS: 5,
    RECONNECT_DELAY: 3000,
  },
  
  // ASCII Background settings
  ASCII: {
    CHARS: '.·:+*#@',
    PARTICLE_COUNT: 150,
    SPEED_MIN: 0.3,
    SPEED_MAX: 1.2,
    OPACITY_MIN: 0.1,
    OPACITY_MAX: 0.6,
  },
  
  // Testimonials slider
  SLIDER: {
    AUTO_PLAY: true,
    AUTO_PLAY_INTERVAL: 5000,
    TRANSITION_DURATION: 500,
  },
};

// Freeze config to prevent modifications
Object.freeze(CONFIG);
Object.freeze(CONFIG.API);
Object.freeze(CONFIG.ANIMATION);
Object.freeze(CONFIG.ANIMATION.DURATION);
Object.freeze(CONFIG.ANIMATION.EASING);
Object.freeze(CONFIG.BREAKPOINTS);
Object.freeze(CONFIG.WEBSOCKET);
Object.freeze(CONFIG.ASCII);
Object.freeze(CONFIG.SLIDER);

// Export for ES modules (if using bundler)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
