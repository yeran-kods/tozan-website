# Tozan Guide

Static travel guide for Sri Lankan members: passport and visa, journey and packing, and group photos. No build step.

- Pages: `index.html`, `visa.html`, `journey.html`, `photos.html`, `tips.html`
- Style: `assets/css/site.css`
- Photos: add file names in `assets/js/photos-data.js` (files are stored in the R2 bucket)
- Videos: listed the same way. The tile shows `assets/video-stills/<file name>.webp` (square, 480px) if there is one, otherwise a frame of the video itself
- Sign-in: `login.html` and `assets/js/gate.js`. This is not real security; the code is public.
- Preview: `npm run dev`
- Deploy: pushing to `main` publishes to GitHub Pages
