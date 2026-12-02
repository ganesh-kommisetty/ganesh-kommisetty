/**
 * EasterEggs.js - Delightful Interactions
 * Konami code, name glitch, time-based themes, click bursts
 */

// ==========================================================================
// Konami Code
// ==========================================================================
const KONAMI_SEQUENCE = [
  'ArrowUp', 'ArrowUp',
  'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight',
  'ArrowLeft', 'ArrowRight',
  'KeyB', 'KeyA'
];

const konamiState = {
  index: 0,
  enabled: false,
  indicator: null,
  hideTimer: null
};

function initKonami() {
  konamiState.indicator = document.getElementById('konami-indicator');

  document.addEventListener('keydown', onKeyDown);
}

function onKeyDown(e) {
  // Don't trigger if typing in input
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
    return;
  }

  const expected = KONAMI_SEQUENCE[konamiState.index];

  if (e.code === expected) {
    konamiState.index++;
    if (konamiState.index >= KONAMI_SEQUENCE.length) {
      activateKonami();
    }
  } else {
    // Partial match reset (allow overlapping sequences)
    if (e.code === KONAMI_SEQUENCE[0]) {
      konamiState.index = 1;
    } else {
      konamiState.index = 0;
    }
  }
}

function activateKonami() {
  if (konamiState.enabled) return;

  konamiState.enabled = true;
  konamiState.index = 0;

  // Trigger canvas konami mode
  if (window.CanvasAPI) {
    window.CanvasAPI.enableKonami();
  }

  // Show indicator
  showKonamiIndicator();

  // Add rainbow class to body for CSS effects
  document.body.classList.add('konami-active');

  // Trigger name glitch
  glitchName();

  // Play celebration burst at center
  if (window.CanvasAPI) {
    window.CanvasAPI.spawnBurst(window.innerWidth / 2, window.innerHeight / 2);
    setTimeout(() => window.CanvasAPI.spawnBurst(window.innerWidth / 2, window.innerHeight / 2), 200);
    setTimeout(() => window.CanvasAPI.spawnBurst(window.innerWidth / 2, window.innerHeight / 2), 400);
  }

  // Auto-disable after 30 seconds
  setTimeout(deactivateKonami, 30000);
}

function deactivateKonami() {
  if (!konamiState.enabled) return;

  konamiState.enabled = false;

  if (window.CanvasAPI) {
    window.CanvasAPI.disableKonami();
  }

  document.body.classList.remove('konami-active');
  hideKonamiIndicator();
}

function showKonamiIndicator() {
  if (!konamiState.indicator) return;

  konamiState.indicator.hidden = false;
  // Force reflow for animation
  konamiState.indicator.offsetHeight;
  konamiState.indicator.style.transform = 'translateX(-50%) translateY(0)';

  clearTimeout(konamiState.hideTimer);
  konamiState.hideTimer = setTimeout(hideKonamiIndicator, 4000);
}

function hideKonamiIndicator() {
  if (!konamiState.indicator) return;
  konamiState.indicator.style.transform = 'translateX(-50%) translateY(100px)';
  setTimeout(() => {
    if (!konamiState.enabled) konamiState.indicator.hidden = true;
  }, 500);
}

// ==========================================================================
// Name Glitch Effect
// ==========================================================================
function glitchName() {
  const nameEl = document.getElementById('hero-name');
  if (!nameEl) return;

  const originalText = nameEl.textContent;
  const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  let iterations = 0;
  const maxIterations = 15;

  function glitchStep() {
    if (iterations >= maxIterations) {
      nameEl.textContent = originalText;
      nameEl.style.animation = '';
      return;
    }

    let glitched = '';
    for (const char of originalText) {
      if (char === ' ') {
        glitched += ' ';
      } else if (Math.random() < 0.3) {
        glitched += glitchChars[Math.floor(Math.random() * glitchChars.length)];
      } else {
        glitched += char;
      }
    }

    nameEl.textContent = glitched;
    iterations++;

    setTimeout(glitchStep, 50 + Math.random() * 50);
  }

  // Add glitch animation
  nameEl.style.animation = 'glitch 0.1s infinite';

  // Add keyframes if not exists
  if (!document.getElementById('glitch-keyframes')) {
    const style = document.createElement('style');
    style.id = 'glitch-keyframes';
    style.textContent = `
      @keyframes glitch {
        0% { transform: translate(0); }
        20% { transform: translate(-2px, 1px); }
        40% { transform: translate(2px, -1px); }
        60% { transform: translate(-1px, 2px); }
        80% { transform: translate(1px, -2px); }
        100% { transform: translate(0); }
      }
    `;
    document.head.appendChild(style);
  }

  glitchStep();
}

// Trigger on name hover (with debounce)
let nameHoverTimer = null;
const nameEl = document.getElementById('hero-name');
if (nameEl) {
  nameEl.addEventListener('mouseenter', () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    nameHoverTimer = setTimeout(() => {
      glitchName();
    }, 800); // Requires 800ms hover
  });

  nameEl.addEventListener('mouseleave', () => {
    clearTimeout(nameHoverTimer);
  });
}

// ==========================================================================
// Time-Based Theme Shift
// ==========================================================================
function initTimeTheme() {
  // Only apply subtle shifts, not full theme changes
  updateTimeTheme();
  setInterval(updateTimeTheme, 60000); // Check every minute
}

function updateTimeTheme() {
  const hour = new Date().getHours();
  const root = document.documentElement;

  // Subtle background hue shift based on time
  let bgHue, bgSat, bgLight;

  if (hour >= 5 && hour < 7) {
    // Dawn - warm
    bgHue = 220; bgSat = 15; bgLight = 6;
  } else if (hour >= 7 && hour < 17) {
    // Day - neutral
    bgHue = 220; bgSat = 10; bgLight = 5;
  } else if (hour >= 17 && hour < 20) {
    // Dusk - warm purple
    bgHue = 260; bgSat = 15; bgLight = 5;
  } else {
    // Night - deep cool
    bgHue = 220; bgSat = 20; bgLight = 4;
  }

  // Only apply if not in konami mode
  if (!konamiState.enabled) {
    root.style.setProperty('--bg-deep', `hsl(${bgHue}, ${bgSat}%, ${bgLight}%)`);
  }
}

// ==========================================================================
// Rapid Click Burst (10 clicks = name particles)
// ==========================================================================
const clickState = {
  count: 0,
  timer: null,
  lastPos: { x: 0, y: 0 }
};

function initRapidClick() {
  document.addEventListener('click', onRapidClick);
}

function onRapidClick(e) {
  // Don't count clicks on interactive elements
  if (e.target.closest('a, button, .project-card, .cta-btn, .footer-link, input, textarea')) return;

  clickState.count++;
  clickState.lastPos = { x: e.clientX, y: e.clientY };

  clearTimeout(clickState.timer);
  clickState.timer = setTimeout(() => {
    clickState.count = 0;
  }, 1500); // Reset after 1.5s of no clicks

  if (clickState.count >= 10) {
    clickState.count = 0;
    spawnNameParticles(clickState.lastPos.x, clickState.lastPos.y);
  }
}

function spawnNameParticles(x, y) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const name = 'Ganesh';
  const chars = name.split('');

  chars.forEach((char, i) => {
    setTimeout(() => {
      if (window.CanvasAPI) {
        // Spawn burst at position with slight offset
        const offsetX = x + (Math.random() - 0.5) * 100;
        const offsetY = y + (Math.random() - 0.5) * 100;
        window.CanvasAPI.spawnBurst(offsetX, offsetY);
      }
    }, i * 80);
  });
}

// ==========================================================================
// Card Long Press / Middle Click → Detail Modal
// ==========================================================================
function initCardDetail() {
  const cards = document.querySelectorAll('.project-card');

  cards.forEach(card => {
    // Middle click
    card.addEventListener('auxclick', (e) => {
      if (e.button === 1) { // Middle button
        e.preventDefault();
        showCardDetail(card);
      }
    });

    // Long press (touch)
    let pressTimer = null;
    card.addEventListener('touchstart', (e) => {
      pressTimer = setTimeout(() => {
        showCardDetail(card);
        // Haptic feedback if available
        if (navigator.vibrate) navigator.vibrate(10);
      }, 600);
    }, { passive: true });

    card.addEventListener('touchend', () => clearTimeout(pressTimer));
    card.addEventListener('touchmove', () => clearTimeout(pressTimer));
  });
}

function showCardDetail(card) {
  const projectId = card.dataset.projectId;
  const project = window.CardsAPI?.projects?.find(p => p.id === projectId);
  if (!project) return;

  // Create modal
  const modal = document.createElement('div');
  modal.className = 'detail-modal';
  modal.innerHTML = `
    <div class="modal-backdrop" aria-hidden="true"></div>
    <div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button class="modal-close" aria-label="Close details">&times;</button>
      <div class="modal-header">
        <span class="modal-icon" aria-hidden="true">${project.icon}</span>
        <div>
          <h2 id="modal-title">${escapeHtml(project.title)}</h2>
          <p class="modal-tagline">${escapeHtml(project.tagline)}</p>
        </div>
      </div>
      <p class="modal-description">${escapeHtml(project.description)}</p>
      <div class="modal-tags">
        ${project.tags.map(tag => `<span class="project-tag">${escapeHtml(tag)}</span>`).join('')}
      </div>
      <div class="modal-links">
        <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="project-link">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
          View Code
        </a>
        ${project.demo && project.demo !== '#' ? `
          <a href="${project.demo}" target="_blank" rel="noopener noreferrer" class="project-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            Live Demo
          </a>
        ` : ''}
      </div>
    </div>
  `;

  // Add styles if not present
  if (!document.getElementById('modal-styles')) {
    const style = document.createElement('style');
    style.id = 'modal-styles';
    style.textContent = `
      .detail-modal {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        animation: modalFadeIn 200ms var(--ease-out);
      }
      .modal-backdrop {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(4px);
      }
      .modal-content {
        position: relative;
        background: var(--bg-elevated);
        border: 1px solid var(--card-border);
        border-radius: var(--radius-xl);
        padding: var(--space-8);
        max-width: 500px;
        width: 100%;
        max-height: 85vh;
        overflow-y: auto;
        box-shadow: var(--shadow-lg);
        animation: modalSlideUp 300ms var(--ease-spring);
      }
      @keyframes modalFadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes modalSlideUp { from { opacity: 0; transform: translateY(20px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
      .modal-close {
        position: absolute;
        top: var(--space-4);
        right: var(--space-4);
        width: 36px;
        height: 36px;
        border: none;
        background: var(--bg-card);
        border: 1px solid var(--card-border);
        border-radius: var(--radius-full);
        color: var(--fg-muted);
        font-size: 1.5rem;
        line-height: 1;
        cursor: pointer;
        transition: all var(--duration-fast) var(--ease-out);
      }
      .modal-close:hover { color: var(--accent-cyan); border-color: var(--accent-cyan); }
      .modal-header { display: flex; gap: var(--space-4); margin-bottom: var(--space-4); }
      .modal-icon { font-size: 2.5rem; }
      .modal-header h2 { font-family: var(--font-display); font-size: var(--text-xl); margin-bottom: var(--space-1); }
      .modal-tagline { color: var(--fg-muted); font-size: var(--text-sm); }
      .modal-description { color: var(--fg-muted); line-height: 1.7; margin-bottom: var(--space-4); }
      .modal-tags { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-bottom: var(--space-6); }
      .modal-links { display: flex; gap: var(--space-3); flex-wrap: wrap; }
      @media (max-width: 480px) {
        .modal-content { padding: var(--space-6); margin: var(--space-4); }
        .modal-header { flex-direction: column; gap: var(--space-2); }
      }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';

  // Focus trap
  const closeBtn = modal.querySelector('.modal-close');
  const focusableElements = modal.querySelectorAll('button, a');
  let focusIndex = 0;

  closeBtn.focus();

  function handleKeyDown(e) {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') {
      e.preventDefault();
      focusIndex = (focusIndex + (e.shiftKey ? -1 : 1) + focusableElements.length) % focusableElements.length;
      focusableElements[focusIndex].focus();
    }
  }

  function closeModal() {
    document.removeEventListener('keydown', handleKeyDown);
    modal.style.animation = 'modalFadeIn 150ms var(--ease-in) reverse';
    setTimeout(() => {
      modal.remove();
      document.body.style.overflow = '';
    }, 150);
  }

  modal.querySelector('.modal-backdrop').addEventListener('click', closeModal);
  closeBtn.addEventListener('click', closeModal);
  document.addEventListener('keydown', handleKeyDown);
}

// ==========================================================================
// Utility
// ==========================================================================
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==========================================================================
// Initialize All Easter Eggs
// ==========================================================================
function initEasterEggs() {
  initKonami();
  initTimeTheme();
  initRapidClick();
  initCardDetail();

  // Add konami-active styles
  const style = document.createElement('style');
  style.id = 'konami-styles';
  style.textContent = `
    .konami-active .hero-name {
      animation: konamiRainbow 3s linear infinite;
      background: linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #00ffff, #4b0082, #8f00ff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      background-size: 400% 400%;
    }
    @keyframes konamiRainbow {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
    .konami-active .project-card:hover::before {
      background: linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #00ffff, #4b0082, #8f00ff);
      background-size: 400% 400%;
      animation: konamiRainbow 3s linear infinite;
    }
    .konami-active .cta-primary {
      background: linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #00ffff, #4b0082, #8f00ff);
      background-size: 400% 400%;
      animation: konamiRainbow 3s linear infinite;
    }
    .konami-active .footer-link:hover {
      border-color: #ff0000 !important;
      color: #ff0000 !important;
    }
  `;
  document.head.appendChild(style);
}

// Auto-init
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEasterEggs);
} else {
  initEasterEggs();
}

// Public API
window.EasterEggsAPI = {
  konami: {
    activate: activateKonami,
    deactivate: deactivateKonami,
    isActive: () => konamiState.enabled
  },
  glitchName,
  spawnNameParticles
};