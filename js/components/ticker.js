/**
 * MagnaMarkets - Crypto Ticker Component
 * ======================================
 * Modern horizontal ticker with:
 * - Smooth 60fps scrolling animation
 * - Arrow controls for speed acceleration
 * - Hover effects (slowdown + highlight)
 * - WebSocket Binance integration for live prices
 */

class CryptoTicker {
  constructor(options = {}) {
    // Configuration
    this.config = {
      containerId: options.containerId || 'ticker-items',
      baseSpeed: options.baseSpeed || 50, // seconds for full scroll
      acceleratedMultiplier: options.acceleratedMultiplier || 3,
      slowedMultiplier: options.slowedMultiplier || 2.5,
      accelerationDuration: options.accelerationDuration || 3000, // ms
      symbols: options.symbols || [
        { symbol: 'BTCUSDT', name: 'BTC', icon: '₿' },
        { symbol: 'ETHUSDT', name: 'ETH', icon: 'Ξ' },
        { symbol: 'SOLUSDT', name: 'SOL', icon: '◎' },
        { symbol: 'BNBUSDT', name: 'BNB', icon: '🔶' },
        { symbol: 'XRPUSDT', name: 'XRP', icon: '✕' },
        { symbol: 'DOGEUSDT', name: 'DOGE', icon: '🐕' },
        { symbol: 'ADAUSDT', name: 'ADA', icon: '₳' },
        { symbol: 'AVAXUSDT', name: 'AVAX', icon: '🔺' },
        { symbol: 'DOTUSDT', name: 'DOT', icon: '●' },
        { symbol: 'LINKUSDT', name: 'LINK', icon: '🔗' },
        { symbol: 'MATICUSDT', name: 'MATIC', icon: '⬡' },
        { symbol: 'SHIBUSDT', name: 'SHIB', icon: '🐶' },
      ],
      wsUrl: 'wss://stream.binance.com:9443/stream',
    };

    // State
    this.prices = {};
    this.ws = null;
    this.reconnectCount = 0;
    this.maxReconnects = 5;
    this.accelerationTimeout = null;
    this.isDestroyed = false;
    this.currentSpeed = this.config.baseSpeed;

    // DOM Elements
    this.tickerItems = document.getElementById(this.config.containerId);
    this.arrows = document.querySelectorAll('.ticker-arrow');

    if (!this.tickerItems) {
      console.warn('CryptoTicker: Container not found');
      return;
    }

    this.init();
  }

  /**
   * Initialize the ticker
   */
  init() {
    // Set initial speed CSS variable
    this.tickerItems.style.setProperty('--ticker-speed', `${this.currentSpeed}s`);
    
    // Create initial items with loading state
    this.createTickerItems();
    
    // Connect to WebSocket
    this.connectWebSocket();
    
    // Initialize arrow controls
    this.initArrowControls();
    
    // Initialize hover effects
    this.initHoverEffects();
    
    console.log('🎯 CryptoTicker initialized');
  }

  /**
   * Create ticker item elements
   */
  createTickerItems() {
    this.tickerItems.innerHTML = '';

    // Create items twice for seamless infinite loop
    const createItems = () => {
      this.config.symbols.forEach(crypto => {
        const item = document.createElement('div');
        item.className = 'ticker-item';
        item.dataset.symbol = crypto.symbol;
        item.setAttribute('role', 'listitem');
        item.innerHTML = `
          <span class="ticker-item-icon" aria-hidden="true">${crypto.icon}</span>
          <span class="ticker-item-symbol">${crypto.name}</span>
          <span class="ticker-item-price" data-price="${crypto.symbol}">$--</span>
          <span class="ticker-item-change neutral" data-change="${crypto.symbol}">
            <span class="ticker-item-arrow">--</span>
            <span class="ticker-item-percent">0.00%</span>
          </span>
        `;
        this.tickerItems.appendChild(item);
      });
    };

    // Create two sets for infinite loop
    createItems();
    createItems();
  }

  /**
   * Connect to Binance WebSocket
   */
  connectWebSocket() {
    if (this.isDestroyed) return;

    const streams = this.config.symbols
      .map(c => `${c.symbol.toLowerCase()}@ticker`)
      .join('/');
    const wsUrl = `${this.config.wsUrl}?streams=${streams}`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('🟢 CryptoTicker: Connected to Binance');
        this.reconnectCount = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const response = JSON.parse(event.data);
          if (response.data) {
            this.updatePrice(response.data);
          }
        } catch (err) {
          console.error('CryptoTicker: Error parsing message', err);
        }
      };

      this.ws.onerror = (error) => {
        console.error('CryptoTicker: WebSocket error', error);
      };

      this.ws.onclose = () => {
        console.log('🔴 CryptoTicker: Disconnected');
        this.attemptReconnect();
      };
    } catch (error) {
      console.error('CryptoTicker: Failed to connect', error);
      this.loadFallbackData();
    }
  }

  /**
   * Attempt to reconnect after disconnect
   */
  attemptReconnect() {
    if (this.isDestroyed) return;

    if (this.reconnectCount < this.maxReconnects) {
      this.reconnectCount++;
      const delay = 3000 * this.reconnectCount;
      console.log(`CryptoTicker: Reconnecting in ${delay}ms (attempt ${this.reconnectCount})`);
      setTimeout(() => this.connectWebSocket(), delay);
    } else {
      console.log('CryptoTicker: Max reconnect attempts reached, using fallback');
      this.loadFallbackData();
    }
  }

  /**
   * Update price display for a symbol
   * @param {Object} data - Ticker data from Binance
   */
  updatePrice(data) {
    const symbol = data.s;
    const price = parseFloat(data.c);
    const changePercent = parseFloat(data.P);

    // Skip if values haven't changed significantly
    const oldData = this.prices[symbol];
    if (oldData) {
      const priceChanged = Math.abs(oldData.price - price) / oldData.price > 0.0001;
      const changeChanged = Math.abs(oldData.changePercent - changePercent) > 0.01;
      if (!priceChanged && !changeChanged) return;
    }

    // Update all instances (duplicates for infinite scroll)
    const priceElements = document.querySelectorAll(`[data-price="${symbol}"]`);
    const changeElements = document.querySelectorAll(`[data-change="${symbol}"]`);

    const formattedPrice = this.formatPrice(price);
    const isPositive = changePercent >= 0;
    const changeClass = isPositive ? 'positive' : 'negative';
    const arrow = isPositive ? '▲' : '▼';
    const formattedChange = `${isPositive ? '+' : ''}${changePercent.toFixed(2)}%`;

    priceElements.forEach(el => {
      if (el.textContent !== `$${formattedPrice}`) {
        el.textContent = `$${formattedPrice}`;
      }
    });

    changeElements.forEach(el => {
      const arrowEl = el.querySelector('.ticker-item-arrow');
      const percentEl = el.querySelector('.ticker-item-percent');

      if (!el.classList.contains(changeClass)) {
        el.className = `ticker-item-change ${changeClass}`;
      }
      if (arrowEl && arrowEl.textContent !== arrow) {
        arrowEl.textContent = arrow;
      }
      if (percentEl && percentEl.textContent !== formattedChange) {
        percentEl.textContent = formattedChange;
      }
    });

    // Store price
    this.prices[symbol] = { price, changePercent };
  }

  /**
   * Format price for display
   * @param {number} price - Price to format
   * @returns {string} Formatted price
   */
  formatPrice(price) {
    if (price >= 10000) {
      return price.toLocaleString('en-US', { maximumFractionDigits: 0 });
    }
    if (price >= 100) {
      return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    if (price >= 1) {
      return price.toFixed(2);
    }
    if (price >= 0.01) {
      return price.toFixed(4);
    }
    if (price >= 0.0001) {
      return price.toFixed(6);
    }
    return price.toFixed(8);
  }

  /**
   * Load fallback static data when WebSocket fails
   */
  loadFallbackData() {
    const fallbackPrices = {
      BTCUSDT: { price: 97500, change: 2.45 },
      ETHUSDT: { price: 3450, change: 1.82 },
      SOLUSDT: { price: 195, change: 4.15 },
      BNBUSDT: { price: 685, change: 0.95 },
      XRPUSDT: { price: 2.35, change: 3.20 },
      DOGEUSDT: { price: 0.38, change: -1.45 },
      ADAUSDT: { price: 0.92, change: 1.15 },
      AVAXUSDT: { price: 42, change: 2.85 },
      DOTUSDT: { price: 7.50, change: -0.65 },
      LINKUSDT: { price: 24.50, change: 1.95 },
      MATICUSDT: { price: 0.52, change: 0.75 },
      SHIBUSDT: { price: 0.000024, change: 5.20 },
    };

    Object.entries(fallbackPrices).forEach(([symbol, data]) => {
      this.updatePrice({
        s: symbol,
        c: data.price.toString(),
        P: data.change.toString(),
      });
    });

    // Simulate random price updates
    setInterval(() => {
      Object.entries(fallbackPrices).forEach(([symbol, data]) => {
        const variation = (Math.random() - 0.5) * 0.002;
        const newPrice = data.price * (1 + variation);
        this.updatePrice({
          s: symbol,
          c: newPrice.toString(),
          P: (data.change + (Math.random() - 0.5) * 0.1).toString(),
        });
      });
    }, 5000);
  }

  /**
   * Initialize arrow controls for speed acceleration
   */
  initArrowControls() {
    this.arrows.forEach(arrow => {
      arrow.addEventListener('click', () => {
        this.accelerateTicker(arrow);
      });
      
      // Keyboard support
      arrow.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.accelerateTicker(arrow);
        }
      });
    });
  }

  /**
   * Accelerate the ticker temporarily
   * @param {HTMLElement} arrow - The clicked arrow button
   */
  accelerateTicker(arrow) {
    // Clear any existing acceleration timeout
    if (this.accelerationTimeout) {
      clearTimeout(this.accelerationTimeout);
      // Remove active state from all arrows
      this.arrows.forEach(a => a.classList.remove('active'));
    }

    // Mark arrow as active
    arrow.classList.add('active');

    // Apply acceleration
    this.tickerItems.classList.remove('slowed');
    this.tickerItems.classList.add('accelerated');

    // Visual feedback
    const direction = arrow.dataset.direction;
    if (direction === 'left') {
      this.tickerItems.style.animationDirection = 'reverse';
    } else {
      this.tickerItems.style.animationDirection = 'normal';
    }

    // Reset after duration
    this.accelerationTimeout = setTimeout(() => {
      this.tickerItems.classList.remove('accelerated');
      this.tickerItems.style.animationDirection = 'normal';
      arrow.classList.remove('active');
    }, this.config.accelerationDuration);
  }

  /**
   * Initialize hover effects for slowdown
   */
  initHoverEffects() {
    // Use event delegation for better performance
    this.tickerItems.addEventListener('mouseenter', (e) => {
      const item = e.target.closest('.ticker-item');
      if (item && !this.tickerItems.classList.contains('accelerated')) {
        this.tickerItems.classList.add('slowed');
      }
    }, true);

    this.tickerItems.addEventListener('mouseleave', (e) => {
      const item = e.target.closest('.ticker-item');
      if (item) {
        // Small delay to prevent flicker when moving between items
        setTimeout(() => {
          if (!this.tickerItems.querySelector('.ticker-item:hover')) {
            this.tickerItems.classList.remove('slowed');
          }
        }, 50);
      }
    }, true);
  }

  /**
   * Pause ticker animation
   */
  pause() {
    this.tickerItems.style.animationPlayState = 'paused';
  }

  /**
   * Resume ticker animation
   */
  resume() {
    this.tickerItems.style.animationPlayState = 'running';
  }

  /**
   * Set ticker speed
   * @param {number} seconds - Animation duration in seconds
   */
  setSpeed(seconds) {
    this.currentSpeed = seconds;
    this.tickerItems.style.setProperty('--ticker-speed', `${seconds}s`);
  }

  /**
   * Clean up and destroy the ticker
   */
  destroy() {
    this.isDestroyed = true;
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    
    if (this.accelerationTimeout) {
      clearTimeout(this.accelerationTimeout);
    }
    
    if (this.tickerItems) {
      this.tickerItems.innerHTML = '';
    }
    
    console.log('🔴 CryptoTicker destroyed');
  }
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const tickerContainer = document.getElementById('ticker-items');
  if (tickerContainer) {
    window.cryptoTicker = new CryptoTicker();
  }
});

// Export for ES modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CryptoTicker;
}
