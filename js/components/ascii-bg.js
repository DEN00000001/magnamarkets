/**
 * MagnaMarkets - ASCII Background Animation
 * ==========================================
 * Animated ASCII character background effect using Canvas.
 */

class AsciiBackground {
  /**
   * Create ASCII background animation
   * @param {string} canvasId - Canvas element ID
   * @param {Object} options - Configuration options
   */
  constructor(canvasId = 'ascii-canvas', options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      console.warn(`AsciiBackground: Canvas #${canvasId} not found`);
      return;
    }

    this.ctx = this.canvas.getContext('2d');
    
    // Configuration
    this.config = {
      chars: options.chars || CONFIG?.ASCII?.CHARS || '.·:+*#@',
      particleCount: options.particleCount || CONFIG?.ASCII?.PARTICLE_COUNT || 150,
      speedMin: options.speedMin || CONFIG?.ASCII?.SPEED_MIN || 0.3,
      speedMax: options.speedMax || CONFIG?.ASCII?.SPEED_MAX || 1.2,
      opacityMin: options.opacityMin || CONFIG?.ASCII?.OPACITY_MIN || 0.1,
      opacityMax: options.opacityMax || CONFIG?.ASCII?.OPACITY_MAX || 0.6,
      color: options.color || 'rgba(255, 255, 255, VAR)',
      blueAccent: options.blueAccent || 'rgba(100, 180, 255, VAR)',
    };

    // State
    this.particles = [];
    this.animationId = null;
    this.time = 0;
    this.isDestroyed = false;

    this.init();
  }

  /**
   * Initialize the animation
   */
  init() {
    this.resize();
    this.createParticles();
    this.bindEvents();
    this.animate();
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    this.resizeHandler = Utils?.debounce?.(() => this.resize(), 200) || 
                         (() => this.resize());
    window.addEventListener('resize', this.resizeHandler);
  }

  /**
   * Resize canvas to match viewport
   */
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = Math.max(
      document.body.scrollHeight,
      window.innerHeight
    );
  }

  /**
   * Create particle array
   */
  createParticles() {
    this.particles = [];
    
    for (let i = 0; i < this.config.particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        char: this.config.chars[Math.floor(Math.random() * this.config.chars.length)],
        speed: this.config.speedMin + Math.random() * (this.config.speedMax - this.config.speedMin),
        baseOpacity: this.config.opacityMin + Math.random() * (this.config.opacityMax - this.config.opacityMin),
        size: 10 + Math.random() * 8,
        phase: Math.random() * Math.PI * 2,
        isBlue: Math.random() > 0.85, // 15% chance of blue accent
      });
    }
  }

  /**
   * Animation loop
   */
  animate() {
    if (this.isDestroyed) return;

    // Clear with fade trail effect
    this.ctx.fillStyle = 'rgba(10, 14, 26, 0.15)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.time += 0.02;

    // Update and draw particles
    this.particles.forEach((particle, index) => {
      // Movement with wave effect
      const waveX = Math.sin(this.time + particle.phase) * 0.5;
      const waveY = Math.cos(this.time * 0.7 + particle.phase) * 0.3;
      
      particle.x += particle.speed * 0.5 + waveX;
      particle.y += particle.speed * 0.3 + waveY;

      // Wrap around edges
      if (particle.x > this.canvas.width + 20) particle.x = -20;
      if (particle.y > this.canvas.height + 20) particle.y = -20;
      if (particle.x < -20) particle.x = this.canvas.width + 20;
      if (particle.y < -20) particle.y = this.canvas.height + 20;

      // Pulsing opacity
      const pulse = Math.sin(this.time * 2 + particle.phase) * 0.15;
      const opacity = Math.max(0.05, particle.baseOpacity + pulse);

      // Sparkle effect (random brightness boost)
      const sparkle = Math.random() > 0.995 ? 0.3 : 0;

      // Set color
      const color = particle.isBlue 
        ? this.config.blueAccent.replace('VAR', (opacity + sparkle).toFixed(2))
        : this.config.color.replace('VAR', (opacity + sparkle).toFixed(2));

      // Draw character
      this.ctx.font = `${particle.size}px "JetBrains Mono", monospace`;
      this.ctx.fillStyle = color;
      this.ctx.fillText(particle.char, particle.x, particle.y);

      // Random character change
      if (Math.random() > 0.997) {
        particle.char = this.config.chars[Math.floor(Math.random() * this.config.chars.length)];
      }
    });

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  /**
   * Pause animation
   */
  pause() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /**
   * Resume animation
   */
  resume() {
    if (!this.animationId && !this.isDestroyed) {
      this.animate();
    }
  }

  /**
   * Set particle count
   * @param {number} count - New particle count
   */
  setParticleCount(count) {
    this.config.particleCount = count;
    this.createParticles();
  }

  /**
   * Set animation speed
   * @param {number} min - Minimum speed
   * @param {number} max - Maximum speed
   */
  setSpeed(min, max) {
    this.config.speedMin = min;
    this.config.speedMax = max;
    this.particles.forEach(p => {
      p.speed = min + Math.random() * (max - min);
    });
  }

  /**
   * Clean up and destroy
   */
  destroy() {
    this.isDestroyed = true;
    this.pause();
    window.removeEventListener('resize', this.resizeHandler);
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('ascii-canvas')) {
    window.asciiBackground = new AsciiBackground();
  }
});

// Export for ES modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AsciiBackground;
}
