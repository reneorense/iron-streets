import {mkdir, copyFile} from 'node:fs/promises';
await mkdir('www', {recursive:true});
await copyFile('index.html','www/index.html');

for(const name of ['title-wide.webp','title-living.mp4']) await copyFile(name,'www/'+name);
