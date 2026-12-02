/**
 * Cards.js - Project Card Data & Rendering
 * Floating project cards with morphing hover animations
 */

// ==========================================================================
// Project Data
// ==========================================================================
const PROJECTS = [
  {
    id: 'living-canvas',
    title: 'Living Canvas',
    tagline: 'This profile — generative art meets portfolio',
    description: 'An interactive generative canvas with flow-field particles that respond to mouse movement. Click to spawn bursts. Konami code unlocks party mode. Built vanilla to demonstrate creative coding fundamentals.',
    tags: ['Vanilla JS', 'Canvas API', 'Generative Art', 'CSS Animations'],
    link: 'https://github.com/ganesh-kommisetty/living-canvas',
    demo: '#',
    accent: 'var(--accent-cyan)',
    glow: 'var(--glow-cyan)',
    icon: '🎨'
  },
  {
    id: 'terminal-portfolio',
    title: 'Terminal Portfolio',
    tagline: 'A fake terminal you can actually type in',
    description: 'Retro CRT terminal interface with working commands: whoami, ls, projects, skills, contact. Easter eggs for sudo, matrix mode, and konami code. Green phosphor glow with scanline shader.',
    tags: ['React', 'TypeScript', 'xterm.js', 'CSS Shaders'],
    link: 'https://github.com/ganesh-kommisetty/terminal-portfolio',
    demo: 'https://terminal-portfolio.vercel.app',
    accent: 'var(--accent-amber)',
    glow: 'var(--glow-amber)',
    icon: '💻'
  },
  {
    id: 'motion-toolkit',
    title: 'Motion Toolkit',
    tagline: 'Animation primitives that feel right',
    description: 'A lightweight animation library built on WAAPI and CSS. Springs, stagger, scroll-reveal, drag-to-dismiss — all under 3kb. No dependencies. Designed to pass Emil Kowalski\'s animation review.',
    tags: ['WAAPI', 'TypeScript', 'Motion Design', 'Zero Deps'],
    link: 'https://github.com/ganesh-kommisetty/motion-toolkit',
    demo: 'https://motion-toolkit.dev',
    accent: 'var(--accent-magenta)',
    glow: 'var(--glow-magenta)',
    icon: '✨'
  },
  {
    id: 'data-viz-playground',
    title: 'Data Viz Playground',
    tagline: 'Interactive charts that explain themselves',
    description: 'A component library for accessible, animated data visualizations. Bar races, animated treemaps, force-directed graphs. Built-in reduced motion, high contrast, and screen reader support.',
    tags: ['D3.js', 'React', 'Accessibility', 'TypeScript'],
    link: 'https://github.com/ganesh-kommisetty/data-viz-playground',
    demo: 'https://dataviz-playground.dev',
    accent: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.4)',
    icon: '📊'
  },
  {
    id: 'shader-lab',
    title: 'Shader Lab',
    tagline: 'Real-time GLSL sandbox in the browser',
    description: 'Write fragment shaders with live preview. Error overlay, uniform controls, texture inputs, audio reactivity. Export as video or shareable URL. Powered by WebGL2 and CodeMirror.',
    tags: ['WebGL2', 'GLSL', 'CodeMirror', 'WASM'],
    link: 'https://github.com/ganesh-kommisetty/shader-lab',
    demo: 'https://shader-lab.dev',
    accent: '#f0abfc',
    glow: 'rgba(240, 171, 252, 0.4)',
    icon: '🌈'
  },
  {
    id: 'a11y-animation',
    title: 'A11y Animation Guide',
    tagline: 'Making motion inclusive by default',
    description: 'Interactive guide to accessible animations: prefers-reduced-motion patterns, vestibular-safe defaults, focus management during transitions. Live code examples you can copy.',
    tags: ['Accessibility', 'CSS', 'Web Standards', 'Education'],
    link: 'https://github.com/ganesh-kommisetty/a11y-animation-guide',
    demo: 'https://a11y-animation.dev',
    accent: '#34d399',
    glow: 'rgba(52, 211, 153, 0.4)',
    icon: '♿'
  }
];

// ==========================================================================
// Card Rendering
// ==========================================================================
function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  grid.innerHTML = PROJECTS.map((project, index) => createProjectCard(project, index)).join('');

  // Add entrance animation observer
  observeCardEntrance();

  // Add parallax effect
  initCardParallax();
}

function createProjectCard(project, index) {
  const accentVar = project.accent.startsWith('var(') ? project.accent : `--card-accent: ${project.accent}`;
  const glowVar = project.glow.startsWith('var(') ? project.glow : `--card-glow: ${project.glow}`;

  return `
    <article class="project-card" role="listitem" style="${accentVar}; ${glowVar};" data-project-id="${project.id}">
      <div class="project-card-header">
        <div class="project-icon" aria-hidden="true">${project.icon}</div>
        <div class="project-info">
          <h3 class="project-title">${escapeHtml(project.title)}</h3>
          <p class="project-tagline">${escapeHtml(project.tagline)}</p>
        </div>
      </div>
      <p class="project-description">${escapeHtml(project.description)}</p>
      <div class="project-tags" role="list" aria-label="Technologies used">
        ${project.tags.map(tag => `<span class="project-tag" role="listitem">${escapeHtml(tag)}</span>`).join('')}
      </div>
      <div class="project-links">
        <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="project-link" aria-label="View ${project.title} on GitHub">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
          Code
        </a>
        ${project.demo && project.demo !== '#' ? `
          <a href="${project.demo}" target="_blank" rel="noopener noreferrer" class="project-link" aria-label="View ${project.title} demo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            Demo
          </a>
        ` : ''}
      </div>
    </article>
  `;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==========================================================================
// Entrance Animation Observer
// ==========================================================================
function observeCardEntrance() {
  const cards = document.querySelectorAll('.project-card');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cards.forEach(card => card.style.opacity = '1');
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '100px',
    threshold: 0.1
  });

  cards.forEach(card => {
    card.style.animationPlayState = 'paused';
    observer.observe(card);
  });
}

// ==========================================================================
// Card Parallax Effect
// ==========================================================================
function initCardParallax() {
  const cards = document.querySelectorAll('.project-card');
  if (cards.length === 0) return;

  let mouseX = 0;
  let mouseY = 0;
  let rafId = null;

  function onMouseMove(e) {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;

    if (!rafId) {
      rafId = requestAnimationFrame(updateParallax);
    }
  }

  function updateParallax() {
    rafId = null;

    // Check reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    cards.forEach((card, index) => {
      // Staggered parallax intensity
      const intensity = 8 + index * 2;
      const x = mouseX * intensity;
      const y = mouseY * intensity;

      // Apply with spring-like smoothing
      card.style.transform = `translate(${x}px, ${y}px)`;
    });
  }

  document.addEventListener('mousemove', onMouseMove, { passive: true });

  // Cleanup on reduced motion change
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
    if (e.matches) {
      cards.forEach(card => card.style.transform = '');
      document.removeEventListener('mousemove', onMouseMove);
    } else {
      document.addEventListener('mousemove', onMouseMove, { passive: true });
    }
  });
}

// ==========================================================================
// Public API
// ==========================================================================
window.CardsAPI = {
  render: renderProjects,
  projects: PROJECTS
};

// Auto-render when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderProjects);
} else {
  renderProjects();
}