/**
 * MagnaMarkets - Main Application Entry Point
 * ============================================
 * Initializes all components and manages global functionality.
 * 
 * Dependencies (load in order):
 * 1. config.js - Global configuration
 * 2. utils.js - Utility functions
 * 3. components/*.js - UI components
 * 4. sections/*.js - Section-specific code
 * 5. app.js (this file) - Main initialization
 */

class MagnaMarketsApp {
  constructor() {
    this.isInitialized = false;
    this.components = {};
  }

  /**
   * Initialize the application
   */
  init() {
    if (this.isInitialized) return;

    console.log('🚀 MagnaMarkets: Initializing...');
    const startTime = performance.now();

    // Core functionality
    this.initNavigation();
    this.initSmoothScroll();
    this.initScrollAnimations();
    this.initLazyLoading();

    // Components (auto-initialized by their own files, but we track them)
    this.trackComponents();

    // Performance optimizations
    this.initPerformanceOptimizations();

    // Mark as initialized
    this.isInitialized = true;
    document.body.classList.add('is-loaded');

    const endTime = performance.now();
    console.log(`✅ MagnaMarkets: Initialized in ${(endTime - startTime).toFixed(2)}ms`);
    console.log('📊 Modern Prop Trading — Since 2015');
  }

  /**
   * Initialize navigation functionality
   */
  initNavigation() {
    // Support both new and legacy navigation
    const header = document.querySelector('.site-header') || document.querySelector('[data-header]');
    const menuToggle = document.querySelector('.mobile-menu-toggle') || document.querySelector('[data-menu-toggle]');
    const mobileMenu = document.querySelector('.mobile-menu') || document.querySelector('[data-mobile-menu]');
    
    // Legacy support
    const legacyNav = document.querySelector('.nav');
    const legacyNavIsland = document.querySelector('.nav__island');
    const legacyNavToggle = document.querySelector('.nav__toggle');

    // Scroll behavior - add shadow/background when scrolled
    let lastScrollY = 0;
    const scrollHandler = Utils?.throttle?.(() => {
      const scrollY = window.pageYOffset;
      
      // New navigation
      if (header) {
        if (scrollY > 50) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      }
      
      // Legacy navigation
      if (legacyNav) {
        if (scrollY > 50) {
          legacyNav.classList.add('is-scrolled');
        } else {
          legacyNav.classList.remove('is-scrolled');
        }
      }
      
      lastScrollY = scrollY;
    }, 50) || (() => {});

    window.addEventListener('scroll', scrollHandler, { passive: true });
    
    // Trigger initial check
    scrollHandler();

    // Mobile menu toggle - New navigation
    if (menuToggle && mobileMenu) {
      menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        mobileMenu.classList.toggle('active');
        mobileMenu.setAttribute('aria-hidden', isExpanded);
        
        // Prevent body scroll when menu is open
        document.body.style.overflow = isExpanded ? '' : 'hidden';
        
        // Announce to screen readers
        Utils?.announceToScreenReader?.(isExpanded ? 'Menu closed' : 'Menu opened');
      });

      // Close menu when clicking a link
      mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          menuToggle.setAttribute('aria-expanded', 'false');
          mobileMenu.classList.remove('active');
          mobileMenu.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
        });
      });
    }

    // Legacy mobile menu toggle
    if (legacyNavToggle && legacyNavIsland) {
      legacyNavToggle.addEventListener('click', () => {
        const isOpen = legacyNavIsland.classList.contains('is-open');
        legacyNavIsland.classList.toggle('is-open');
        legacyNavToggle.classList.toggle('is-active');
        legacyNavToggle.setAttribute('aria-expanded', !isOpen);
      });
    }

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        // New navigation
        if (mobileMenu?.classList.contains('active')) {
          menuToggle?.setAttribute('aria-expanded', 'false');
          mobileMenu.classList.remove('active');
          document.body.style.overflow = '';
          menuToggle?.focus();
        }
        // Legacy navigation
        if (legacyNavIsland?.classList.contains('is-open')) {
          legacyNavIsland.classList.remove('is-open');
          legacyNavToggle?.classList.remove('is-active');
          legacyNavToggle?.focus();
        }
      }
    });

    // Active link highlighting
    this.initActiveLinks();
  }

  /**
   * Highlight active navigation link based on scroll position
   */
  initActiveLinks() {
    const sections = document.querySelectorAll('section[id]');
    // Support both new and legacy navigation link classes
    const navLinks = document.querySelectorAll('.nav-link, .nav__link');

    if (!sections.length || !navLinks.length) return;

    const observerOptions = {
      rootMargin: '-20% 0px -80% 0px',
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            const isActive = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', isActive);
            link.classList.toggle('is-active', isActive);
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
  }

  /**
   * Initialize smooth scrolling for anchor links
   */
  initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (href === '#') return;

        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          Utils?.scrollTo?.(target, 100) || target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  /**
   * Initialize scroll-triggered animations
   */
  initScrollAnimations() {
    Utils?.initScrollAnimations?.();

    // Additional: Stagger animations for grids
    const staggerElements = document.querySelectorAll('[data-animate-stagger]');
    staggerElements.forEach(container => {
      const children = container.children;
      Array.from(children).forEach((child, index) => {
        child.style.transitionDelay = `${index * 50}ms`;
      });
    });
  }

  /**
   * Initialize lazy loading for images
   */
  initLazyLoading() {
    Utils?.lazyLoadImages?.();
  }

  /**
   * Track initialized components
   */
  trackComponents() {
    // These are auto-initialized by their own files
    this.components = {
      cryptoTicker: window.cryptoTicker,
      asciiBackground: window.asciiBackground,
      testimonialsSlider: window.testimonialsSlider,
      faqAccordion: window.faqAccordion,
      heroInteractions: window.heroInteractions,
    };

    // Log initialized components
    const initializedCount = Object.values(this.components).filter(Boolean).length;
    console.log(`📦 ${initializedCount} components initialized`);
  }

  /**
   * Initialize performance optimizations
   */
  initPerformanceOptimizations() {
    // Pause animations when tab is not visible
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.components.asciiBackground?.pause?.();
        this.components.cryptoTicker?.pause?.();
      } else {
        this.components.asciiBackground?.resume?.();
        this.components.cryptoTicker?.resume?.();
      }
    });

    // Report Web Vitals (if available)
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'largest-contentful-paint') {
              console.log(`📊 LCP: ${entry.startTime.toFixed(0)}ms`);
            }
          }
        });
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        // Silently fail if not supported
      }
    }
  }

  /**
   * Clean up all components
   */
  destroy() {
    Object.values(this.components).forEach(component => {
      component?.destroy?.();
    });
    this.isInitialized = false;
    document.body.classList.remove('is-loaded');
  }
}

// Create and initialize app
const app = new MagnaMarketsApp();

// Initialize on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => app.init());
} else {
  app.init();
}

// Expose to global scope
window.MagnaMarketsApp = app;

// Export for ES modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MagnaMarketsApp;
}
