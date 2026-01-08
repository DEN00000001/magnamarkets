# MagnaMarkets - Modern Prop Trading Platform

A high-performance, conversion-optimized landing page for MagnaMarkets, a proprietary trading firm specializing in Crypto and Forex trading.

![MagnaMarkets](https://placehold.co/1200x630/0A0E1A/0066FF?text=MagnaMarkets)

## 🚀 Features

- **Real-time Crypto Ticker** - Live prices from Binance WebSocket API
- **Animated ASCII Background** - Subtle tech-aesthetic canvas animation
- **Glassmorphism Design** - Modern UI with blur effects and depth
- **Responsive Layout** - Mobile-first, optimized for all devices
- **Accessibility** - WCAG 2.1 AA compliant
- **SEO Optimized** - Semantic HTML, meta tags, structured data

## 📁 Project Structure

```
magnamarkets/
├── index.html              # Main HTML file
├── README.md               # Documentation
│
├── css/
│   ├── main.css            # Entry point (imports all CSS)
│   ├── variables.css       # Design tokens / CSS variables
│   ├── reset.css           # Modern CSS reset
│   ├── base.css            # Typography & utilities
│   │
│   ├── components/         # Reusable UI components
│   │   ├── buttons.css
│   │   ├── cards.css
│   │   ├── navigation.css
│   │   ├── ticker.css
│   │   └── forms.css
│   │
│   └── sections/           # Page sections
│       ├── hero.css
│       ├── features.css
│       ├── pricing.css
│       ├── testimonials.css
│       ├── faq.css
│       └── footer.css
│
├── js/
│   ├── app.js              # Main entry point
│   ├── config.js           # Global configuration
│   ├── utils.js            # Utility functions
│   │
│   ├── components/         # UI components
│   │   ├── ticker.js       # Crypto price ticker
│   │   ├── ascii-bg.js     # ASCII background animation
│   │   └── slider.js       # Testimonials carousel
│   │
│   └── sections/           # Section-specific code
│       ├── hero.js         # Hero parallax effects
│       └── faq.js          # FAQ accordion
│
└── images/
    ├── hero/               # Hero section images
    ├── features/           # Feature icons/images
    └── logos/              # Brand logos
```

## 🛠️ Tech Stack

- **HTML5** - Semantic markup
- **CSS3** - Custom properties, Flexbox, Grid, Animations
- **Vanilla JavaScript** - ES6+, no frameworks
- **WebSocket API** - Real-time data from Binance
- **Canvas API** - ASCII background animation
- **Intersection Observer** - Scroll animations

## 🎨 Design System

### Colors

```css
--color-primary: #0066FF;     /* Blue - main brand */
--color-secondary: #FF6B35;   /* Orange - accents/promos */
--color-success: #00D4AA;     /* Green - positive */
--color-bg-primary: #0A0E1A;  /* Dark background */
```

### Typography

- **Headings**: Inter (700, 800)
- **Body**: Inter (400, 500, 600)
- **Monospace**: JetBrains Mono

### Spacing

8px grid system with values: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px

## 🚀 Getting Started

### Prerequisites

- Modern web browser
- Local web server (recommended)

### Installation

1. Clone or download the repository
2. Open in your code editor
3. Serve using a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (npx)
npx serve

# Using PHP
php -S localhost:8000
```

4. Open `http://localhost:8000` in your browser

### Development

1. Edit CSS files in `css/` directory
2. Edit JavaScript in `js/` directory
3. Changes are reflected immediately (no build step)

### CSS Import Order

```css
/* main.css imports in this order: */
@import 'variables.css';    /* 1. Design tokens */
@import 'reset.css';        /* 2. CSS reset */
@import 'base.css';         /* 3. Base styles */
@import 'components/*.css'; /* 4. Components */
@import 'sections/*.css';   /* 5. Sections */
```

### JavaScript Load Order

```html
<!-- Load in this order: -->
<script src="js/config.js" defer></script>
<script src="js/utils.js" defer></script>
<script src="js/components/ticker.js" defer></script>
<script src="js/components/ascii-bg.js" defer></script>
<script src="js/components/slider.js" defer></script>
<script src="js/sections/hero.js" defer></script>
<script src="js/sections/faq.js" defer></script>
<script src="js/app.js" defer></script>
```

## 📊 Performance

Target Lighthouse scores:

| Metric | Target |
|--------|--------|
| Performance | 90+ |
| Accessibility | 95+ |
| Best Practices | 95+ |
| SEO | 95+ |

### Optimizations Applied

- [x] CSS/JS modular architecture
- [x] No external dependencies
- [x] Lazy loading for images
- [x] Deferred script loading
- [x] Reduced motion support
- [x] Efficient scroll handlers (throttled)
- [x] Canvas animation pauses when tab hidden

## ♿ Accessibility

- Semantic HTML5 structure
- ARIA labels and landmarks
- Keyboard navigation support
- Focus visible indicators
- Skip to content link
- Color contrast compliant
- Screen reader announcements
- Reduced motion support

## 🌐 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📝 License

© 2024 MagnaMarkets. All rights reserved.

---

**Built with ❤️ for traders, by traders.**

*Modern Prop Trading — Since 2015*
