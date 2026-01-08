/**
 * MagnaMarkets - FAQ Accordion
 * ============================
 * Accessible accordion component for FAQ section.
 */

class FAQAccordion {
  /**
   * Create FAQ accordion
   * @param {string} containerId - Container element ID or selector
   * @param {Object} options - Configuration options
   */
  constructor(containerId = '.faq-list', options = {}) {
    this.container = typeof containerId === 'string' 
      ? document.querySelector(containerId)
      : containerId;

    if (!this.container) {
      console.warn('FAQAccordion: Container not found');
      return;
    }

    // Configuration
    this.config = {
      allowMultiple: options.allowMultiple ?? false, // Allow multiple items open at once
      animationDuration: options.animationDuration || 400,
      defaultOpen: options.defaultOpen ?? null, // Index of item to open by default
    };

    this.items = this.container.querySelectorAll('.faq-item');
    if (!this.items.length) {
      console.warn('FAQAccordion: No FAQ items found');
      return;
    }

    this.init();
  }

  /**
   * Initialize accordion
   */
  init() {
    this.setupAccessibility();
    this.bindEvents();

    // Open default item if specified
    if (this.config.defaultOpen !== null && this.items[this.config.defaultOpen]) {
      this.openItem(this.items[this.config.defaultOpen]);
    }
  }

  /**
   * Setup ARIA attributes for accessibility
   */
  setupAccessibility() {
    this.items.forEach((item, index) => {
      const question = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      
      if (!question || !answer) return;

      // Generate unique IDs
      const questionId = `faq-question-${index}`;
      const answerId = `faq-answer-${index}`;

      question.id = questionId;
      question.setAttribute('aria-expanded', 'false');
      question.setAttribute('aria-controls', answerId);

      answer.id = answerId;
      answer.setAttribute('role', 'region');
      answer.setAttribute('aria-labelledby', questionId);
      answer.setAttribute('aria-hidden', 'true');
    });
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    this.items.forEach(item => {
      const question = item.querySelector('.faq-question');
      if (!question) return;

      question.addEventListener('click', () => this.toggleItem(item));
      
      // Keyboard support
      question.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleItem(item);
        }
        
        // Arrow key navigation
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.focusNextItem(item);
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.focusPreviousItem(item);
        }
        if (e.key === 'Home') {
          e.preventDefault();
          this.focusFirstItem();
        }
        if (e.key === 'End') {
          e.preventDefault();
          this.focusLastItem();
        }
      });
    });
  }

  /**
   * Toggle FAQ item open/closed
   * @param {HTMLElement} item - FAQ item element
   */
  toggleItem(item) {
    const isOpen = item.classList.contains('is-open');
    
    if (isOpen) {
      this.closeItem(item);
    } else {
      // Close others if not allowing multiple
      if (!this.config.allowMultiple) {
        this.closeAllItems();
      }
      this.openItem(item);
    }
  }

  /**
   * Open FAQ item
   * @param {HTMLElement} item - FAQ item element
   */
  openItem(item) {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    const content = answer.querySelector('.faq-answer-content');
    
    if (!answer || !content) return;

    // Set max-height for animation
    answer.style.maxHeight = content.offsetHeight + 'px';
    
    // Update classes and ARIA
    item.classList.add('is-open');
    question?.setAttribute('aria-expanded', 'true');
    answer.setAttribute('aria-hidden', 'false');

    // Announce to screen readers
    Utils?.announceToScreenReader?.('Answer expanded');
  }

  /**
   * Close FAQ item
   * @param {HTMLElement} item - FAQ item element
   */
  closeItem(item) {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    
    if (!answer) return;

    // Animate closed
    answer.style.maxHeight = '0';
    
    // Update classes and ARIA
    item.classList.remove('is-open');
    question?.setAttribute('aria-expanded', 'false');
    answer.setAttribute('aria-hidden', 'true');
  }

  /**
   * Close all FAQ items
   */
  closeAllItems() {
    this.items.forEach(item => this.closeItem(item));
  }

  /**
   * Open all FAQ items
   */
  openAllItems() {
    this.items.forEach(item => this.openItem(item));
  }

  /**
   * Focus next item's question button
   * @param {HTMLElement} currentItem - Current FAQ item
   */
  focusNextItem(currentItem) {
    const currentIndex = Array.from(this.items).indexOf(currentItem);
    const nextIndex = (currentIndex + 1) % this.items.length;
    this.items[nextIndex].querySelector('.faq-question')?.focus();
  }

  /**
   * Focus previous item's question button
   * @param {HTMLElement} currentItem - Current FAQ item
   */
  focusPreviousItem(currentItem) {
    const currentIndex = Array.from(this.items).indexOf(currentItem);
    const prevIndex = currentIndex === 0 ? this.items.length - 1 : currentIndex - 1;
    this.items[prevIndex].querySelector('.faq-question')?.focus();
  }

  /**
   * Focus first item's question button
   */
  focusFirstItem() {
    this.items[0].querySelector('.faq-question')?.focus();
  }

  /**
   * Focus last item's question button
   */
  focusLastItem() {
    this.items[this.items.length - 1].querySelector('.faq-question')?.focus();
  }

  /**
   * Destroy accordion
   */
  destroy() {
    this.items.forEach(item => {
      const question = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      
      item.classList.remove('is-open');
      question?.removeAttribute('aria-expanded');
      question?.removeAttribute('aria-controls');
      answer?.removeAttribute('role');
      answer?.removeAttribute('aria-labelledby');
      answer?.removeAttribute('aria-hidden');
      answer.style.maxHeight = '';
    });
  }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
  const faqList = document.querySelector('.faq-list');
  if (faqList) {
    window.faqAccordion = new FAQAccordion('.faq-list');
  }
});

// Export for ES modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FAQAccordion;
}
