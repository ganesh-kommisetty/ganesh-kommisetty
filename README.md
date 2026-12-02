# Ganesh Kommisetty — Living Canvas Profile

An interactive, playful GitHub profile built as a **living canvas** with generative art that responds to your presence.

## ✨ Features

- **Generative Flow Field Canvas** — Particles flow and respond to mouse movement
- **Interactive Project Cards** — Floating cards with morphing hover animations
- **Easter Eggs** — Konami code, name glitch, rapid-click name particles, long-press card details
- **Fully Accessible** — Respects `prefers-reduced-motion`, high contrast, keyboard navigation
- **Zero Dependencies** — Vanilla JS, CSS, HTML only (~15KB gzipped)
- **Offline Ready** — Service Worker caches everything

## 🎮 Easter Eggs

| Trigger | Effect |
|---------|--------|
| `↑↑↓↓←→←→BA` (Konami) | Rainbow party mode for 30s |
| Hover name 800ms | Glitch text effect |
| Click canvas | Particle burst |
| 10 rapid clicks | "Ganesh" spelled in particles |
| Middle-click / long-press card | Full detail modal |

## 🚀 Quick Start

```bash
# Serve locally
npx serve .
# or
python3 -m http.server 8000
```

Open `http://localhost:3000` (or 8000) in your browser.

## 📁 Project Structure

```
profile/
├── index.html          # Main HTML
├── styles.css          # All styles (design tokens, animations, responsive)
├── canvas.js           # Generative flow field particle system
├── cards.js            # Project data & card rendering
├── easter-eggs.js      # Konami, glitch, time-theme, modals
├── main.js             # App entry, SW registration, debug API
├── sw.js               # Service worker for offline
└── .github/workflows/  # GitHub Pages deploy
```

## 🛠 Customization

### Update Projects
Edit `PROJECTS` array in `cards.js`:

```js
const PROJECTS = [
  {
    id: 'my-project',
    title: 'Project Name',
    tagline: 'One-line hook',
    description: 'What it does, why it matters.',
    tags: ['React', 'TypeScript'],
    link: 'https://github.com/you/repo',
    demo: 'https://demo.url',
    accent: 'var(--accent-cyan)',
    glow: 'var(--glow-cyan)',
    icon: '🚀'
  }
];
```

### Adjust Canvas Behavior
Modify `CONFIG` in `canvas.js`:

```js
const CONFIG = {
  particleCount: 180,        // More = denser, heavier
  particleSpeed: 0.35,       // Flow speed
  fieldNoiseScale: 0.0035,   // Flow complexity
  mouseRadius: 180,          // Interaction distance
  // ...
};
```

### Change Colors
Edit CSS custom properties in `styles.css`:

```css
:root {
  --accent-cyan: #06b6d4;
  --accent-magenta: #d946ef;
  --accent-amber: #fbbf24;
  --bg-deep: #0a0e17;
  /* ... */
}
```

## ♿ Accessibility

- **Reduced Motion**: All animations disable, canvas hides
- **High Contrast**: Borders strengthen, transparency reduces
- **Keyboard**: Full focus management, visible focus rings
- **Screen Readers**: Semantic HTML, ARIA labels, canvas description
- **Color Contrast**: WCAG AA compliant

## 📦 Deployment

### GitHub Pages (Automatic)
1. Push to `main` branch
2. GitHub Actions builds & deploys
3. Available at `https://ganesh-kommisetty.github.io/profile/`

Enable in repo Settings → Pages → Source: "GitHub Actions"

### Manual Deploy
```bash
# Any static host
npx serve . -p 3000
# or upload to Netlify, Vercel, Cloudflare Pages
```

## 🔧 Debug Console

Open DevTools console for API:

```js
// Toggle Konami mode
ProfileDebug.toggleKonami()

// Refresh cards
ProfileDebug.refreshCards()

// Check state
ProfileDebug.logState()
```

## 📄 License

MIT — Feel free to fork and make it yours!

---

Built with vanilla JS & CSS • Inspired by Emil Kowalski's animation philosophy