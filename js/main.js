/**
 * MagnaMarkets - Main JavaScript
 * Modern Prop Trading — Since 2015
 * 
 * Features:
 * - Crypto Ticker (Binance WebSocket)
 * - Navigation functionality
 * - Scroll animations (Intersection Observer)
 * - Testimonials slider
 * - FAQ accordion
 * - Smooth scrolling
 * - Button loading states
 */

// ===========================================
// CRYPTO TICKER - Real-time Binance Prices
// ===========================================

const cryptoConfig = {
    cryptos: [
        { symbol: 'BTCUSDT', name: 'Bitcoin', short: 'BTC', iconClass: 'btc', color: '#F7931A' },
        { symbol: 'ETHUSDT', name: 'Ethereum', short: 'ETH', iconClass: 'eth', color: '#627EEA' },
        { symbol: 'SOLUSDT', name: 'Solana', short: 'SOL', iconClass: 'sol', color: '#14F195' },
        { symbol: 'DOGEUSDT', name: 'Dogecoin', short: 'DOGE', iconClass: 'doge', color: '#C3A634' },
        { symbol: 'PEPEUSDT', name: 'Pepe', short: 'PEPE', iconClass: 'pepe', color: '#3D9400' },
        { symbol: 'BNBUSDT', name: 'BNB', short: 'BNB', iconClass: 'bnb', color: '#F3BA2F' },
        { symbol: 'XRPUSDT', name: 'XRP', short: 'XRP', iconClass: 'xrp', color: '#23292F' },
        { symbol: 'ADAUSDT', name: 'Cardano', short: 'ADA', iconClass: 'ada', color: '#0033AD' },
        { symbol: 'AVAXUSDT', name: 'Avalanche', short: 'AVAX', iconClass: 'avax', color: '#E84142' },
        { symbol: 'LINKUSDT', name: 'Chainlink', short: 'LINK', iconClass: 'link', color: '#2A5ADA' },
    ]
};

class CryptoTicker {
    constructor() {
        this.tickerTrack = document.getElementById('ticker-track');
        this.prices = {};
        this.ws = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        
        if (!this.tickerTrack) return;
        
        this.init();
    }
    
    init() {
        this.createTickerItems();
        this.connectWebSocket();
    }
    
    createTickerItems() {
        this.tickerTrack.innerHTML = '';
        
        const createItems = () => {
            cryptoConfig.cryptos.forEach(crypto => {
                const item = document.createElement('div');
                item.className = 'ticker__item';
                item.dataset.symbol = crypto.symbol;
                item.innerHTML = `
                    <span class="ticker__icon ticker__icon--${crypto.iconClass}" style="background-color: ${crypto.color}20; border-color: ${crypto.color}40;">
                        <img src="https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/${crypto.iconClass}.svg" 
                             alt="${crypto.short}" 
                             class="ticker__icon-img"
                             onerror="this.parentElement.innerHTML='<span class=\\'ticker__icon-fallback\\'>${crypto.short}</span>'">
                    </span>
                    <div class="ticker__info">
                        <span class="ticker__symbol">${crypto.name}</span>
                        <span class="ticker__price" data-price="${crypto.symbol}">--</span>
                        <span class="ticker__change negative" data-change="${crypto.symbol}">
                            <span class="ticker__change-amount">0.00</span>
                            <span class="ticker__change-percent">(0.00%)</span>
                        </span>
                    </div>
                `;
                this.tickerTrack.appendChild(item);
            });
        };
        
        createItems();
        createItems();
    }
    
    connectWebSocket() {
        const streams = cryptoConfig.cryptos.map(c => `${c.symbol.toLowerCase()}@ticker`).join('/');
        const wsUrl = `wss://stream.binance.com:9443/stream?streams=${streams}`;
        
        try {
            this.ws = new WebSocket(wsUrl);
            
            this.ws.onopen = () => {
                console.log('🟢 Crypto Ticker connected to Binance');
                this.reconnectAttempts = 0;
            };
            
            this.ws.onmessage = (event) => {
                const response = JSON.parse(event.data);
                if (response.data) {
                    this.updatePrice(response.data);
                }
            };
            
            this.ws.onerror = (error) => {
                console.error('Ticker WebSocket error:', error);
            };
            
            this.ws.onclose = () => {
                console.log('🔴 Crypto Ticker disconnected');
                this.attemptReconnect();
            };
        } catch (error) {
            console.error('Failed to connect to Binance:', error);
            this.loadFallbackData();
        }
    }
    
    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
            setTimeout(() => this.connectWebSocket(), 3000 * this.reconnectAttempts);
        } else {
            console.log('Max reconnect attempts reached. Using fallback data.');
            this.loadFallbackData();
        }
    }
    
    updatePrice(data) {
        const symbol = data.s;
        const price = parseFloat(data.c);
        const changePercent = parseFloat(data.P);
        const changeAmount = parseFloat(data.p);
        
        // Skip if values haven't changed significantly
        const oldData = this.prices[symbol];
        if (oldData) {
            const priceChanged = Math.abs(oldData.price - price) / oldData.price > 0.0001;
            const changeChanged = Math.abs(oldData.changePercent - changePercent) > 0.01;
            if (!priceChanged && !changeChanged) return;
        }
        
        const priceElements = document.querySelectorAll(`[data-price="${symbol}"]`);
        const changeElements = document.querySelectorAll(`[data-change="${symbol}"]`);
        
        const formattedPrice = this.formatPrice(price);
        const isPositive = changePercent >= 0;
        const changeClass = isPositive ? 'positive' : 'negative';
        
        priceElements.forEach(el => {
            if (el.textContent !== formattedPrice) {
                el.textContent = formattedPrice;
            }
        });
        
        const formattedAmount = `${this.formatChangeAmount(changeAmount)}`;
        const formattedPercent = `(${isPositive ? '+' : ''}${changePercent.toFixed(2)}%)`;
        
        changeElements.forEach(el => {
            const amountEl = el.querySelector('.ticker__change-amount');
            const percentEl = el.querySelector('.ticker__change-percent');
            
            if (!el.classList.contains(changeClass)) {
                el.className = `ticker__change ${changeClass}`;
            }
            if (amountEl && amountEl.textContent !== formattedAmount) {
                amountEl.textContent = formattedAmount;
            }
            if (percentEl && percentEl.textContent !== formattedPercent) {
                percentEl.textContent = formattedPercent;
            }
        });
        
        this.prices[symbol] = { price, changePercent, changeAmount };
    }
    
    formatChangeAmount(amount) {
        const absAmount = Math.abs(amount);
        if (absAmount >= 1) {
            return amount.toFixed(2);
        } else if (absAmount >= 0.0001) {
            return amount.toFixed(4);
        } else {
            return amount.toFixed(8);
        }
    }
    
    formatPrice(price) {
        if (price >= 1000) {
            return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        } else if (price >= 1) {
            return price.toFixed(2);
        } else if (price >= 0.0001) {
            return price.toFixed(4);
        } else {
            return price.toFixed(8);
        }
    }
    
    loadFallbackData() {
        const fallbackPrices = {
            'BTCUSDT': { price: 97500, change: 2.45 },
            'ETHUSDT': { price: 3450, change: 1.82 },
            'SOLUSDT': { price: 195, change: 4.15 },
            'DOGEUSDT': { price: 0.38, change: -1.45 },
            'PEPEUSDT': { price: 0.000018, change: 5.50 },
            'BNBUSDT': { price: 685, change: 0.95 },
            'XRPUSDT': { price: 2.35, change: 3.20 },
            'ADAUSDT': { price: 0.92, change: 1.15 },
            'AVAXUSDT': { price: 42, change: 2.85 },
            'LINKUSDT': { price: 24.50, change: 1.95 },
        };
        
        Object.entries(fallbackPrices).forEach(([symbol, data]) => {
            this.updatePrice({
                s: symbol,
                c: data.price.toString(),
                P: data.change.toString(),
                p: (data.price * data.change / 100).toString()
            });
        });
    }
    
    destroy() {
        if (this.ws) {
            this.ws.close();
        }
    }
}

// Initialize ticker
let cryptoTicker;

// ===========================================
// NAVIGATION
// ===========================================

// Support both new and legacy navigation
const navbar = document.getElementById('navbar');
const siteHeader = document.getElementById('site-header') || document.querySelector('.site-header');
const navToggle = document.getElementById('nav-toggle');
const mobileMenuToggle = document.getElementById('mobile-menu-toggle') || document.querySelector('.mobile-menu-toggle');
const navMenu = document.getElementById('nav-menu');
const mobileMenu = document.getElementById('mobile-menu') || document.querySelector('.mobile-menu');

// Scroll detection for sticky nav
let lastScrollY = 0;
let ticking = false;

function updateNavbar() {
    const scrollY = window.scrollY;
    
    // New navigation (full-width)
    if (siteHeader) {
        if (scrollY > 50) {
            siteHeader.classList.add('scrolled');
        } else {
            siteHeader.classList.remove('scrolled');
        }
    }
    
    // Legacy navigation (floating island)
    if (navbar) {
        if (scrollY > 50) {
            navbar.classList.add('nav--scrolled');
        } else {
            navbar.classList.remove('nav--scrolled');
        }
    }
    
    lastScrollY = scrollY;
    ticking = false;
}

window.addEventListener('scroll', () => {
    if (!ticking) {
        requestAnimationFrame(updateNavbar);
        ticking = true;
    }
});

// Mobile menu toggle - New navigation (full-width)
if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener('click', () => {
        const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
        
        mobileMenuToggle.setAttribute('aria-expanded', !isExpanded);
        mobileMenu.classList.toggle('active');
        mobileMenu.setAttribute('aria-hidden', isExpanded);
        document.body.style.overflow = isExpanded ? '' : 'hidden';
    });
    
    // Close menu when clicking a link
    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
            mobileMenu.classList.remove('active');
            mobileMenu.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        });
    });
}

// Mobile menu toggle - Legacy navigation
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu?.classList.toggle('active');
        document.body.style.overflow = navMenu?.classList.contains('active') ? 'hidden' : '';
    });
}

// Close menu on link click
document.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
        if (navToggle) navToggle.classList.remove('active');
        if (navMenu) navMenu.classList.remove('active');
        document.body.style.overflow = '';
    });
});

// ===========================================
// SMOOTH SCROLLING
// ===========================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const navHeight = navbar ? navbar.offsetHeight : 0;
            const targetPosition = targetElement.offsetTop - navHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ===========================================
// SCROLL ANIMATIONS (Intersection Observer)
// ===========================================

const observerOptions = {
    root: null,
    rootMargin: '0px 0px -100px 0px',
    threshold: 0.1
};

const observerCallback = (entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('aos-animate');
        }
    });
};

const scrollObserver = new IntersectionObserver(observerCallback, observerOptions);

// Observe all elements with data-aos attribute
document.querySelectorAll('[data-aos]').forEach(el => {
    scrollObserver.observe(el);
});

// ===========================================
// PERFORMANCE MANAGER - WILL-CHANGE DYNAMIQUE
// ===========================================

class PerformanceManager {
    constructor() {
        this.activeAnimations = new Set();
        this.fps = 60;
        this.lastTime = performance.now();
        this.frames = 0;
        this.init();
    }
    
    init() {
        this.handleFeatureCards();
        this.handleDashboard();
        this.monitorFPS();
    }
    
    // Feature Cards : Ajouter will-change AU HOVER uniquement
    handleFeatureCards() {
        const cards = document.querySelectorAll('.feature-card-enhanced');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.willChange = 'transform';
                this.activeAnimations.add(card);
            });
            
            card.addEventListener('mouseleave', () => {
                // Cleanup après transition (300ms)
                setTimeout(() => {
                    card.style.willChange = 'auto';
                    this.activeAnimations.delete(card);
                }, 300);
            });
        });
    }
    
    // Dashboard parallax optimization
    handleDashboard() {
        const dashboard = document.querySelector('.dashboard-frame');
        const heroVisual = document.querySelector('.hero-visual');
        
        if (dashboard && heroVisual) {
            heroVisual.addEventListener('mouseenter', () => {
                dashboard.style.willChange = 'transform';
            });
            
            heroVisual.addEventListener('mouseleave', () => {
                setTimeout(() => {
                    dashboard.style.willChange = 'auto';
                }, 300);
            });
        }
    }
    
    // Monitor FPS et réduire effets si < 30 FPS
    monitorFPS() {
        const checkFPS = () => {
            this.frames++;
            const currentTime = performance.now();
            
            if (currentTime >= this.lastTime + 1000) {
                this.fps = Math.round((this.frames * 1000) / (currentTime - this.lastTime));
                this.frames = 0;
                this.lastTime = currentTime;
                
                // Si FPS < 30, activer mode performance
                if (this.fps < 30) {
                    this.enablePerformanceMode();
                }
            }
            
            requestAnimationFrame(checkFPS);
        };
        
        requestAnimationFrame(checkFPS);
    }
    
    enablePerformanceMode() {
        if (!document.body.classList.contains('performance-mode')) {
            console.warn('⚠️ Low FPS detected:', this.fps, '- Enabling performance mode');
            document.body.classList.add('performance-mode');
        }
    }
}

// Initialize Performance Manager
const performanceManager = new PerformanceManager();

// ===========================================
// SCROLL ANIMATIONS - OPTIMIZED
// ===========================================

const scrollAnimationObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            
            // Add will-change just before animation
            el.style.willChange = 'opacity, transform';
            
            // Trigger animation
            requestAnimationFrame(() => {
                el.classList.add('animated');
            });
            
            // Cleanup after animation completes
            setTimeout(() => {
                el.style.willChange = 'auto';
            }, 500);
            
            scrollAnimationObserver.unobserve(el);
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

document.querySelectorAll('[data-animate]').forEach(el => {
    scrollAnimationObserver.observe(el);
});

// ===========================================
// TESTIMONIALS SLIDER
// ===========================================

class TestimonialsSlider {
    constructor() {
        this.track = document.querySelector('.testimonials__track');
        this.cards = document.querySelectorAll('.testimonial-card');
        this.dotsContainer = document.getElementById('testimonial-dots');
        this.prevBtn = document.getElementById('prev-testimonial');
        this.nextBtn = document.getElementById('next-testimonial');
        
        if (!this.track || !this.cards.length) return;
        
        this.currentIndex = 0;
        this.cardWidth = 0;
        this.gap = 24; // var(--space-6) = 1.5rem = 24px
        this.autoPlayInterval = null;
        this.visibleCards = this.getVisibleCards();
        
        this.init();
    }
    
    getVisibleCards() {
        const width = window.innerWidth;
        if (width <= 640) return 1;
        if (width <= 1024) return 2;
        return 3;
    }
    
    init() {
        this.calculateDimensions();
        this.createDots();
        this.bindEvents();
        this.startAutoPlay();
        this.updateSlider();
    }
    
    calculateDimensions() {
        if (this.cards.length > 0) {
            this.cardWidth = this.cards[0].offsetWidth;
        }
    }
    
    createDots() {
        if (!this.dotsContainer) return;
        
        const totalDots = Math.ceil(this.cards.length / this.visibleCards);
        this.dotsContainer.innerHTML = '';
        
        for (let i = 0; i < totalDots; i++) {
            const dot = document.createElement('span');
            dot.classList.add('dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => this.goToSlide(i * this.visibleCards));
            this.dotsContainer.appendChild(dot);
        }
    }
    
    bindEvents() {
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prev());
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.next());
        }
        
        // Pause on hover
        this.track.addEventListener('mouseenter', () => this.stopAutoPlay());
        this.track.addEventListener('mouseleave', () => this.startAutoPlay());
        
        // Touch/swipe support
        let startX = 0;
        let isDragging = false;
        
        this.track.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isDragging = true;
        });
        
        this.track.addEventListener('touchend', (e) => {
            if (!isDragging) return;
            const endX = e.changedTouches[0].clientX;
            const diff = startX - endX;
            
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
            isDragging = false;
        });
        
        // Recalculate on resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.visibleCards = this.getVisibleCards();
                this.calculateDimensions();
                this.createDots();
                this.updateSlider();
            }, 250);
        });
    }
    
    prev() {
        this.currentIndex = Math.max(0, this.currentIndex - this.visibleCards);
        this.updateSlider();
    }
    
    next() {
        const maxIndex = this.cards.length - this.visibleCards;
        this.currentIndex = Math.min(maxIndex, this.currentIndex + this.visibleCards);
        if (this.currentIndex >= maxIndex) {
            this.currentIndex = 0; // Loop back
        }
        this.updateSlider();
    }
    
    goToSlide(index) {
        this.currentIndex = index;
        this.updateSlider();
    }
    
    updateSlider() {
        const offset = this.currentIndex * (this.cardWidth + this.gap);
        this.track.style.transform = `translateX(-${offset}px)`;
        
        // Update dots
        const dots = this.dotsContainer?.querySelectorAll('.dot');
        const activeDotIndex = Math.floor(this.currentIndex / this.visibleCards);
        dots?.forEach((dot, i) => {
            dot.classList.toggle('active', i === activeDotIndex);
        });
    }
    
    startAutoPlay() {
        this.stopAutoPlay();
        this.autoPlayInterval = setInterval(() => this.next(), 5000);
    }
    
    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }
}

// Initialize slider when DOM is ready
let testimonialsSlider;

// ===========================================
// FAQ ACCORDION
// ===========================================

function initFAQ() {
    const faqItems = document.querySelectorAll('.faq__item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq__question');
        
        if (question) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Close all other items
                faqItems.forEach(otherItem => {
                    otherItem.classList.remove('active');
                });
                
                // Toggle current item
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });
}

// ===========================================
// BUTTON HOVER EFFECTS
// ===========================================

function initButtonEffects() {
    document.querySelectorAll('.btn--primary, .btn--secondary').forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Skip if it's a link to a section
            if (this.getAttribute('href')?.startsWith('#')) return;
            
            // Create ripple effect
            const ripple = document.createElement('span');
            ripple.style.cssText = `
                position: absolute;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
            ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
            
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
}

// Add ripple animation
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);

// ===========================================
// COUNTER ANIMATION
// ===========================================

function animateCounter(element, target, duration = 2000) {
    const start = 0;
    const startTime = performance.now();
    
    // Parse target (handle strings like "$9.6M+", "3.5M+", "24/7", "8")
    let numericTarget = parseFloat(target.replace(/[^0-9.]/g, ''));
    if (isNaN(numericTarget)) numericTarget = 0;
    
    const suffix = target.replace(/[0-9.]/g, '');
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-out)
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = start + (numericTarget - start) * easeOut;
        
        // Format based on original format
        if (target.includes('M')) {
            element.textContent = '$' + current.toFixed(1) + 'M+';
        } else if (target.includes('/')) {
            element.textContent = target; // Keep as is for 24/7
        } else {
            element.textContent = Math.floor(current) + suffix;
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = target;
        }
    }
    
    requestAnimationFrame(update);
}

// Animate counters when they come into view
function initCounterAnimation() {
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
                const target = entry.target.textContent;
                entry.target.dataset.animated = 'true';
                animateCounter(entry.target, target);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.stat-item__number').forEach(el => {
        counterObserver.observe(el);
    });
}

// ===========================================
// PARALLAX EFFECT FOR PREVIEW SECTION
// ===========================================

function initParallax() {
    const previewImage = document.querySelector('.preview__image');
    const dashboardFrame = document.querySelector('.dashboard-frame');
    const heroVisual = document.querySelector('.hero-visual');
    
    // Dashboard 3D parallax effect on mouse movement - Simple CSS-only approach
    if (dashboardFrame && heroVisual && window.innerWidth > 1024) {
        // Use CSS transitions only - no requestAnimationFrame to avoid ticker conflicts
        dashboardFrame.style.transition = 'transform 0.2s ease-out, box-shadow 0.4s ease';
        
        heroVisual.addEventListener('mousemove', (e) => {
            const rect = heroVisual.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            
            const rotateY = (x - 0.5) * 8;
            const rotateX = (0.5 - y) * 6;
            
            dashboardFrame.style.transform = `
                perspective(1000px)
                rotateX(${rotateX}deg) 
                rotateY(${rotateY}deg)
                translateY(-6px)
                scale(1.01)
            `;
        });
        
        heroVisual.addEventListener('mouseleave', () => {
            dashboardFrame.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
        });
    }
    
    // Preview image parallax on scroll
    if (previewImage) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const preview = document.querySelector('.preview');
            if (!preview) return;
            
            const previewTop = preview.offsetTop;
            const previewHeight = preview.offsetHeight;
            
            if (scrolled > previewTop - window.innerHeight && scrolled < previewTop + previewHeight) {
                const yPos = (scrolled - previewTop + window.innerHeight) * 0.1;
                previewImage.style.transform = `translateY(${yPos}px)`;
            }
        });
    }
}

// ===========================================
// PERFORMANCE: Debounce helper
// ===========================================

function debounce(func, wait = 100) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===========================================
// PRICING CALCULATOR - TOGGLE NUMBERS
// ===========================================

class PricingCalculator {
    constructor() {
        this.toggleCheckbox = document.getElementById('showNumbers');
        this.pricingCards = document.querySelectorAll('.pricing-card[data-account-size]');
        
        if (!this.toggleCheckbox || this.pricingCards.length === 0) {
            return;
        }
        
        this.init();
    }
    
    init() {
        // État initial (checked = show numbers/USD)
        if (this.toggleCheckbox.checked) {
            this.showNumbers();
        }
        
        // Écouter les changements
        this.toggleCheckbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                this.showNumbers();
            } else {
                this.showPercentages();
            }
        });
    }
    
    // Afficher les montants USD
    showNumbers() {
        this.pricingCards.forEach(card => {
            const accountSize = parseInt(card.dataset.accountSize);
            const percentageElements = card.querySelectorAll('.percentage-value');
            
            percentageElements.forEach(el => {
                const percentage = parseFloat(el.dataset.percentage);
                const calculatedValue = this.calculateAmount(accountSize, percentage);
                
                // Afficher le montant USD avec animation
                el.classList.add('transitioning');
                el.classList.add('is-usd');
                
                setTimeout(() => {
                    el.textContent = this.formatCurrency(calculatedValue);
                    el.classList.remove('transitioning');
                }, 150);
            });
        });
    }
    
    // Réafficher les pourcentages
    showPercentages() {
        this.pricingCards.forEach(card => {
            const percentageElements = card.querySelectorAll('.percentage-value');
            
            percentageElements.forEach(el => {
                const original = el.dataset.original;
                if (original) {
                    // Animation de retour
                    el.classList.add('transitioning');
                    el.classList.remove('is-usd');
                    
                    setTimeout(() => {
                        el.textContent = original;
                        el.classList.remove('transitioning');
                    }, 150);
                }
            });
        });
    }
    
    // Calculer le montant
    calculateAmount(accountSize, percentage) {
        return (accountSize * percentage) / 100;
    }
    
    // Formatter en USD avec alignement
    formatCurrency(amount) {
        return '$' + amount.toLocaleString('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        });
    }
}

// Instance globale
let pricingCalculator;

// ===========================================
// INITIALIZE ON DOM READY
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Crypto Ticker
    cryptoTicker = new CryptoTicker();
    
    // Initial nav check
    updateNavbar();
    
    // Initialize components
    testimonialsSlider = new TestimonialsSlider();
    initFAQ();
    initButtonEffects();
    initCounterAnimation();
    initParallax();
    
    // Initialize Pricing Calculator
    pricingCalculator = new PricingCalculator();
    
    // Add loaded class for animations
    document.body.classList.add('loaded');
    
    console.log('MagnaMarkets website initialized 🚀');
    console.log('Crypto Ticker connected to Binance 📊');
    console.log('💵 Pricing calculator initialized');
    console.log('Modern Prop Trading — Since 2015');
});

// ===========================================
// PRELOADER (optional)
// ===========================================

window.addEventListener('load', () => {
    // Hide preloader if exists
    const preloader = document.querySelector('.preloader');
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }
});
