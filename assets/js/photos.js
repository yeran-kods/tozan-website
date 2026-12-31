(() => {
  const HOST = 'pub-b6d85dc4453b487d879f35b1669c3da2.r2.dev/';
  const PAGE = 48;
  const full = (f) => 'https://' + HOST + f;
  const thumb = (f, w) => 'https://images.weserv.nl/?url=' + HOST + f + '&w=' + w + '&h=' + w + '&fit=cover&output=webp&q=76';
  // Albums marked "bigFiles" hold 10-20 MB originals, so the viewer shows a screen-sized copy instead.
  const large = (f) => !bigFiles ? full(f) : 'https://images.weserv.nl/?url=' + HOST + f + '&w=2400&we&output=webp&q=82';
  const isVideo = (f) => /\.(mp4|mov|webm)$/i.test(f);
  const $ = (id) => document.getElementById(id);
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const count = (a) => a.sets.reduce((n, s) => n + s.items.length, 0);

  let items = [];
  let shown = 0;
  let current = 0;
  let stripItems = null;
  let bigFiles = false;

  // Videos use a saved still, assets/video-stills/<file name>.webp. If there is none, the browser shows a frame of the video itself.
  function videoTile(button, file) {
    const name = file.split('/').pop().replace(/\.\w+$/, '').replace(/%20/g, '-');
    const img = el('img', { alt: '', loading: 'lazy' });
    img.addEventListener('error', () => img.replaceWith(
      el('video', { src: full(file) + '#t=1', preload: 'metadata', muted: true, playsInline: true, tabIndex: -1 }),
    ), { once: true });
    img.src = 'assets/video-stills/' + name + '.webp';
    button.classList.add('is-video');
    button.append(img);
  }

  function showAlbums() {
    $('album').hidden = true;
    $('albums').hidden = false;
    document.title = 'Photos | Tozan Guide';
  }

  function showAlbum(album) {
    $('albums').hidden = true;
    $('album').hidden = false;
    bigFiles = Boolean(album.bigFiles);
    $('album-title').textContent = album.title;
    $('album-note').textContent = album.note + ' · ' + count(album) + ' photos and videos';
    document.title = album.title + ' photos | Tozan Guide';
    const filters = $('filters');
    filters.replaceChildren();
    const groups = album.sets.length > 1
      ? [{ name: 'All', items: album.sets.flatMap((s) => s.items) }, ...album.sets]
      : album.sets;
    groups.forEach((group, i) => {
      const chip = el('button', { type: 'button', className: 'chip', textContent: group.name + ' (' + group.items.length + ')' });
      chip.addEventListener('click', () => select(group, chip));
      filters.append(chip);
      if (i === 0) select(group, chip);
    });
  }

  function select(group, chip) {
    [...$('filters').children].forEach((c) => c.setAttribute('aria-pressed', c === chip));
    items = group.items;
    shown = 0;
    $('thumbs').replaceChildren();
    more();
  }

  function more() {
    items.slice(shown, shown + PAGE).forEach((file, offset) => {
      const index = shown + offset;
      const button = el('button', { type: 'button' });
      button.setAttribute('aria-label', (isVideo(file) ? 'Play video ' : 'Open photo ') + (index + 1));
      if (isVideo(file)) videoTile(button, file);
      else button.append(el('img', { src: thumb(file, 400), alt: '', loading: 'lazy' }));
      button.addEventListener('click', () => open(index));
      $('thumbs').append(button);
    });
    shown = Math.min(shown + PAGE, items.length);
    $('more').hidden = shown >= items.length;
  }

  function buildStrip() {
    if (stripItems === items) return;
    stripItems = items;
    $('strip').replaceChildren(...items.map((file, i) => {
      const button = el('button', { type: 'button' });
      button.setAttribute('aria-label', (isVideo(file) ? 'Video ' : 'Photo ') + (i + 1));
      if (isVideo(file)) videoTile(button, file);
      else button.append(el('img', { src: thumb(file, 400), alt: '', loading: 'lazy' }));
      button.addEventListener('click', () => open(i));
      return button;
    }));
  }

  function photo(file) {
    const img = el('img', { alt: 'Photo ' + (items.indexOf(file) + 1) });
    img.addEventListener('error', () => { img.src = full(file); }, { once: true });
    img.addEventListener('load', () => { if (img.isConnected) $('stage').classList.remove('loading'); });
    img.src = large(file);
    return img;
  }

  function open(index) {
    current = (index + items.length) % items.length;
    const file = items[current];
    $('stage').classList.toggle('loading', !isVideo(file));
    $('stage').replaceChildren(isVideo(file)
      ? el('video', { src: full(file), controls: true, autoplay: true, playsInline: true })
      : photo(file));
    $('position').textContent = current + 1 + ' / ' + items.length;
    buildStrip();
    const wasOpen = $('viewer').open;
    if (!wasOpen) $('viewer').showModal();
    const strip = $('strip');
    strip.querySelector('[aria-current]')?.removeAttribute('aria-current');
    const active = strip.children[current];
    active.setAttribute('aria-current', 'true');
    strip.scrollTo({ left: active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2, behavior: wasOpen ? 'smooth' : 'auto' });
    // Load the neighbours early so moving on feels instant.
    [current + 1, current - 1].forEach((i) => {
      const near = items[(i + items.length) % items.length];
      if (!isVideo(near)) new Image().src = large(near);
    });
  }

  function route() {
    const album = window.ALBUMS.find((a) => a.id === location.hash.slice(1));
    if (album) showAlbum(album);
    else showAlbums();
    window.scrollTo(0, 0);
  }

  window.ALBUMS.forEach((album) => {
    const first = album.cover || album.sets[0].items.find((f) => !isVideo(f));
    const link = el('a', { className: 'album', href: '#' + album.id });
    link.append(
      el('img', { src: thumb(first, 600), alt: '', loading: 'lazy' }),
      el('strong', { textContent: album.title }),
      el('span', { textContent: album.note + ' · ' + count(album) + ' items' }),
    );
    $('album-grid').append(link);
  });

  $('more').addEventListener('click', more);
  $('prev').addEventListener('click', () => open(current - 1));
  $('next').addEventListener('click', () => open(current + 1));
  $('close').addEventListener('click', () => $('viewer').close());
  $('viewer').addEventListener('close', () => $('stage').replaceChildren());
  $('viewer').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') open(current - 1);
    if (e.key === 'ArrowRight') open(current + 1);
  });
  $('stage').addEventListener('click', (e) => { if (e.target === $('stage')) $('viewer').close(); });
  let startX = null;
  $('stage').addEventListener('touchstart', (e) => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  $('stage').addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) open(current + (dx < 0 ? 1 : -1));
  });
  window.addEventListener('hashchange', route);
  route();
})();
