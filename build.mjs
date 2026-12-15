import {readFileSync, writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const read = path => readFileSync(new URL(path,import.meta.url),'utf8');
const current = read('index.html');
const packed = current.match(/<script id="raw" type="application\/octet-stream">([^<]+)<\/script>/)?.[1];
if (!packed) throw Error('请先恢复包含地图数据的 index.html');
const map = JSON.parse(gunzipSync(Buffer.from(packed,'base64')).toString());
if (!map.homes?.length) throw Error('地块数据缺失');
const scoring = read('src/scoring.mjs').replace(/^export /gm,'');
const template = read('src/app.html');
for (const marker of ['__SCORING_MODULE__','__MAP_DATA__']) {
  if (template.split(marker).length !== 2) throw Error('模板占位符异常 '+marker);
}
const result=template.replace('__SCORING_MODULE__',()=>scoring).replace('__MAP_DATA__',()=>packed);
if (current!==result) writeFileSync(new URL('index.html',import.meta.url), result);
console.log('已生成 index.html', map.homes.length,'个地块');
