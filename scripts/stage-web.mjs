import { mkdir, cp, rm, stat } from 'node:fs/promises';
const output = 'www';
const files = ['cinema', 'neon.js', 'neon.css', 'index.html', 'title-wide.webp', 'downtown-roster.js', 'ambience', 'embedded338', 'foley', 'manila', 'music', 'sprites'];
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of files) await cp(entry, output + '/' + entry, { recursive: true, verbatimSymlinks: true });
console.log('Staged the offline Iron Streets web game in www/.');

// Optional locally generated clips are never checked in.
const cozy = '.local-audio/cozy-local.js';
if (await stat(cozy).then(s => s.isFile(), () => false)) {
  await cp(cozy, output + '/foley/cozy-local.js');
  const { readFile, writeFile } = await import('node:fs/promises');
  const page = output + '/index.html';
  const html = await readFile(page, 'utf8');
  const anchor = '<script src="foley/combat-jeepney-itch344.js"></script>';
  await writeFile(page, html.replace(anchor, anchor + '\n<script src="foley/cozy-local.js"></script>'));
}
