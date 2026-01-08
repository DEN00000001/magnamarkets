/**
 * MagnaMarkets - Testimonials Slider Component
 * =============================================
 * Responsive carousel/slider for testimonials.
 */

class TestimonialsSlider {
  /**
   * Create a testimonials slider
   * @param {string} containerId - Container element ID
   * @param {Object} options - Configuration options
   */
  constructor(containerId = 'testimonials-slider', options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      // Try finding by class
      this.container = document.querySelector('.testimonials-slider');
    }
    if (!this.container) {
      console.warn('TestimonialsSlider: Container not found');
      return;
    }

    this.track = this.container.querySelector('.testimonials-track');
    this.slides = this.container.querySelectorAll('.testimonials-slide');
    this.prevBtn = this.container.querySelector('[data-slider-prev]');
    this.nextBtn = this.container.querySelector('[data-slider-next]');
    this.dotsContainer = this.container.querySelector('.slider-dots');

    if (!this.track || !this.slides.length) {
      console.warn('TestimonialsSlider: Track or slides not found');
      return;
    }

    // Configuration
    this.config = {
      autoPlay: options.autoPlay ?? CONFIG?.SLIDER?.AUTO_PLAY ?? true,
      autoPlayInterval: options.autoPlayInterval || CONFIG?.SLIDER?.AUTO_PLAY_INTERVAL || 5000,
      transitionDuration: options.transitionDuration || CONFIG?.SLIDER?.TRANSITION_DURATION || 500,
      slidesPerView: options.slidesPerView || this.getSlidesPerView(),
      gap: options.gap || 24,
    };

    // State
    this.currentIndex = 0;
    this.totalSlides = this.slides.length;
    this.maxIndex = Math.max(0, this.totalSlides - this.config.slidesPerView);
    this.autoPlayTimer = null;
    this.isAnimating = false;
    this.touchStartX = 0;
    this.touchEndX = 0;

    this.init();
  }

  /**
   * Initialize slider
   */
  init() {
    this.createDots();
    this.bindEvents();
    this.updateSlider();
    
    if (this.config.autoPlay) {
      this.startAutoPlay();
    }
  }

  /**
   * Get slides per view based on viewport
   * @returns {number} Number of slides to show
   */
  getSlidesPerView() {
    const width = window.innerWidth;
    if (width < 640) return 1;
    if (width < 1024) return 2;
    return 3;
  }

  /**
   * Create navigation dots
   */
  createDots() {
    if (!this.dotsContainer) return;

    this.dotsContainer.innerHTML = '';
    const dotCount = this.maxIndex + 1;

    for (let i = 0; i < dotCount; i++) {
      const dot = document.createElement('button');
      dot.className = 'slider-dot';
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.dataset.index = i;
      if (i === 0) dot.classList.add('is-active');
      this.dotsContainer.appendChild(dot);
    }
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Navigation buttons
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => this.prev());
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => this.next());
    }

    // Dots
    if (this.dotsContainer) {
      this.dotsContainer.addEventListener('click', (e) => {
        const dot = e.target.closest('.slider-dot');
        if (dot) {
          this.goTo(parseInt(dot.dataset.index, 10));
        }
      });
    }

    // Touch events
    this.track.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: true });
    this.track.addEventListener('touchend', (e) => this.onTouchEnd(e), { passive: true });

    // Pause on hover
    this.container.addEventListener('mouseenter', () => this.stopAutoPlay());
    this.container.addEventListener('mouseleave', () => {
      if (this.config.autoPlay) this.startAutoPlay();
    });

    // Handle resize
    const resizeHandler = Utils?.debounce?.(() => this.onResize(), 200) || 
                          (() => this.onResize());
    window.addEventListener('resize', resizeHandler);

    // Keyboard navigation
    this.container.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') this.prev();
      if (e.key === 'ArrowRight') this.next();
    });
  }

  /**
   * Handle touch start
   * @param {TouchEvent} e - Touch event
   */
  onTouchStart(e) {
    this.touchStartX = e.touches[0].clientX;
  }

  /**
   * Handle touch end
   * @param {TouchEvent} e - Touch event
   */
  onTouchEnd(e) {
    this.touchEndX = e.changedTouches[0].clientX;
    const diff = this.touchStartX - this.touchEndX;
    const threshold = 50;

    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        this.next();
      } else {
        this.prev();
      }
    }
  }

  /**
   * Handle window resize
   */
  onResize() {
    const newSlidesPerView = this.getSlidesPerView();
    if (newSlidesPerView !== this.config.slidesPerView) {
      this.config.slidesPerView = newSlidesPerView;
      this.maxIndex = Math.max(0, this.totalSlides - this.config.slidesPerView);
      this.currentIndex = Math.min(this.currentIndex, this.maxIndex);
      this.createDots();
      this.updateSlider();
    }
  }

  /**
   * Go to previous slide
   */
  prev() {
    if (this.isAnimating) return;
    this.goTo(this.currentIndex > 0 ? this.currentIndex - 1 : this.maxIndex);
  }

  /**
   * Go to next slide
   */
  next() {
    if (this.isAnimating) return;
    this.goTo(this.currentIndex < this.maxIndex ? this.currentIndex + 1 : 0);
  }

  /**
   * Go to specific slide
   * @param {number} index - Slide index
   */
  goTo(index) {
    if (this.isAnimating || index === this.currentIndex) return;
    
    this.isAnimating = true;
    this.currentIndex = Math.max(0, Math.min(index, this.maxIndex));
    this.updateSlider();

    setTimeout(() => {
      this.isAnimating = false;
    }, this.config.transitionDuration);

    // Reset autoplay timer
    if (this.config.autoPlay) {
      this.stopAutoPlay();
      this.startAutoPlay();
    }
  }

  /**
   * Update slider position and UI
   */
  updateSlider() {
    // Calculate offset
    const slideWidth = this.slides[0].offsetWidth;
    const offset = -(this.currentIndex * (slideWidth + this.config.gap));
    
    this.track.style.transform = `translateX(${offset}px)`;
    this.track.style.transition = `transform ${this.config.transitionDuration}ms ease-out`;

    // Update dots
    if (this.dotsContainer) {
      const dots = this.dotsContainer.querySelectorAll('.slider-dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === this.currentIndex);
      });
    }

    // Update buttons
    if (this.prevBtn) {
      this.prevBtn.disabled = this.currentIndex === 0;
    }
    if (this.nextBtn) {
      this.nextBtn.disabled = this.currentIndex === this.maxIndex;
    }

    // Announce to screen readers
    Utils?.announceToScreenReader?.(`Showing testimonial ${this.currentIndex + 1} of ${this.maxIndex + 1}`);
  }

  /**
   * Start auto-play
   */
  startAutoPlay() {
    this.stopAutoPlay();
    this.autoPlayTimer = setInterval(() => this.next(), this.config.autoPlayInterval);
  }

  /**
   * Stop auto-play
   */
  stopAutoPlay() {
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
  }

  /**
   * Destroy slider
   */
  destroy() {
    this.stopAutoPlay();
    this.track.style.transform = '';
    this.track.style.transition = '';
    if (this.dotsContainer) {
      this.dotsContainer.innerHTML = '';
    }
  }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
  const slider = document.querySelector('.testimonials-slider');
  if (slider) {
    window.testimonialsSlider = new TestimonialsSlider();
  }
});

// Export for ES modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TestimonialsSlider;
}
