/**
 * ASCII Background Animation - Optimized for Performance
 * Lightweight animated ASCII pattern effect
 */
class AsciiBackground {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.chars = ['.', '·', '•', '+', '*'];
    this.particles = [];
    this.particleCount = 80; // Reduced particle count
    this.animationId = null;
    this.isVisible = true;
    this.lastFrame = 0;
    this.fps = 30; // Limit to 30fps for performance
    this.frameInterval = 1000 / this.fps;
    
    this.init();
  }
  
  init() {
    // Create canvas element
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'ascii-canvas';
    this.canvas.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 0;
      opacity: 0.15;
    `;
    document.body.prepend(this.canvas);
    
    this.ctx = this.canvas.getContext('2d');
    
    // Initial setup
    this.resize();
    this.generateParticles();
    
    // Event listeners with debounce
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.resize();
        this.generateParticles();
      }, 200);
    });
    
    // Visibility API - pause when tab is not visible
    document.addEventListener('visibilitychange', () => {
      this.isVisible = !document.hidden;
      if (this.isVisible && !this.animationId) {
        this.lastFrame = performance.now();
        this.animate();
      }
    });
    
    // Start animation
    this.animate();
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  generateParticles() {
    this.particles = [];
    
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        char: this.chars[Math.floor(Math.random() * this.chars.length)],
        opacity: 0.3 + Math.random() * 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3
      });
    }
  }
  
  animate(timestamp = 0) {
    if (!this.isVisible) {
      this.animationId = null;
      return;
    }
    
    // Throttle to target FPS
    const elapsed = timestamp - this.lastFrame;
    if (elapsed < this.frameInterval) {
      this.animationId = requestAnimationFrame((t) => this.animate(t));
      return;
    }
    this.lastFrame = timestamp - (elapsed % this.frameInterval);
    
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Set font once
    this.ctx.font = '14px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    
    // Draw and update particles
    for (const p of this.particles) {
      // Update position
      p.x += p.speedX;
      p.y += p.speedY;
      
      // Wrap around screen
      if (p.x < 0) p.x = this.canvas.width;
      if (p.x > this.canvas.width) p.x = 0;
      if (p.y < 0) p.y = this.canvas.height;
      if (p.y > this.canvas.height) p.y = 0;
      
      // Draw particle
      this.ctx.fillStyle = `rgba(160, 170, 190, ${p.opacity})`;
      this.ctx.fillText(p.char, p.x, p.y);
    }
    
    this.animationId = requestAnimationFrame((t) => this.animate(t));
  }
  
  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

// Initialize when DOM is ready - only on larger screens
document.addEventListener('DOMContentLoaded', () => {
  if (window.innerWidth > 1024) {
    window.asciiBackground = new AsciiBackground();
  }
});
