import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync('index.html','utf8');
assert.match(html,/<!DOCTYPE html>/i);
assert.match(html,/<canvas\b/);
const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
assert.ok(scripts.length);
for(const [,attrs,source] of scripts){const external = attrs.match(/\bsrc="([^"]+)"/i);
  if (external) assert.equal(external[1], 'audio-29.js');
  new Script(external ? readFileSync(external[1], 'utf8') : source);}
console.log('Game syntax validation passed.');
