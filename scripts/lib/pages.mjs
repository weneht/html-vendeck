// Wczytanie stron z src/content/<lang>/ (front matter + treść) — dla build.mjs
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { ROOT, SRC, parseFront, walk } from './util.mjs';

/** Strony ze `status: draft` — pomijane w buildzie produkcyjnym (w `npm run dev` widoczne: INCLUDE_DRAFTS=1). */
export const includeDrafts = () => process.env.INCLUDE_DRAFTS === '1';
export const skippedDrafts = [];

export async function loadPages(site) {
  const pages = [];
  for (const lang of Object.keys(site.languages)) {
    const dir = path.join(SRC, 'content', lang);
    for (const file of await walk(dir, /\.(html|md)$/)) {
      const rel = path.relative(dir, file).split(path.sep).join('/');
      const { data, body } = parseFront(await fs.readFile(file, 'utf8'));
      const slug = rel.replace(/\.(html|md)$/, '').replace(/(^|\/)_?index$/, '');
      const prefix = site.languages[lang].prefix;
      const url = data.url ?? `${prefix}/${slug ? slug + '/' : ''}`;
      const isFaqItem = /^faq\/(?!_index)/.test(rel);
      if (!data.key) throw new Error(`Brak "key" w ${file}`);
      if (data.status === 'draft' && !includeDrafts()) { skippedDrafts.push({ key: data.key, lang, file: path.relative(ROOT, file) }); continue; }
      pages.push({
        lang, file: path.relative(ROOT, file), url, body, md: file.endsWith('.md'),
        slug: slug.split('/').at(-1),
        isHome: data.key === 'home',
        isFaqItem,
        mtime: (await fs.stat(file)).mtime,
        data: { layout: 'page', hero: 'gallery/vendeck-019.jpg', ...(isFaqItem ? { parent: 'faq' } : {}), ...data },
      });
    }
  }
  return pages;
}
