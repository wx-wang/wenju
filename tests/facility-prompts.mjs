import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read = p=>readFileSync(new URL('../'+p,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const html=read('index.html');
const router=html.slice(html.indexOf('const schoolResearch = '),html.indexOf('let available=[];'));
const {facilityInstructions:select,facilityTopics:topics}=runInNewContext(router+'\n({facilityInstructions,facilityTopics})');
const files={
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
const cases={
  "hospital": "附近这家医院是什么等级，哪些科室有公开依据？",
  "mall": "这个商场多大，平时能买菜、吃饭吗？",
  "park": "地图上这块绿地是能进去的公园吗？",
  "subway": "这座站接入哪些线路，能直接到哪些重点站？",
  "city": "这个小区在哪个板块，附近的城市中心有什么功能？",
  "school": "最近的学校是公办还是民办，能确定对口吗？",
  "community": "这条小区旧闻后来解决了吗？",
  "rail": "附近铁路是客运还是货运？",
  "electric": "这个点是变电站还是小区配电房？",
  "road": "离我近的是高架主线、地面路还是匝道？",
  "over": "家附近这段地铁在地上还是地下？",
  "waste": "这个环卫点是垃圾房、中转站还是其他设施？",
  "fuel": "附近这家能源站现在提供什么服务？",
  "factory": "附近这块工业用地现在还在生产吗？",
  "grave": "地图标的陵园究竟是什么性质？"
};
const prompts={};
for(const [k,f] of Object.entries(files)){
 const full=read('prompts/'+f);
 const code=full.split('```text\n')[1].split('\n```')[0];
 prompts[k]=code;
 assert.ok(read('prompts/README.md').includes('('+f+')'));
 assert.ok(select(cases[k],{k}).includes(code),k);
 assert.equal(select('医院、商场、地铁和公园',{k}).split('【').length,3);
 assert.ok(!select('只查这个地点',{k}).includes('【验收例】'));
}
const queries={
 '附近哪家医院有儿科':'hospital','附近购物中心口碑':'mall','学校对口':'school',
 '公园入口':'park','区位':'city','地铁直达哪些站':'subway','小区电梯整改':'community',
 '工厂':'factory','附近加油站':'fuel','环卫设施':'waste','殡仪馆':'grave',
 '铁路最近一段':'rail','变电站':'electric','高架匝道':'road','附近的高架地铁':'over',
 '地铁是否高架':'over'
};
for(const [q,k] of Object.entries(queries)){
 assert.equal(topics(q).join(','),k,q);
 assert.ok(select(q).includes(prompts[k]),q);
}
assert.equal(topics('医院、商业、区位和公园').join(','),'hospital,mall,city,park');
assert.ok(!select('医院、商业、区位和公园').includes(prompts.park));
assert.equal(select('周围有哪些风险？'),'');
console.log('15 类提示词均已嵌入，自动选择、设施优先与三主题上限检查通过');
