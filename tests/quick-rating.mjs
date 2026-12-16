import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {quickRating} from '../src/quick-rating.mjs'
import {composeQuick} from '../scripts/quick-rating.mjs'
const read=name=>JSON.parse(readFileSync(new URL('../examples/scoring/hongqiao/'+name+'.json',import.meta.url),'utf8'))
const b=read('input')
const change=f=>{const x=structuredClone(b);f(x);return quickRating(x)}
const r=quickRating(b)
assert.deepEqual(r,read('result'))
assert.equal(r.reference,78.8)
assert.equal(r.publishable,false)
assert.deepEqual(r.range,[78.5,79])
assert.equal(r.rows.hospital.score,67.2)
assert.equal(r.rows.transit.score,90)
assert.equal(change(x=>x.evidencePack.rows.mall.meters=924).reference,78.7)
assert.equal(change(x=>{x.proposal.rows.park.grade='B';x.review.rows.park.grade='B'}).reference,77.5)
assert.equal(change(x=>x.evidencePack.rows.education.primary=[]).coverage,85)
assert.equal(change(x=>x.review.rows.park.decision='return_collect').coverage,90)
assert.equal(change(x=>x.evidencePack.rows.mall.meters=5001).coverage,85)
assert.equal(change(x=>x.proposal.rows.mall.refs=['unknown']).coverage,85)
assert.equal(change(x=>x.proposal.rows.location.grade='A+').coverage,75)
assert.equal(change(x=>x.evidencePack.rows.mall.available=false).coverage,85)
assert.equal(change(x=>x.evidencePack.rows.mall.conflict=true).coverage,85)
assert.equal(change(x=>{for(const dim of ['mall','education'])x.evidencePack.rows[dim].available=null}).coverage,70)
assert.equal(change(x=>{for(const dim of ['location','transit'])x.evidencePack.rows[dim].available=null}).reference,null)
assert.throws(()=>change(x=>x.proposal.plot='other'))
for(const step of ['collect','evaluate','review']){
 const prompt=composeQuick(step,b)
 assert.equal(prompt.includes('"proposal"'),false)
 assert.equal(prompt.includes('"downgrade"'),step==='review')
 assert.equal(prompt.includes('"facts"'),step!=='collect')
 assert.ok(!prompt.includes('78.8')&&!prompt.includes('"decision"'))
}
console.log('Q2 评分、距离情景、证据拒绝、输入隔离验证通过')
