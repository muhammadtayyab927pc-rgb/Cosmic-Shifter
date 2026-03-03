// ===== Puzzle Master Performance Optimization =====

/**
 * Performance monitoring and optimization utilities
 * for the Puzzle Master sliding puzzle game
 */

class PerformanceMonitor {
  constructor() {
    this.metrics = {
      fps: 0,
      memory: 0,
      renderTime: 0,
      loadTime: performance.now(),
      frameCount: 0,
      lastFrameTime: performance.now()
    };
    
    this.isMonitoring = false;
    this.rafId = null;
    
    this.init();
  }
  
  init() {
    // Monitor initial load
    window.addEventListener('load', () => {
      this.metrics.loadTime = performance.now() - this.metrics.loadTime;
      console.log(`Page loaded in ${this.metrics.loadTime.toFixed(2)}ms`);
    });
    
    // Monitor memory usage (if available)
    if ('memory' in performance) {
      setInterval(() => {
        this.metrics.memory = performance.memory.usedJSHeapSize / 1048576; // MB
      }, 5000);
    }
    
    // Start FPS monitoring
    this.startMonitoring();
  }
  
  startMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.updateFPS();
  }
  
  stopMonitoring() {
    this.isMonitoring = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
  }
  
  updateFPS() {
    if (!this.isMonitoring) return;
    
    const now = performance.now();
    const delta = now - this.metrics.lastFrameTime;
    
    this.metrics.frameCount++;
    this.metrics.fps = 1000 / delta;
    this.metrics.lastFrameTime = now;
    
    // Update every second
    if (this.metrics.frameCount % 60 === 0) {
      this.checkPerformance();
    }
    
    this.rafId = requestAnimationFrame(() => this.updateFPS());
  }
  
  checkPerformance() {
    // Log performance warnings
    if (this.metrics.fps < 30) {
      console.warn(`Low FPS detected: ${this.metrics.fps.toFixed(1)}`);
    }
    
    if (this.metrics.memory > 100) {
      console.warn(`High memory usage: ${this.metrics.memory.toFixed(2)}MB`);
    }
  }
  
  getMetrics() {
    return {
      ...this.metrics,
      timestamp: new Date().toISOString()
    };
  }
}

// Memory management utilities
class MemoryManager {
  constructor() {
    this.cachedTiles = new Map();
    this.maxCacheSize = 1000;
  }
  
  cacheTile(key, data) {
    if (this.cachedTiles.size >= this.maxCacheSize) {
      // Remove oldest entry
      const firstKey = this.cachedTiles.keys().next().value;
      this.cachedTiles.delete(firstKey);
    }
    
    this.cachedTiles.set(key, data);
  }
  
  getCachedTile(key) {
    return this.cachedTiles.get(key);
  }
  
  clearCache() {
    this.cachedTiles.clear();
  }
  
  getCacheSize() {
    return this.cachedTiles.size;
  }
  
  // Force garbage collection hint
  triggerGC() {
    if (window.gc) {
      try {
        window.gc();
      } catch (e) {
        console.log('GC not available');
      }
    }
  }
}

// Animation optimization
class AnimationOptimizer {
  constructor() {
    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.animationFrame = null;
    this.animations = new Map();
  }
  
  shouldAnimate() {
    return !this.isReducedMotion && state.settings.animations;
  }
  
  animate(element, properties, duration = 200, easing = 'ease') {
    if (!this.shouldAnimate()) {
      // Apply final styles immediately
      Object.assign(element.style, properties);
      return Promise.resolve();
    }
    
    return new Promise((resolve) => {
      const startTime = performance.now();
      const startStyles = {};
      
      // Capture initial styles
      Object.keys(properties).forEach(prop => {
        startStyles[prop] = element.style[prop] || getComputedStyle(element)[prop];
      });
      
      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing functions
        let easeProgress = progress;
        switch (easing) {
          case 'ease-in':
            easeProgress = progress * progress;
            break;
          case 'ease-out':
            easeProgress = 1 - (1 - progress) * (1 - progress);
            break;
          case 'ease-in-out':
            easeProgress = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
            break;
        }
        
        // Apply interpolated styles
        Object.keys(properties).forEach(prop => {
          const start = parseFloat(startStyles[prop]) || 0;
          const end = parseFloat(properties[prop]) || 0;
          const current = start + (end - start) * easeProgress;
          
          element.style[prop] = current + (prop.includes('opacity') ? '' : 'px');
        });
        
        if (progress < 1) {
          this.animationFrame = requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      
      this.animationFrame = requestAnimationFrame(animate);
    });
  }
  
  cancelAnimation() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }
}

// Input optimization
class InputOptimizer {
  constructor() {
    this.touchStart = null;
    this.lastTouchTime = 0;
    this.doubleTapThreshold = 300; // ms
    this.holdThreshold = 500; // ms
    this.holdTimer = null;
  }
  
  init() {
    // Touch optimization
    document.addEventListener('touchstart', (e) => {
      this.touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      this.lastTouchTime = Date.now();
      
      // Prevent zoom on double tap
      if (Date.now() - this.lastTouchTime < this.doubleTapThreshold) {
        e.preventDefault();
      }
      
      // Hold detection
      this.holdTimer = setTimeout(() => {
        this.handleHold(e);
      }, this.holdThreshold);
    }, { passive: false });
    
    document.addEventListener('touchend', () => {
      if (this.holdTimer) {
        clearTimeout(this.holdTimer);
        this.holdTimer = null;
      }
    });
    
    // Pointer event optimization
    document.addEventListener('pointerdown', this.optimizePointer.bind(this), { passive: true });
  }
  
  optimizePointer(e) {
    // Optimize for different input types
    if (e.pointerType === 'touch') {
      // Touch-specific optimizations
      e.target.style.touchAction = 'none';
    } else if (e.pointerType === 'mouse') {
      // Mouse-specific optimizations
      e.target.style.cursor = 'pointer';
    }
  }
  
  handleHold(e) {
    // Handle long press for hints or special actions
    console.log('Long press detected');
  }
}

// Asset optimization
class AssetOptimizer {
  constructor() {
    this.preloadedImages = new Set();
    this.loadingPromises = new Map();
  }
  
  async preloadImage(src) {
    if (this.preloadedImages.has(src)) {
      return Promise.resolve();
    }
    
    if (this.loadingPromises.has(src)) {
      return this.loadingPromises.get(src);
    }
    
    const promise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.preloadedImages.add(src);
        resolve(img);
      };
      img.onerror = reject;
      img.src = src;
    });
    
    this.loadingPromises.set(src, promise);
    return promise;
  }
  
  async preloadAssets() {
    const assets = [
      '/icons/icon-192x192.png',
      '/icons/icon-512x512.png'
    ];
    
    try {
      await Promise.all(assets.map(src => this.preloadImage(src)));
      console.log('Assets preloaded successfully');
    } catch (error) {
      console.warn('Asset preloading failed:', error);
    }
  }
  
  // Lazy load non-critical assets
  lazyLoadImage(element, src) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          element.src = src;
          observer.unobserve(element);
        }
      });
    });
    
    observer.observe(element);
  }
}

// Network optimization
class NetworkOptimizer {
  constructor() {
    this.connectionType = this.getConnectionType();
    this.isOnline = navigator.onLine;
    
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.handleConnectionChange();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.handleConnectionChange();
    });
  }
  
  getConnectionType() {
    if ('connection' in navigator) {
      return navigator.connection.effectiveType;
    }
    return 'unknown';
  }
  
  handleConnectionChange() {
    if (!this.isOnline) {
      // Show offline indicator
      this.showOfflineIndicator();
    } else {
      // Hide offline indicator
      this.hideOfflineIndicator();
    }
  }
  
  showOfflineIndicator() {
    // Create offline notification
    const indicator = document.createElement('div');
    indicator.id = 'offline-indicator';
    indicator.innerHTML = `
      <div style="
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: #ef4444;
        color: white;
        padding: 10px;
        text-align: center;
        z-index: 1000;
        font-weight: bold;
      ">
        You're offline. Some features may not be available.
      </div>
    `;
    document.body.appendChild(indicator);
  }
  
  hideOfflineIndicator() {
    const indicator = document.getElementById('offline-indicator');
    if (indicator) {
      indicator.remove();
    }
  }
  
  shouldDeferLoading() {
    return this.connectionType === 'slow-2g' || this.connectionType === '2g';
  }
}

// Initialize performance optimizations
const performanceMonitor = new PerformanceMonitor();
const memoryManager = new MemoryManager();
const animationOptimizer = new AnimationOptimizer();
const inputOptimizer = new InputOptimizer();
const assetOptimizer = new AssetOptimizer();
const networkOptimizer = new NetworkOptimizer();

// Export for global access
window.PerformanceMonitor = performanceMonitor;
window.MemoryManager = memoryManager;
window.AnimationOptimizer = animationOptimizer;
window.InputOptimizer = inputOptimizer;
window.AssetOptimizer = assetOptimizer;
window.NetworkOptimizer = networkOptimizer;

// Performance tips for developers
console.log(`
🚀 Puzzle Master Performance Tips:
- FPS: Monitor in PerformanceMonitor.getMetrics()
- Memory: Check memory usage and clear cache when needed
- Animations: Respects prefers-reduced-motion setting
- Touch: Optimized for mobile input
- Network: Adapts to connection quality
- Assets: Preloaded for better UX
`);

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  performanceMonitor.stopMonitoring();
  memoryManager.clearCache();
  animationOptimizer.cancelAnimation();
});

// Expose performance data for debugging
window.getPuzzlePerformance = () => {
  return {
    metrics: performanceMonitor.getMetrics(),
    cacheSize: memoryManager.getCacheSize(),
    connection: networkOptimizer.connectionType,
    isOnline: networkOptimizer.isOnline
  };
};