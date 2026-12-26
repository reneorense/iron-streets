import { readFileSync, statSync, readdirSync } from 'node:fs';
import { Script } from 'node:vm';
import { extname, resolve } from 'node:path';
import assert from 'node:assert/strict';
const html = readFileSync('index.html', 'utf8');
assert.match(html, /<!DOCTYPE html>/i);
assert.match(html, /<canvas\b/);
const js = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
assert.ok(js.length >= 20);
const local = new Set();
function checkAsset(input) {
  assert.match(input, /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[\w./-]+$/);
  assert(statSync(resolve(input)).isFile(), input);
  local.add(input);
}
for (const [, attrs, source] of js) {
  const external = attrs.match(/\bsrc="([^"]+)"/i);
  if (external) checkAsset(external[1]);
  new Script(external ? readFileSync(external[1], 'utf8') : source, { filename: external?.[1] ?? 'index.html' });
}
for (const entry of readdirSync('manila', {recursive: true})) {
  if (extname(entry) === '.js') new Script(readFileSync('manila/' + entry, 'utf8'), { filename: 'manila/' + entry });
}
for (const [, entry] of html.matchAll(/["']((?:ambience|embedded338|foley|manila|music|sprites)\/[\w./-]+\.(?:png|webp|jpg|ogg|css|js))["']/g)) checkAsset(entry);
for (const item of ['music/title.ogg', 'ambience/storm.ogg', 'ambience/market.ogg', 'ambience/office.ogg']) checkAsset(item);
assert.match(html, /Tomas Morato Nightlife/);
assert.match(html, /The Chairman’s Office/);

const version = JSON.parse(readFileSync("package.json", "utf8")).version;
assert.ok(html.includes("v" + version + " NEON REVIVAL"), "Title and package version differ");
for (const fighter of ['ren','orion']) for (const ext of ['.jpg','-intro.mp4','-loop.mp4']) checkAsset('cinema/'+fighter+ext);
checkAsset('neon.css');
console.log(`Game syntax and ${local.size} local runtime asset references passed.`);
