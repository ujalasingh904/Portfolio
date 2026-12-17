# Ujala Singh · Portfolio

A static portfolio with an interactive Three.js desktop computer. Drag or use the arrow keys to rotate, press Home to reset, and click or press Enter to change the expression. The scene pauses offscreen and respects reduced motion. A WebP rendering provides a fallback for browsers without WebGL.

## Development

Use Node.js 26. Run `npm ci` and `npm start`, then visit http://127.0.0.1:4173. Reload to pick up edits.

## Deployment

Run `npm run build` and serve `dist/` as a static directory. The Vercel configuration selects a static build. The site needs no environment variables or email service.

Content and links live in `site/index.html`. The stylesheet, fonts, public résumé, scene and fallback art are under `site/`. The build copies the pinned Three.js, Simple Icons and Lucide distributions locally. No third-party runtime requests are needed.
