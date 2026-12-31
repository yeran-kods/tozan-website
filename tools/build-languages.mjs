// Makes si/ and ja/ from the English pages, using the sentences in tools/translations.json.
// After changing an English page: update translations.json, then run `npm run languages`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const pages = ['index', 'visa', 'journey', 'photos', 'tips', 'privacy-policy', 'terms-of-service'];
const site = 'https://www.tozanpilgrimage.org/';
const locales = { si: 'si_LK', ja: 'ja_JP' };
const fonts = { si: 'Noto+Sans+Sinhala', ja: 'Noto+Sans+JP' };
const inline = '[^<]*(?:<(?:strong|a)(?: [^>]*)?>[^<]*</(?:strong|a)>[^<]*)*';
const element = new RegExp(`<(title|h1|h2|h3|p|li|summary|td|th|span|button|a|strong)((?: [^>]*)?)>(${inline})</\\1>`, 'g');
const attribute = /( (?:alt|title|aria-label)="|<meta (?:name="description"|property="og:(?:title|description)") content=")([^"]+)"/g;
const bare = (html) => html.replace(/<(\w+) [^>]*>/g, '<$1>').trim();
const skip = (text) => !/[A-Za-z]/.test(text.replace(/<[^>]+>|&\w+;/g, ''));

export function translate(html, lookup) {
  const [before, languages, after] = html.split(/(<div class="lang"[\s\S]*?<\/div>)/);
  const part = (text) => text
    .replace(element, (all, tag, attrs, inner) => {
      if (skip(inner)) return all;
      const opening = [...inner.matchAll(/<\w+[^>]*>/g)].map((m) => m[0]);
      const text = lookup(bare(inner)).replace(/<\w+>/g, () => opening.shift());
      return `<${tag}${attrs}>${text}</${tag}>`;
    })
    .replace(attribute, (all, start, text) => start + lookup(text) + '"');
  return part(before) + languages + part(after);
}

export function build(write = true) {
  const words = JSON.parse(readFileSync(new URL('translations.json', import.meta.url), 'utf8'));
  const missing = new Set();
  const used = new Set();
  for (const lang of ['si', 'ja']) {
    if (write) mkdirSync(new URL(lang, root), { recursive: true });
    for (const page of pages) {
      const english = readFileSync(new URL(page + '.html', root), 'utf8');
      const html = translate(english, (text) => {
        used.add(text);
        if (!words[text]?.[lang]) missing.add(text);
        return words[text]?.[lang] ?? text;
      })
        .replace('<html lang="en">', `<html lang="${lang}">`)
        .replace('content="en_US"', `content="${locales[lang]}"`)
        .replace(/(rel="canonical" href=|property="og:url" content=)"([^"]+)"/g, (all, start, address) => `${start}"${address.replace(site, site + lang + '/')}"`)
        .replace('family=Geist:wght@400;500;600', `family=Geist:wght@400;500;600&family=${fonts[lang]}:wght@400;500;600`)
        .replace(/(<div class="lang"[\s\S]*?<\/div>)|href="\/(?!assets|favicon|site\.webmanifest)/g, (all, switcher) => switcher
          ? switcher.replace(' aria-current="true"', '').replace(`hreflang="${lang}"`, `hreflang="${lang}" aria-current="true"`)
          : `href="/${lang}/`);
      if (write) writeFileSync(new URL(`${lang}/${page}.html`, root), html);
    }
  }
  return { missing: [...missing], unused: Object.keys(words).filter((w) => !used.has(w)) };
}

if (process.argv[1] === new URL(import.meta.url).pathname || process.argv[1]?.endsWith('build-languages.mjs')) {
  const { missing, unused } = build();
  unused.forEach((text) => console.warn('No longer used: ' + text));
  if (missing.length) {
    missing.forEach((text) => console.error('Not translated: ' + text));
    process.exit(1);
  }
  console.log('Sinhala and Japanese pages are up to date.');
}
