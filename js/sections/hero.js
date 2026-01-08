/**
 * MagnaMarkets - Hero Section Interactions
 * =========================================
 * 3D parallax effect for dashboard and other hero interactions.
 */

class HeroInteractions {
  /**
   * Create hero interactions
   * @param {Object} options - Configuration options
   */
  constructor(options = {}) {
    this.heroVisual = document.querySelector('.hero-visual');
    this.dashboardFrame = document.querySelector('.dashboard-frame');
    
    if (!this.heroVisual || !this.dashboardFrame) {
      return;
    }

    // Configuration
    this.config = {
      maxRotateX: options.maxRotateX || 10,
      maxRotateY: options.maxRotateY || 12,
      enabled: options.enabled ?? true,
      mobileDisabled: options.mobileDisabled ?? true,
    };

    // State
    this.isEnabled = this.config.enabled && this.shouldEnableParallax();

    if (this.isEnabled) {
      this.init();
    }
  }

  /**
   * Check if parallax should be enabled
   * @returns {boolean} True if should enable
   */
  shouldEnableParallax() {
    if (this.config.mobileDisabled && window.innerWidth <= 1024) {
      return false;
    }
    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  }

  /**
   * Initialize interactions
   */
  init() {
    this.bindEvents();
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Use CSS transitions only - no requestAnimationFrame to avoid ticker conflicts
    this.dashboardFrame.style.transition = 'transform 0.2s ease-out, box-shadow 0.4s ease';
    
    // Event handlers
    this.mouseMoveHandler = (e) => this.onMouseMove(e);
    this.mouseLeaveHandler = () => this.onMouseLeave();
    
    this.heroVisual.addEventListener('mousemove', this.mouseMoveHandler);
    this.heroVisual.addEventListener('mouseleave', this.mouseLeaveHandler);

    // Handle resize
    this.resizeHandler = Utils?.debounce?.(() => this.onResize(), 200) || 
                         (() => this.onResize());
    window.addEventListener('resize', this.resizeHandler);
  }

  /**
   * Handle mouse move for 3D parallax
   * @param {MouseEvent} e - Mouse event
   */
  onMouseMove(e) {
    if (!this.isEnabled) return;

    const rect = this.heroVisual.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * this.config.maxRotateY;
    const rotateX = (0.5 - y) * this.config.maxRotateX;

    this.dashboardFrame.style.transform = `
      perspective(1000px)
      rotateX(${rotateX}deg) 
      rotateY(${rotateY}deg)
      translateY(-6px)
      scale(1.01)
    `;
  }

  /**
   * Handle mouse leave - reset transform
   */
  onMouseLeave() {
    this.dashboardFrame.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
  }

  /**
   * Handle window resize
   */
  onResize() {
    const shouldEnable = this.shouldEnableParallax();
    
    if (shouldEnable !== this.isEnabled) {
      this.isEnabled = shouldEnable;
      if (!this.isEnabled) {
        this.onMouseLeave();
      }
    }
  }

  /**
   * Enable parallax effect
   */
  enable() {
    this.isEnabled = true;
  }

  /**
   * Disable parallax effect
   */
  disable() {
    this.isEnabled = false;
    this.onMouseLeave();
  }

  /**
   * Clean up
   */
  destroy() {
    if (this.heroVisual) {
      this.heroVisual.removeEventListener('mousemove', this.mouseMoveHandler);
      this.heroVisual.removeEventListener('mouseleave', this.mouseLeaveHandler);
    }
    window.removeEventListener('resize', this.resizeHandler);
    this.onMouseLeave();
  }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
  window.heroInteractions = new HeroInteractions();
});

// Export for ES modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HeroInteractions;
}
