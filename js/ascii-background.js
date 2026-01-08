/**
 * ASCII Background Animation
 * Creates a dynamic animated ASCII pattern effect similar to Pandawa template
 * Enhanced version with more visible animation
 */
class AsciiBackground {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.chars = ['.', '-', '=', '|', '/', '\\', '+', '*', '~', '^', ':', ';', '_', '·', '•'];
    this.grid = [];
    this.gridWidth = 0;
    this.gridHeight = 0;
    this.cellSize = 18;
    this.time = 0;
    this.animationId = null;
    this.isVisible = true;
    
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
    `;
    document.body.prepend(this.canvas);
    
    this.ctx = this.canvas.getContext('2d');
    
    // Initial setup
    this.resize();
    this.generateGrid();
    
    // Event listeners
    window.addEventListener('resize', () => {
      this.resize();
      this.generateGrid();
    });
    
    // Visibility API - pause when tab is not visible
    document.addEventListener('visibilitychange', () => {
      this.isVisible = !document.hidden;
      if (this.isVisible && !this.animationId) {
        this.animate();
      }
    });
    
    // Start animation
    this.animate();
  }
  
  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.scale(dpr, dpr);
    
    this.gridWidth = Math.ceil(window.innerWidth / this.cellSize) + 2;
    this.gridHeight = Math.ceil(window.innerHeight / this.cellSize) + 2;
  }
  
  generateGrid() {
    this.grid = [];
    
    for (let y = 0; y < this.gridHeight; y++) {
      const row = [];
      for (let x = 0; x < this.gridWidth; x++) {
        // Create varied density - some areas more dense, some sparse
        const density = this.noise(x * 0.08, y * 0.08);
        const shouldShow = Math.random() < (density * 0.7 + 0.25);
        
        row.push({
          char: this.chars[Math.floor(Math.random() * this.chars.length)],
          baseOpacity: Math.random() * 0.6 + 0.4,
          phase: Math.random() * Math.PI * 2,
          speed: 1.0 + Math.random() * 2.5, // Faster pulsing
          visible: shouldShow,
          // Movement offset - more dynamic
          moveSpeedX: 0.3 + Math.random() * 0.6,
          moveSpeedY: 0.2 + Math.random() * 0.5,
          // Character cycling
          charCycleSpeed: 0.5 + Math.random() * 2,
          lastCharChange: 0
        });
      }
      this.grid.push(row);
    }
  }
  
  // Simple noise function for organic distribution
  noise(x, y) {
    const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return n - Math.floor(n);
  }
  
  animate() {
    if (!this.isVisible) {
      this.animationId = null;
      return;
    }
    
    this.time += 0.02; // Slightly faster time progression
    
    // Clear canvas completely
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Set font
    this.ctx.font = `13px 'Fragment Mono', 'Courier New', 'Consolas', monospace`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    
    // Calculate scroll offset for parallax
    const scrollY = window.scrollY * 0.15;
    
    // Flowing wave parameters
    const waveTime = this.time * 0.8;
    
    // Draw grid
    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        const cell = this.grid[y][x];
        
        if (!cell.visible) continue;
        
        // Calculate position with flowing movement
        const flowX = Math.sin(waveTime * cell.moveSpeedX + y * 0.1) * 5;
        const flowY = Math.cos(waveTime * cell.moveSpeedY + x * 0.08) * 4;
        
        const posX = x * this.cellSize + flowX;
        const posY = y * this.cellSize + flowY - (scrollY % this.cellSize);
        
        // Multiple wave effects for more dynamic feel
        const wave1 = Math.sin(this.time * cell.speed + cell.phase) * 0.4 + 0.6;
        const wave2 = Math.sin(this.time * 0.7 - (x + y) * 0.05) * 0.3 + 0.7;
        
        // Diagonal wave sweep effect
        const diagonalWave = Math.sin(this.time * 1.2 - (x - y) * 0.08) * 0.3 + 0.7;
        
        // Calculate final opacity with all waves combined
        const combinedWave = (wave1 + wave2 + diagonalWave) / 3;
        const finalOpacity = Math.max(0.1, Math.min(1, cell.baseOpacity * combinedWave));
        
        // Color with subtle blue tint variation
        const brightness = 130 + Math.sin(this.time * 1.5 + cell.phase) * 30;
        const blueTint = 10 + Math.sin(this.time + x * 0.1) * 10;
        this.ctx.fillStyle = `rgba(${brightness}, ${brightness + 5}, ${brightness + blueTint}, ${finalOpacity})`;
        
        // Occasionally change character for shimmer effect
        if (Math.random() < 0.003) {
          cell.char = this.chars[Math.floor(Math.random() * this.chars.length)];
        }
        
        this.ctx.fillText(cell.char, posX, posY);
      }
    }
    
    // Random sparkle effect - some characters flash brighter momentarily
    const sparkleCount = 5;
    for (let i = 0; i < sparkleCount; i++) {
      const sparkleX = Math.random() * window.innerWidth;
      const sparkleY = Math.random() * window.innerHeight;
      const sparkleChar = this.chars[Math.floor(Math.random() * this.chars.length)];
      const sparkleOpacity = 0.6 + Math.random() * 0.4;
      
      this.ctx.fillStyle = `rgba(200, 210, 230, ${sparkleOpacity})`;
      this.ctx.fillText(sparkleChar, sparkleX, sparkleY);
    }
    
    this.animationId = requestAnimationFrame(() => this.animate());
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

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize on larger screens for performance
  if (window.innerWidth > 768) {
    window.asciiBackground = new AsciiBackground();
  }
});

// Also handle if script loads after DOMContentLoaded
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  if (window.innerWidth > 768 && !window.asciiBackground) {
    window.asciiBackground = new AsciiBackground();
  }
}
