(() => {
  // Words this page adds by itself. Anything not listed stays in English.
  const lang = document.documentElement.lang;
  const words = {
    si: {
      'Photos | Tozan Guide': 'ඡායාරූප | Tozan මාර්ගෝපදේශය',
      '{n} photos | Tozan Guide': '{n} ඡායාරූප | Tozan මාර්ගෝපදේශය',
      '{n} photos and videos': 'ඡායාරූප සහ වීඩියෝ {n}',
      '{n} items': 'අයිතම {n}',
      'Play video {n}': 'වීඩියෝ {n} ධාවනය කරන්න',
      'Open photo {n}': 'ඡායාරූප {n} විවෘත කරන්න',
      'Video {n}': 'වීඩියෝ {n}',
      'Photo {n}': 'ඡායාරූප {n}',
      'Mr. Dhammika and group': 'ධම්මික මහතා සහ කණ්ඩායම',
      'Group pilgrimage': 'කණ්ඩායම් වන්දනා ගමන',
      'Earlier journeys': 'පෙර ගමන්',
      'From the archive': 'පැරණි ඡායාරූප එකතුවෙන්',
      '2006 & 2009': '2006 සහ 2009',
      'All': 'සියල්ල',
      'Members & groups': 'සාමාජිකයන් සහ කණ්ඩායම්',
      'Taisekiji grounds': 'ටයිසෙකිජි භූමිය',
      'Mt. Fuji': 'ෆුජි කන්ද',
      'Special days': 'විශේෂ දින',
      'The journey': 'ගමන',
      'Hotels': 'හෝටල්',
      'Places & food': 'ස්ථාන සහ ආහාර',
      'Maps & guides': 'සිතියම් සහ මාර්ගෝපදේශ',
      'Videos': 'වීඩියෝ',
    },
    ja: {
      'Photos | Tozan Guide': '写真 | 登山ガイド',
      '{n} photos | Tozan Guide': '{n}の写真 | 登山ガイド',
      '{n} photos and videos': '写真と動画 {n}点',
      '{n} items': '{n}点',
      'Play video {n}': '動画{n}を再生',
      'Open photo {n}': '写真{n}を開く',
      'Video {n}': '動画{n}',
      'Photo {n}': '写真{n}',
      'Mr. Dhammika and group': 'ダンミカさんとグループ',
      'Group pilgrimage': '団体登山',
      'Earlier journeys': '以前の旅',
      'From the archive': '昔の写真から',
      '2006 & 2009': '2006年・2009年',
      '2002': '2002年',
      'All': 'すべて',
      'Members & groups': 'メンバーと集合写真',
      'Taisekiji grounds': '大石寺の境内',
      'Mt. Fuji': '富士山',
      'Special days': '特別な日',
      'The journey': '旅の様子',
      'Hotels': 'ホテル',
      'Places & food': '訪れた場所と食事',
      'Maps & guides': '地図と案内',
      'Videos': '動画',
    },
  }[lang] || {};
  const say = (text, n) => (words[text] || text).replace('{n}', n);
  // "March 2026" in each language. Browsers often have no Sinhala month names, so they are listed here.
  const months = 'January February March April May June July August September October November December'.split(' ');
  const sinhalaMonths = 'ජනවාරි පෙබරවාරි මාර්තු අප්\u200Dරේල් මැයි ජූනි ජූලි අගෝස්තු සැප්තැම්බර් ඔක්තෝබර් නොවැම්බර් දෙසැම්බර්'.split(' ');
  const albumTitle = (title) => {
    const [name, year] = title.split(' ');
    const month = months.indexOf(name);
    if (month < 0) return say(title);
    return { si: year + ' ' + sinhalaMonths[month], ja: year + '年' + (month + 1) + '月' }[lang] || title;
  };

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
    img.src = '/assets/video-stills/' + name + '.webp';
    button.classList.add('is-video');
    button.append(img);
  }

  function showAlbums() {
    $('album').hidden = true;
    $('albums').hidden = false;
    document.title = say('Photos | Tozan Guide');
  }

  function showAlbum(album) {
    $('albums').hidden = true;
    $('album').hidden = false;
    bigFiles = Boolean(album.bigFiles);
    $('album-title').textContent = albumTitle(album.title);
    $('album-note').textContent = say(album.note) + ' · ' + say('{n} photos and videos', count(album));
    document.title = say('{n} photos | Tozan Guide', albumTitle(album.title));
    const filters = $('filters');
    filters.replaceChildren();
    const groups = album.sets.length > 1
      ? [{ name: 'All', items: album.sets.flatMap((s) => s.items) }, ...album.sets]
      : album.sets;
    groups.forEach((group, i) => {
      const chip = el('button', { type: 'button', className: 'chip', textContent: say(group.name) + ' (' + group.items.length + ')' });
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
      button.setAttribute('aria-label', say(isVideo(file) ? 'Play video {n}' : 'Open photo {n}', index + 1));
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
      button.setAttribute('aria-label', say(isVideo(file) ? 'Video {n}' : 'Photo {n}', i + 1));
      if (isVideo(file)) videoTile(button, file);
      else button.append(el('img', { src: thumb(file, 400), alt: '', loading: 'lazy' }));
      button.addEventListener('click', () => open(i));
      return button;
    }));
  }

  function photo(file) {
    const img = el('img', { alt: say('Photo {n}', items.indexOf(file) + 1) });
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
    // "coverAt" picks which part of a tall cover photo shows, for example "center 90%" for near the bottom.
    const cover = el('img', { src: album.coverAt ? 'https://images.weserv.nl/?url=' + HOST + first + '&w=900&output=webp&q=80' : thumb(first, 600), alt: '', loading: 'lazy' });
    if (album.coverAt) cover.style.objectPosition = album.coverAt;
    link.append(
      cover,
      el('strong', { textContent: albumTitle(album.title) }),
      el('span', { textContent: say(album.note) + ' · ' + say('{n} items', count(album)) }),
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
