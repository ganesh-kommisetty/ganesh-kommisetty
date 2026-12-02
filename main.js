/**
 * Main.js - Application Entry Point
 * Initializes all modules, handles global state
 */

// ==========================================================================
// Global Initialization
// ==========================================================================
function initApp() {
  // Set current year in footer
  document.getElementById('year').textContent = new Date().getFullYear();

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Update URL without scrolling
        history.pushState(null, '', targetId);
      }
    });
  });

  // Initialize all modules (they auto-init on DOMContentLoaded)
  // But we ensure they're ready
  console.log('🎨 Living Canvas Profile initialized');
  console.log('✨ Try: Konami code (↑↑↓↓←→←→BA), click canvas, hover name, long-press cards');

  // Performance monitoring (dev only)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    initPerfMonitor();
  }
}

// ==========================================================================
// Performance Monitor (Development)
// ==========================================================================
function initPerfMonitor() {
  let frames = 0;
  let lastTime = performance.now();
  let fps = 60;

  const fpsEl = document.createElement('div');
  fpsEl.style.cssText = `
    position: fixed;
    bottom: 10px;
    right: 10px;
    padding: 4px 8px;
    background: rgba(0,0,0,0.7);
    color: #0f0;
    font-family: monospace;
    font-size: 12px;
    border-radius: 4px;
    z-index: 9999;
    pointer-events: none;
  `;
  document.body.appendChild(fpsEl);

  function measureFPS(now) {
    frames++;
    if (now - lastTime >= 1000) {
      fps = Math.round(frames * 1000 / (now - lastTime));
      frames = 0;
      lastTime = now;
      fpsEl.textContent = `${fps} FPS`;
      fpsEl.style.color = fps < 30 ? '#f00' : fps < 50 ? '#ff0' : '#0f0';
    }
    requestAnimationFrame(measureFPS);
  }

  requestAnimationFrame(measureFPS);
}

// ==========================================================================
// Error Boundary
// ==========================================================================
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
  // Don't break the experience for non-critical errors
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled promise rejection:', e.reason);
  e.preventDefault();
});

// ==========================================================================
// Service Worker Registration (for offline support)
// ==========================================================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Only register in production
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // SW registration failed, continue without it
      });
    }
  });
}

// ==========================================================================
// Initialize
// ==========================================================================
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// ==========================================================================
// Expose debugging API
// ==========================================================================
window.ProfileDebug = {
  // Canvas controls
  canvas: window.CanvasAPI,

  // Card controls
  cards: window.CardsAPI,

  // Easter eggs
  eggs: window.EasterEggsAPI,

  // Helpers
  logState: () => ({
    konami: window.EasterEggsAPI?.konami?.isActive(),
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    particleCount: window.CanvasAPI ? 'check canvas' : 'N/A'
  }),

  // Force re-render cards
  refreshCards: () => window.CardsAPI?.render?.(),

  // Toggle konami manually
  toggleKonami: () => window.EasterEggsAPI?.konami?.isActive()
    ? window.EasterEggsAPI.konami.deactivate()
    : window.EasterEggsAPI.konami.activate()
};

console.log('🔧 Debug API available at window.ProfileDebug');