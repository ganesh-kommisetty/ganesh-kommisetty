/**
 * Canvas.js - Generative Flow Field Particle System
 * Living canvas that responds to mouse, clicks, and konami mode
 */

// ==========================================================================
// Configuration
// ==========================================================================
const CONFIG = {
  // Particle system
  particleCount: 180,
  particleBaseSize: 1.5,
  particleMaxSize: 3.5,
  particleSpeed: 0.35,
  particleTrailLength: 0.96, // Background fade (lower = longer trails)

  // Flow field
  fieldResolution: 24, // Grid cell size
  fieldNoiseScale: 0.0035,
  fieldNoiseSpeed: 0.00015,
  fieldStrength: 1.8,

  // Mouse interaction
  mouseRadius: 180,
  mouseStrength: 0.6,
  mouseRepelRadius: 60,
  mouseRepelStrength: 1.2,

  // Click burst
  burstParticleCount: 35,
  burstSpeed: 4,
  burstLife: 1.2,

  // Colors (CSS custom properties will be read at runtime)
  colors: [
    'var(--particle-1)', // cyan
    'var(--particle-2)', // magenta
    'var(--particle-3)', // amber
    'var(--particle-4)', // light cyan
    'var(--particle-5)'  // pink
  ],

  // Konami mode
  konami: {
    particleCount: 300,
    particleSpeed: 0.6,
    fieldNoiseScale: 0.005,
    fieldStrength: 2.5,
    hueShiftSpeed: 0.5,
    rainbow: true
  }
};

// ==========================================================================
// State
// ==========================================================================
const state = {
  canvas: null,
  ctx: null,
  width: 0,
  height: 0,
  dpr: 1,

  particles: [],
  flowField: [],
  fieldCols: 0,
  fieldRows: 0,
  fieldOffset: 0,

  mouse: { x: -9999, y: -9999, down: false },
  reducedMotion: false,
  konamiMode: false,
  konamiHue: 0,
  lastTime: 0,
  animationId: null,

  // Resolved colors (updated on resize/init)
  resolvedColors: [],
  bgColor: '#0a0e17',
  trailColor: 'rgba(10, 14, 23, 0.04)'
};

// ==========================================================================
// Utility Functions
// ==========================================================================
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function getCSSVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}

function hslToRgb(h, s, l) {
  h /= 360;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h * 12) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

// ==========================================================================
// Particle Class
// ==========================================================================
class Particle {
  constructor(x, y, isBurst = false) {
    this.reset(x, y, isBurst);
  }

  reset(x, y, isBurst = false) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.isBurst = isBurst;

    if (isBurst) {
      const angle = Math.random() * Math.PI * 2;
      const speed = CONFIG.burstSpeed * (0.5 + Math.random() * 0.5);
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.life = 1;
      this.decay = 1 / (CONFIG.burstLife * 60); // per frame at 60fps
      this.size = (CONFIG.particleBaseSize + Math.random() * 2) * state.dpr;
      this.color = state.resolvedColors[Math.floor(Math.random() * state.resolvedColors.length)];
    } else {
      this.life = 1;
      this.decay = 0;
      this.size = (CONFIG.particleBaseSize + Math.random() * (CONFIG.particleMaxSize - CONFIG.particleBaseSize)) * state.dpr;
      this.color = state.resolvedColors[Math.floor(Math.random() * state.resolvedColors.length)];
      this.hueOffset = Math.random() * 360;
    }
  }

  update(dt) {
    if (this.isBurst) {
      // Burst particles: physics with drag
      this.vx *= 0.985;
      this.vy *= 0.985;
      this.vy += 0.02 * dt; // gravity
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.life -= this.decay * dt;
      this.size *= 0.995;
      return this.life > 0 && this.size > 0.3;
    }

    // Flow field particles
    // Get flow field vector at position
    const col = Math.floor(this.x / CONFIG.fieldResolution);
    const row = Math.floor(this.y / CONFIG.fieldResolution);

    if (col >= 0 && col < state.fieldCols && row >= 0 && row < state.fieldRows) {
      const angle = state.flowField[row * state.fieldCols + col];
      const strength = state.konamiMode ? CONFIG.konami.fieldStrength : CONFIG.fieldStrength;

      this.vx = lerp(this.vx, Math.cos(angle) * strength, 0.08 * dt);
      this.vy = lerp(this.vy, Math.sin(angle) * strength, 0.08 * dt);
    }

    // Mouse attraction/repulsion
    const dx = state.mouse.x - this.x;
    const dy = state.mouse.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < CONFIG.mouseRadius && dist > 0) {
      if (dist < CONFIG.mouseRepelRadius) {
        // Repel when very close
        const force = (CONFIG.mouseRepelStrength * (1 - dist / CONFIG.mouseRepelRadius)) / dist;
        this.vx -= dx * force * dt;
        this.vy -= dy * force * dt;
      } else {
        // Attract
        const force = (CONFIG.mouseStrength * (1 - dist / CONFIG.mouseRadius)) / dist;
        this.vx += dx * force * dt;
        this.vy += dy * force * dt;
      }
    }

    // Apply velocity
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Wrap around edges
    if (this.x < -50) this.x = state.width + 50;
    if (this.x > state.width + 50) this.x = -50;
    if (this.y < -50) this.y = state.height + 50;
    if (this.y > state.height + 50) this.y = -50;

    // Konami mode: hue shift
    if (state.konamiMode) {
      this.hueOffset += CONFIG.konami.hueShiftSpeed * dt;
    }

    return true;
  }

  draw(ctx) {
    if (this.isBurst) {
      const alpha = this.life;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = this.color;
    } else {
      let color = this.color;
      if (state.konamiMode && CONFIG.konami.rainbow) {
        const hue = (state.konamiHue + this.hueOffset) % 360;
        const [r, g, b] = hslToRgb(hue, 80, 60);
        color = `rgb(${r}, ${g}, ${b})`;
      }
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = color;
    }

    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.max(0.5, this.size), 0, Math.PI * 2);
    ctx.fill();
  }
}

// ==========================================================================
// Flow Field
// ==========================================================================
function buildFlowField() {
  state.fieldCols = Math.ceil(state.width / CONFIG.fieldResolution) + 1;
  state.fieldRows = Math.ceil(state.height / CONFIG.fieldResolution) + 1;
  state.flowField = new Array(state.fieldCols * state.fieldRows);

  const noiseScale = state.konamiMode ? CONFIG.konami.fieldNoiseScale : CONFIG.fieldNoiseScale;

  for (let y = 0; y < state.fieldRows; y++) {
    for (let x = 0; x < state.fieldCols; x++) {
      const nx = (x * CONFIG.fieldResolution + state.fieldOffset) * noiseScale;
      const ny = (y * CONFIG.fieldResolution + state.fieldOffset) * noiseScale;
      const angle = noise2D(nx, ny) * Math.PI * 2;
      state.flowField[y * state.fieldCols + x] = angle;
    }
  }
}

// Simple 2D noise (deterministic, fast)
function noise2D(x, y) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + state.fieldOffset * 0.1) * 43758.5453;
  return n - Math.floor(n);
}

// ==========================================================================
// Canvas Setup & Resize
// ==========================================================================
function initCanvas() {
  state.canvas = document.getElementById('canvas');
  state.ctx = state.canvas.getContext('2d', { alpha: true, desynchronized: true });

  // Detect reduced motion
  state.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Listen for changes
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
    state.reducedMotion = e.matches;
    if (state.reducedMotion) {
      state.particles = [];
      cancelAnimationFrame(state.animationId);
    } else {
      initParticles();
      animate(performance.now());
    }
  });

  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Mouse tracking
  document.addEventListener('mousemove', onMouseMove, { passive: true });
  document.addEventListener('mousedown', () => state.mouse.down = true);
  document.addEventListener('mouseup', () => state.mouse.down = false);
  document.addEventListener('touchmove', onTouchMove, { passive: true });
  document.addEventListener('touchstart', onTouchStart, { passive: true });
  document.addEventListener('touchend', () => state.mouse.down = false);

  // Click for burst
  document.addEventListener('click', onClick);

  // Initialize
  resolveColors();
  initParticles();
  buildFlowField();

  if (!state.reducedMotion) {
    animate(performance.now());
  }
}

function resize() {
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.width = window.innerWidth;
  state.height = window.innerHeight;

  state.canvas.width = state.width * state.dpr;
  state.canvas.height = state.height * state.dpr;
  state.canvas.style.width = state.width + 'px';
  state.canvas.style.height = state.height + 'px';

  state.ctx.scale(state.dpr, state.dpr);

  // Rebuild flow field for new dimensions
  buildFlowField();

  // Respawn particles if count changed significantly
  const targetCount = state.konamiMode ? CONFIG.konami.particleCount : CONFIG.particleCount;
  if (Math.abs(state.particles.filter(p => !p.isBurst).length - targetCount) > 20) {
    initParticles();
  }
}

function resolveColors() {
  state.resolvedColors = CONFIG.colors.map(c => getCSSVar(c));
  state.bgColor = getCSSVar('--bg-deep');
  state.trailColor = 'rgba(10, 14, 23, 0.04)'; // Semi-transparent for trails
}

function initParticles() {
  const targetCount = state.konamiMode ? CONFIG.konami.particleCount : CONFIG.particleCount;
  state.particles = state.particles.filter(p => p.isBurst); // Keep burst particles

  while (state.particles.filter(p => !p.isBurst).length < targetCount) {
    state.particles.push(new Particle(
      Math.random() * state.width,
      Math.random() * state.height
    ));
  }
}

// ==========================================================================
// Event Handlers
// ==========================================================================
function onMouseMove(e) {
  state.mouse.x = e.clientX;
  state.mouse.y = e.clientY;
}

function onTouchMove(e) {
  if (e.touches[0]) {
    state.mouse.x = e.touches[0].clientX;
    state.mouse.y = e.touches[0].clientY;
    state.mouse.down = true;
  }
}

function onTouchStart(e) {
  if (e.touches[0]) {
    state.mouse.x = e.touches[0].clientX;
    state.mouse.y = e.touches[0].clientY;
    state.mouse.down = true;
  }
}

function onClick(e) {
  if (state.reducedMotion) return;

  // Don't spawn burst if clicking on interactive elements
  const target = e.target;
  if (target.closest('a, button, .project-card, .cta-btn, .footer-link')) return;

  spawnBurst(e.clientX, e.clientY);
}

function spawnBurst(x, y) {
  for (let i = 0; i < CONFIG.burstParticleCount; i++) {
    state.particles.push(new Particle(x, y, true));
  }
}

// ==========================================================================
// Animation Loop
// ==========================================================================
function animate(time) {
  state.animationId = requestAnimationFrame(animate);

  if (state.reducedMotion) return;

  const dt = Math.min((time - state.lastTime) / 16.67, 3); // Normalize to 60fps, cap at 3x
  state.lastTime = time;

  // Update flow field offset for animation
  const noiseSpeed = state.konamiMode ? CONFIG.konami.fieldNoiseSpeed * 2 : CONFIG.fieldNoiseSpeed;
  state.fieldOffset += noiseSpeed * dt;

  // Rebuild flow field periodically (every ~60 frames) for performance
  if (Math.floor(time / 1000) % 2 === 0) {
    // Only rebuild occasionally to save CPU
  }
  buildFlowField();

  // Konami hue rotation
  if (state.konamiMode) {
    state.konamiHue = (state.konamiHue + CONFIG.konami.hueShiftSpeed * dt) % 360;
  }

  // Clear with trail effect
  state.ctx.fillStyle = state.trailColor;
  state.ctx.fillRect(0, 0, state.width, state.height);

  // Update & draw particles
  // Separate burst and flow particles for correct draw order
  const flowParticles = [];
  const burstParticles = [];

  for (const p of state.particles) {
    if (p.update(dt)) {
      if (p.isBurst) burstParticles.push(p);
      else flowParticles.push(p);
    }
  }

  state.particles = [...flowParticles, ...burstParticles];

  // Draw flow particles first (behind)
  for (const p of flowParticles) {
    p.draw(state.ctx);
  }

  // Draw burst particles on top
  for (const p of burstParticles) {
    p.draw(state.ctx);
  }

  // Maintain particle count
  const targetCount = state.konamiMode ? CONFIG.konami.particleCount : CONFIG.particleCount;
  const currentFlow = flowParticles.length;
  if (currentFlow < targetCount && Math.random() < 0.1) {
    state.particles.push(new Particle(
      Math.random() * state.width,
      Math.random() * state.height
    ));
  }
}

// ==========================================================================
// Public API
// ==========================================================================
window.CanvasAPI = {
  enableKonami: () => {
    state.konamiMode = true;
    CONFIG.particleCount = CONFIG.konami.particleCount;
    CONFIG.particleSpeed = CONFIG.konami.particleSpeed;
    CONFIG.fieldNoiseScale = CONFIG.konami.fieldNoiseScale;
    CONFIG.fieldStrength = CONFIG.konami.fieldStrength;
    initParticles();
    buildFlowField();
  },

  disableKonami: () => {
    state.konamiMode = false;
    CONFIG.particleCount = 180;
    CONFIG.particleSpeed = 0.35;
    CONFIG.fieldNoiseScale = 0.0035;
    CONFIG.fieldStrength = 1.8;
    initParticles();
    buildFlowField();
  },

  toggleKonami: () => {
    if (state.konamiMode) window.CanvasAPI.disableKonami();
    else window.CanvasAPI.enableKonami();
  },

  isKonami: () => state.konamiMode,

  spawnBurst: spawnBurst,

  destroy: () => {
    cancelAnimationFrame(state.animationId);
    window.removeEventListener('resize', resize);
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mousedown', () => state.mouse.down = true);
    document.removeEventListener('mouseup', () => state.mouse.down = false);
    document.removeEventListener('touchmove', onTouchMove);
    document.removeEventListener('touchstart', onTouchStart);
    document.removeEventListener('touchend', () => state.mouse.down = false);
    document.removeEventListener('click', onClick);
  }
};

// Initialize when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCanvas);
} else {
  initCanvas();
}