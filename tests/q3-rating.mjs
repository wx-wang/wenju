import {rankColumn,q3Ranks} from '../src/q3-ranks.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {commercial,makeTransit,locationScore,centers} from '../src/q3-rating.mjs'

const script=fileURLToPath(new URL('../scripts/compare-resources.mjs',import.meta.url))
const result=JSON.parse(execFileSync(process.execPath,[script],{encoding:'utf8'}))
assert.deepEqual(result,JSON.parse(readFileSync(new URL('../examples/scoring/comparison/result.json',import.meta.url))))
const [h,z]=result
assert.deepEqual(result.map(r=>[r.baseline,r.reference,r.checks.extra.reference]),[[78.8,73.8,74.1],[75.5,77.7,78.2]])
assert.deepEqual(h.transit.lines.map(r=>r.line),[2,17])
assert.equal(z.transit.lines.filter(r=>r.line===10).length,1)
assert.equal(z.transit.destinations.find(r=>r.to==='虹桥火车站').from,'上海动物园')
assert.equal(h.transit.destinations.filter(r=>r.to==='虹桥火车站').length,1)
assert.equal(h.mall.best.filter(r=>r.id==='panlong').length,1)
assert.ok(h.checks.half12km<z.checks.half12km&&h.checks.half18km<z.checks.half18km)
for(const r of result){
  assert.equal(r.publishable,false)
  assert.equal(r.sample.n,9893)
  assert.equal(r.coverage,100)
  for(const k of ['education','hospital','park'])assert.equal(r.rows[k].delta,0)
  assert.ok(r.reference>r.checks.single)
  assert.ok(Math.abs(Object.values(r.rows).reduce((s,x)=>s+x.weighted,0)-r.reference)<.05)
}
const a={id:'A',grade:'A',meters:400,available:true}
const b={...a,id:'B',grade:'B'}
assert.equal(commercial([]).score,null)
assert.equal(commercial([a,{...a,meters:600}]).score,90)
assert.equal(commercial([a,{...b,id:'A'}]).score,null)
assert.equal(commercial([a,b]).score,92.25)
assert.equal(commercial([a,b,{...b,id:'C'},{...b,id:'D'}]).score,93.375)
assert.equal(commercial([{...a,available:null}]).score,null)
const D={stations:Object.fromEntries(Object.keys(centers).map(n=>[n,[0,0,[4]]]))}
const loc=x=>locationScore(D,['',x,0]).score
assert.ok(Math.abs(loc(15000)-50)<1e-8)
assert.ok(loc(4999)>loc(5001)&&loc(4999)-loc(5001)<.1)
D.lines=[[4,['真如','徐家汇','五角场','真如']]]
const ring=makeTransit(D)
assert.equal(ring(['',0,0]).best.count,3)
assert.equal(ring(['',2000,0]).parts.choice,0)
assert.ok(ring(['',600,0]).score>ring(['',900,0]).score)
assert.deepEqual(rankColumn([10,20,20,30,null])[1],{n:4,below:1,tied:2,exceeds:25})
assert.equal(rankColumn([10,null])[0],null)
assert.equal(rankColumn([10,10])[1].exceeds,0)
assert.equal(rankColumn([10.001,10.002])[1].exceeds,50)
assert.throws(()=>q3Ranks({homes:[[0,0,0,'a'],[0,0,0,'a']]},()=>{}),/重复/)
assert.deepEqual(result.map(r=>[r.sample.location.exceeds,r.sample.transit.exceeds]),[[41.7,84.6],[74.1,74.2]])
for(const r of result){
  for(const key of ['location','transit']){
    const d=r.sample[key]
    assert.equal(d.n,r.sample.n)
    assert.equal(d.exceeds,Math.round(d.below/d.n*1000)/10)
    assert.equal(d.tied,1)
  }
  assert.equal(r.sample.reference,undefined)
}
console.log('Q3 评分与双样本复算通过')
