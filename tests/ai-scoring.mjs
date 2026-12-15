import assert from 'node:assert/strict'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {categories,stages,compose} from '../scripts/scoring-prompt.mjs'
import {resourceGrades,scoreFacilities} from '../src/resource-index.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const read=path=>readFileSync(resolve(root,path),'utf8')
const fixture=JSON.parse(read('examples/scoring/mall.json'))
const expectedWeights={
  mall:[20,20,15,15,15,15], hospital:[25,25,20,15,10,5],
  school:[25,20,20,15,10,10],park:[25,20,20,15,10,10],
  metro:[30,25,20,15,10],location:[25,25,20,20,10]
}
for(const k of categories) {
  for(const stage of stages) {
    const s=compose(stage,k)
    assert.ok(s.includes('Q1 / '+k))
    assert.ok(!s.includes('demo-mall-01'))
  }
  const weights=[...read('prompts/scoring/'+k+'.md').matchAll(/^(?:[a-z]+ (\d+) (?:fact|band)|(\d+) feedback（band)/gm)].map(m=>Number(m[1]||m[2]))
  assert.deepEqual(weights,expectedWeights[k],k)
  assert.equal(weights.reduce((a,b)=>a+b,0),100)
}
for(const stage of stages) {
  const prompt=compose(stage,'mall',fixture).slice(compose(stage,'mall').length)
  assert.ok(prompt.includes('仅做虚构资料演练'))
  assert.equal(prompt.includes('"materials"'),stage==='collect')
  assert.equal(prompt.includes('"evidence"'),stage!=='collect')
  assert.equal(prompt.includes('"rows"'),stage==='review')
  assert.ok(!prompt.includes('"decision":"simulation"') && !prompt.includes('"raw": 81.25'))
}
assert.throws(()=>compose('review','school',fixture))
assert.throws(()=>compose('review','mall',{...fixture,proposal:{...fixture.proposal,batch:'wrong'}}))
assert.throws(()=>compose('evaluate','mall',{task:fixture.task}))
const rows=fixture.proposal.rows
assert.deepEqual(rows.map(r=>r.field),['area','variety','brands','reach','daily','feedback'])
for(const r of rows) {
  assert.ok(r.refs.length)
  for(const ref of r.refs)assert.ok(fixture.evidencePack.evidence.some(e=>e.id===ref&&e.field===r.field))
}
const points=rows.map(r=>r.mode==='band'?resourceGrades[r.band]:r.field==='area'?
  [100,90,80,70,55,40][[150000,100000,50000,30000,10000,0].findIndex(n=>r.value>=n)]:
  [40,40,60,75,90,100][r.value])
const expected=fixture.expected
assert.deepEqual(expectedWeights.mall,expected.weights)
assert.deepEqual(points,expected.values)
const raw=points.reduce((s,n,i)=>s+n*expectedWeights.mall[i]/100,0)
assert.equal(raw,expected.raw)
assert.equal(Math.round(raw*10)/10,expected.display)
assert.equal(Math.round((raw-0.15*points.at(-1))*10/0.85)/10,79.7)
const grade=raw>=95?'S':raw>=80?'A':raw>=70?'B':raw>=50?'C':'D'
assert.equal(grade,expected.grade)
assert.equal(resourceGrades[grade],expected.v06GradePoints)
assert.equal(scoreFacilities('mall',[{id:fixture.task.entityId,meters:800,grade,available:true}],{complete:true}).score,expected.contribution)
for(const file of ['README.md','docs/ai-scoring.md','docs/integration.md','docs/resource-index.md','prompts/README.md',...readdirSync(resolve(root,'prompts/scoring')).filter(p=>p.endsWith('.md')).map(p=>'prompts/scoring/'+p)]) {
  for (const [,url] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
    if(!/^https?:/.test(url))assert.ok(existsSync(resolve(root,dirname(file),url.split('#')[0])),file+' → '+url)
  }
}
console.log('Q1 三阶段 × 六类指令、样例分档、v0.6 贡献、输入隔离和文档链接验证通过')
