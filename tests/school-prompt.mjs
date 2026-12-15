import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script, runInNewContext} from 'node:vm';

const read = p => readFileSync(new URL('../'+p,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const html = read('index.html');
const script = html.split('</script><script>')[1].split('</script>')[0];
new Script(script);
const source=read('prompts/school-research.md').split('<!-- school-prompt:start -->')[1]
  .split('```text\n')[1].split('\n```')[0];
const start=script.indexOf('const schoolResearch = ');
const end=script.indexOf('let available=[];',start);
assert.ok(start>=0 && end>start);
const select=runInNewContext(script.slice(start,end)+'\nfacilityInstructions');
for(const [q,target] of [['学校详查'],['小学部师资和作业量'],['地铁距离及学校梯队'],['学校师资怎么样',{k:'school'}]]){
  const result=select(q,target);
  assert.ok(result.includes(source));
  assert.doesNotMatch(result,/中潭路|中远实验|w430671374|__SCHOOL_PROMPT__/);
  assert.match(result,/原型回填 JSON/);
}
for(const q of ['附近商场多大？','医院门诊','铁路至少300米','']) assert.ok(!select(q).includes(source));
for(const q of ['这个小区的公办小学是哪所？','查这家机构']){
 const r=select(q,{k:'school'});
 assert.match(r,/【学校简查】/);
 assert.ok(!r.includes(source));
}
console.log('学校指令与 Markdown 一致，专题选择和示例隔离检查通过。');
