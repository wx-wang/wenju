import {q3Ranks} from './src/q3-ranks.mjs';
import {readFileSync, writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const read = path => readFileSync(new URL(path,import.meta.url),'utf8');
const current = read('index.html');
const packed = current.match(/<script id="raw" type="application\/octet-stream">([^<]+)<\/script>/)?.[1];
if (!packed) throw Error('请先恢复包含地图数据的 index.html');
const map = JSON.parse(gunzipSync(Buffer.from(packed,'base64')).toString());
if (!map.homes?.length) throw Error('地块数据缺失');

const files = {
  "hospital": "hospital-research.md",
  "mall": "commercial-research.md",
  "park": "park-research.md",
  "subway": "metro-research.md",
  "city": "location-research.md",
  "school": "school-quick-research.md",
  "community": "community-research.md",
  "rail": "railway-research.md",
  "electric": "substation-research.md",
  "road": "road-research.md",
  "over": "surface-metro-research.md",
  "waste": "sanitation-research.md",
  "fuel": "fuel-research.md",
  "factory": "industry-research.md",
  "grave": "cemetery-research.md"
};
function extract(file, tag) {
  const parts = read('prompts/'+file).replace(/\r\n/g,'\n').split('<!-- '+tag+':start -->');
  const end = '<!-- '+tag+':end -->';
  const sections = parts[1]?.split(end);
  const code = sections?.[0].trim().match(/^```text\n([\s\S]*?)\n```$/);
  if (parts.length!==2 || parts[0].includes(end) || sections.length!==2 || !code?.[1].trim()) {
    throw Error('提示词块缺失、重复或格式不对 '+file);
  }
  return code[1];
}
const literal = x=> JSON.stringify(x).replaceAll('<','\\u003c');
const facilities = Object.fromEntries(Object.entries(files).map(([k,f])=>[k,extract(f,'facility')]));
// 顺序与离线地图的 homes 一致。构建时核对案例，避免显示过期快照的参考分。
const ranks=q3Ranks(map);
const cases=JSON.parse(read('examples/scoring/comparison/result.json'));
const caseScores={};
for(const r of cases){
  const sample=ranks.get(r.plot);
  if(r.version!=='Q3'||r.snapshot!==map.date||!sample||
      ['location','transit'].some(k=>JSON.stringify(r.sample[k])!==JSON.stringify(sample[k])))
    throw Error('请先复算 Q3 案例 '+r.plot);
  caseScores[r.plot]=r.reference;
}
const packRank=r=>{
  if(!r||r.n!==map.homes.length)throw Error('当前地图样本不完整');
  return [r.below,r.tied,r.exceeds];
};
const replacements = {
  __Q3_RANKS__: literal(Array.from(ranks.values(),r=>[packRank(r.location),packRank(r.transit)])),
  __Q3_CASES__: literal(caseScores),
  __SCHOOL_PROMPT__: literal(extract('school-research.md','school-prompt')),
  __FACILITY_PROMPTS__: literal(facilities),
  __SCORING_MODULE__: ['src/scoring.mjs','src/resource-index.mjs'].map(p=>read(p).replace(/^export /gm,'')).join('\n'),
  __MAP_DATA__: packed
};
let result=read('src/app.html');
for(const [key,value] of Object.entries(replacements)) {
  if(result.split(key).length!==2) throw Error('模板占位符异常 '+key);
  result=result.replace(key,()=>value);
}
if (current!==result) writeFileSync(new URL('index.html',import.meta.url), result);
console.log('已生成 index.html',map.homes.length,'个地块，',Object.keys(files).length,'类简查及学校详查');
