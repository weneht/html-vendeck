import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import yaml from 'js-yaml';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const SRC = path.join(ROOT, 'src');
export const OUT = path.join(ROOT, 'public');
export const CACHE = path.join(ROOT, '.cache');
// Repozytorium marki (tokeny, logo) — inna ścieżka: VENDECK_BRAND_DIR=…
export const BRAND_DIR = path.resolve(process.env.VENDECK_BRAND_DIR ?? path.join(os.homedir(), 'work/vendeck'));

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Usuwa tagi HTML (np. do meta description z treści) */
export const stripTags = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export const readYaml = async (f) => yaml.load(await fs.readFile(f, 'utf8'));

/** Front matter YAML między liniami --- */
export function parseFront(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: text };
  return { data: yaml.load(m[1]) || {}, body: text.slice(m[0].length) };
}

export async function walk(dir, re = /.*/) {
  const out = [];
  let entries = [];
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p, re)));
    else if (re.test(e.name)) out.push(p);
  }
  return out;
}

export async function write(file, content) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content);
}

/** Pobiera wartość po ścieżce "a.b.c" */
export const get = (obj, p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

/** Atrybuty shortcode: a="b" c='d' flag */
export function parseAttrs(s) {
  const attrs = {};
  for (const m of s.matchAll(/([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'))?/g)) attrs[m[1]] = m[2] ?? m[3] ?? true;
  return attrs;
}

/** Klasy warunkowe */
export const cx = (...a) => a.flat().filter(Boolean).join(' ');
