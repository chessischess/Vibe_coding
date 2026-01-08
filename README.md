# Acme Co. — Simple 3-page Business Template

Files added:

- `index.html` — Home
- `team.html` — Our Team
- `contact.html` — Contact (client-side form)
- `css/styles.css` — Styles

How to use:

1. Open `index.html` in your browser (double-click or use Live Server).
2. Edit text, replace placeholder images, and wire the contact form to your backend if needed.

Want me to:

- add a deploy configuration (GitHub Pages / Netlify)
- convert to a simple React/Vue starter
- add more pages or sample content

Tell me which and I’ll continue.

**Deploy**

- GitHub Pages (automatic): push this repo to GitHub. The workflow in `.github/workflows/gh-pages.yml` will publish the repository root to the `gh-pages` branch on every push to `main`/`master`.
- Netlify: connect the repository in Netlify and set the publish directory to the repository root. A sample `netlify.toml` is included.

Quick checks:

1. Ensure your default branch is named `main` or `master` (or edit the workflow triggers).
2. To preview locally, open `index.html` or use a static server (e.g., `npx serve .`).

**Theme switcher**

This template includes a theme selector in the header. Open any page and choose between `Default`, `Dark`, `Warm`, or `Teal`. The selection is persisted in your browser's `localStorage`.

Now includes 7 theme options with animated icons: `Default`, `Dark`, `Warm`, `Teal`, `Sunset`, `Lavender`, and `Forest`.

Tip: click an icon in the header to apply that theme. The active icon will gain a highlight and a short pop animation.
