// Tryb pracy: build + obserwacja zmian w src/ i scripts/ + automatyczne odświeżanie przeglądarki
import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import path from 'node:path';
import { ROOT, SRC } from './lib/util.mjs';
import { serve } from './serve.mjs';
import { TOKENS_FILE } from './lib/tokens.mjs';

const PORT = Number(process.env.PORT ?? 8080);
const clients = new Set();

const run = (cmd, args) => new Promise((resolve) => {
  const p = spawn(cmd, args, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, INCLUDE_DRAFTS: '1' } });
  p.on('close', (code) => resolve(code === 0));
});

let busy = false;
let pending = null;
async function rebuild(changed = new Set(['all'])) {
  if (busy) { pending = new Set([...(pending ?? []), ...changed]); return; }
  busy = true;
  const all = changed.has('all');
  // Katalog z API tylko przy pierwszym buildzie (później: npm run catalog i zapis dowolnego pliku)
  const ok = (!all || (await run('node', ['scripts/catalog.mjs'])))
    && (!all && ![...changed].some((f) => f.startsWith('images')) || (await run('node', ['scripts/images.mjs'])))
    && (await run('node', ['scripts/theme.mjs']))
    && (await run('npx', ['tailwindcss', '-i', 'src/css/main.css', '-o', '.cache/main.css']))
    && (await run('node', ['scripts/build.mjs']));
  if (ok) for (const res of clients) res.write('data: reload\n\n');
  busy = false;
  if (pending) { const p = pending; pending = null; rebuild(p); }
}

// Live reload przez Server-Sent Events
const inject = `<script>new EventSource('http://localhost:${PORT + 1}/').onmessage=()=>location.reload()</script>`;
import('node:http').then(({ createServer }) => createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Access-Control-Allow-Origin': '*' });
  clients.add(res);
  req.on('close', () => clients.delete(res));
}).listen(PORT + 1));

await rebuild();
serve(PORT, { inject });

let timer;
const queue = new Set();
// Pliki generowane przez build (theme.css z tokenów) i systemowe (.DS_Store, pliki tymczasowe edytorów) nie wyzwalają przebudowy
const IGNORE = /(^|[\\/])(\.[^\\/]*|[^\\/]*~|css[\\/]theme\.css)$/;
for (const dir of [SRC, path.join(ROOT, 'scripts')]) {
  watch(dir, { recursive: true }, (_, file) => {
    if (!file || IGNORE.test(file)) return;
    queue.add(path.relative(SRC, path.join(dir, file)));
    clearTimeout(timer);
    timer = setTimeout(() => { const c = new Set(queue); queue.clear(); rebuild(c); }, 150);
  });
}
watch(TOKENS_FILE, () => {
  clearTimeout(timer);
  timer = setTimeout(() => rebuild(new Set(['tokens'])), 150);
});
console.log('Obserwuję zmiany w src/, scripts/ i design tokens …');
