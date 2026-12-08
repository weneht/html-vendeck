// Eksport wyglądu vendeck.com do fabostore (products.vendeck.com) — żeby aplikacja wyglądała jak część strony.
// Źródłem prawdy jest strona (ten katalog) i tokeny marki; pliki w fabostore są WYGENEROWANE — nie edytuj ich tam.
//
// Użycie:  npm run export:fabostore            (wymaga wcześniejszego `npm run build` — ikony z public/)
//          FABOSTORE_DIR=/ścieżka npm run export:fabostore
//
// Co trafia do fabostore:
//   app/theme/templates/vendeck/{head,header,mobile_menu,footer}_{pl,en}.html   nagłówek, menu, stopka (szablony Django)
//   app/theme/static_src/vendeck/{theme,shared}.css                            tokeny (@theme) i style wspólne
//   app/theme/static/fonts/inter-tight-*.woff2, static/js/vendeck-nav.js, static/js/alpine-focus.min.js
//   app/theme/static/img/ (favicon i ikony PWA), app/theme/vendeck_brand.py (kolory manifestu PWA, adresy strony kontaktu)
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, SRC, OUT, readYaml, write } from './lib/util.mjs';
import { loadLogo } from './lib/components.mjs';
import { embedParts } from './lib/layout.mjs';
import { loadPages } from './lib/pages.mjs';
import { colors as C, themeCss } from './lib/tokens.mjs';

const FABO = path.resolve(process.env.FABOSTORE_DIR ?? path.join(os.homedir(), 'dev/django/fabostore'));
const THEME = path.join(FABO, 'app/theme');
try { await fs.access(path.join(THEME, 'templates/base.html')); } catch {
  throw new Error(`Nie znaleziono fabostore w ${FABO} — ustaw FABOSTORE_DIR`);
}
try { await fs.access(path.join(OUT, 'icons/icon-192.png')); } catch {
  throw new Error('Brak public/icons — uruchom najpierw `npm run build`');
}

const GEN = 'WYGENEROWANE z vendeck.com (~/dev/html/html-vendeck, scripts/export-fabostore.mjs) — nie edytuj ręcznie';
const site = await readYaml(path.join(SRC, 'data/site.yaml'));
const i18n = await readYaml(path.join(SRC, 'data/i18n.yaml'));
const pages = await loadPages(site);
await loadLogo();
const byKey = (key, lang) => pages.find((p) => p.data.key === key && p.lang === lang);

/* ---------- Szablony Django ---------- */
// Linki do fabostore z site.yaml → ścieżki względne (działają też na DEV) + stan aktywny z request.path
const extPath = (e) => new URL(e.href).pathname;
const embed = {
  href: extPath,
  current: (e) => `{% if "${extPath(e)}" in request.path %}aria-current="page"{% endif %}`,
  currentCls: 'aria-[current=page]:underline aria-[current=page]:decoration-brand aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[6px]',
  langSwitch: (cls) => `{% include "_partials/language_switch.html" with cls="${cls}" %}`,
  userSlot: '{% include "_partials/user_menu.html" %}',
  footerSlot: '{% include "_partials/footer_links.html" %}',
};

function checkDjango(name, html) {
  // Alpine używa pojedynczych klamer; podwójne lub {# zinterpretowałby Django
  const bad = html.replace(/\{%[^%]*%\}/g, '').match(/\{\{|\{#/);
  if (bad) throw new Error(`${name}: fragment wyglądający jak składnia Django: ${bad[0]}`);
  return html;
}

const files = {};
for (const lang of Object.keys(site.languages)) {
  const ctx = {
    site, lang, t: i18n[lang], pages, byKey, translations: () => [],
    page: { data: { key: '__fabostore' } }, // żadna pozycja menu vendeck.com nie jest bieżąca
    urlBase: site.baseURL,
    embed,
  };
  const parts = embedParts(ctx);
  parts.footer = parts.footer.replace(/© \d{4}/, '© {% now "Y" %}');
  parts.head = [
    `<meta name="theme-color" content="${C.navy}">`,
    `<link rel="icon" href="{% static 'img/favicon.svg' %}" type="image/svg+xml">`,
    `<link rel="icon" href="{% static 'img/favicon-32.png' %}" sizes="32x32" type="image/png">`,
    `<link rel="apple-touch-icon" href="{% static 'img/apple-touch-icon.png' %}">`,
    `<link rel="preload" href="{% static 'fonts/inter-tight-latin.woff2' %}" as="font" type="font/woff2" crossorigin>`,
    lang === 'pl' ? `<link rel="preload" href="{% static 'fonts/inter-tight-latin-ext.woff2' %}" as="font" type="font/woff2" crossorigin>` : '',
  ].filter(Boolean).join('\n');
  for (const [name, html] of Object.entries(parts)) {
    const load = name === 'head' ? '{% load static %}' : '';
    files[`templates/vendeck/${name.replace(/[A-Z]/g, (m) => '_' + m.toLowerCase())}_${lang}.html`] =
      `{# ${GEN} #}${load}\n${checkDjango(`${name}_${lang}`, html)}\n`;
  }
}

/* ---------- CSS ---------- */
files['static_src/vendeck/theme.css'] = themeCss(`${GEN}. Źródło: 01_identyfikacja/tokens/design-tokens.json`);
files['static_src/vendeck/shared.css'] = `/* ${GEN}. Źródło: src/css/shared.css */\n` + (await fs.readFile(path.join(SRC, 'css/shared.css'), 'utf8'));

/* ---------- JS: komponent rozwijanego menu ---------- */
const app = await fs.readFile(path.join(SRC, 'js/app.js'), 'utf8');
const nav = app.match(/\/\/ <fabostore>[^\n]*\n([\s\S]*?)\n\s*\/\/ <\/fabostore>/);
if (!nav) throw new Error('Brak bloku // <fabostore> … // </fabostore> w src/js/app.js');
files['static/js/vendeck-nav.js'] = `// ${GEN}. Źródło: src/js/app.js\ndocument.addEventListener('alpine:init', () => {\n  const Alpine = window.Alpine;\n${nav[1]}\n});\n`;

/* ---------- Kolory manifestu PWA (Python) ---------- */
const contactUrls = Object.keys(site.languages).map((l) => `    "${l}": "${site.baseURL}${byKey('contact', l).url}",`).join('\n');
files['vendeck_brand.py'] = `# ${GEN}.\n# Źródło: design tokens, site.yaml\nTHEME_COLOR = "${C.navy}"\nBACKGROUND_COLOR = "${C.paper}"\n` +
  `# Strona kontaktu vendeck.com w każdym języku\nCONTACT_URLS = {\n${contactUrls}\n}\n`;

for (const [rel, content] of Object.entries(files)) await write(path.join(THEME, rel), content);

/* ---------- Pliki binarne ---------- */
const NM = path.join(ROOT, 'node_modules');
const copies = [
  [path.join(NM, '@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2'), 'static/fonts/inter-tight-latin.woff2'],
  [path.join(NM, '@fontsource-variable/inter-tight/files/inter-tight-latin-ext-wght-normal.woff2'), 'static/fonts/inter-tight-latin-ext.woff2'],
  [path.join(NM, '@alpinejs/focus/dist/cdn.min.js'), 'static/js/alpine-focus.min.js'],
  [path.join(OUT, 'favicon.svg'), 'static/img/favicon.svg'],
  [path.join(OUT, 'icons/favicon-32.png'), 'static/img/favicon-32.png'],
  [path.join(OUT, 'icons/apple-touch-icon.png'), 'static/img/apple-touch-icon.png'],
  [path.join(OUT, 'icons/icon-192.png'), 'static/img/icon-192.png'],
  [path.join(OUT, 'icons/icon-512.png'), 'static/img/icon-512.png'],
  [path.join(OUT, 'icons/maskable-512.png'), 'static/img/icon-maskable-512.png'],
];
for (const [from, to] of copies) {
  await fs.mkdir(path.dirname(path.join(THEME, to)), { recursive: true });
  await fs.copyFile(from, path.join(THEME, to));
}

console.log(`fabostore: ${Object.keys(files).length} plików wygenerowanych + ${copies.length} skopiowanych → ${THEME}`);
console.log('Dalej w fabostore: npm run build (CSS) i sprawdzenie w przeglądarce.');
