import {mkdir, copyFile} from 'node:fs/promises';
await mkdir('www', {recursive:true});
await copyFile('index.html','www/index.html');

for(const name of ['title-wide.webp','title-living.mp4','motion-28.webp','audio-29.js']) await copyFile(name,'www/'+name);
