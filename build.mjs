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
const replacements = {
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
