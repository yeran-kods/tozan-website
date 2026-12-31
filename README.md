# Tozan Guide

Static travel guide for Sri Lankan members: passport and visa, journey and packing, and group photos. No build step.

- Pages: `index.html`, `visa.html`, `journey.html`, `photos.html`, `tips.html`
- Style: `assets/css/site.css`
- Photos: add file names in `assets/js/photos-data.js` (files are stored in the R2 bucket)
- Videos: listed the same way. The tile shows `assets/video-stills/<file name>.webp` (square, 480px) if there is one, otherwise a frame of the video itself
- Languages: `si/` and `ja/` are made from the English pages. Do not edit them by hand. Change the English page and `tools/translations.json`, then run `npm run languages`. Words for the photo albums are at the top of `assets/js/photos.js`
- Google: the guide pages may be listed. `photos.html` and the legal pages are marked `noindex` on purpose. A new guide page needs the same tags in its head as `visa.html`, and lines in `sitemap.xml`
- Shared links show `assets/share.jpg`
- Preview: `npm run dev`
- Deploy: pushing to `main` publishes to GitHub Pages
