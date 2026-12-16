import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {quickRating} from '../../../src/quick-rating.mjs'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const b=JSON.parse(read('input.json'))
const s=read('../../../index.html')
const D=JSON.parse(gunzipSync(Buffer.from(s.split('<script id="raw" type="application/octet-stream">')[1].split('</script>')[0],'base64')))
const H=D.homes.find(h=>h[3]===b.task.plot)
assert.equal(D.date,'2026-12-13 UTC')
assert.equal(H[0],'中康公寓')
assert.deepEqual(H[7],[75,64,20,56,95,20])
const rows=b.evidencePack.rows
assert.equal(H[6][3],rows.hospital.meters)
assert.equal(H[6][5],rows.park.meters)
const d=(x,y)=>Math.hypot(x-H[1],y-H[2])
const nodeDistances=D.anchors.map(n=>Math.round(d(...D.stations[n]))).sort((a,b)=>a-b)
assert.deepEqual(nodeDistances.slice(0,2),[2834,5179])
const stations=Object.entries(D.stations).filter(([,p])=>d(...p)<=800)
assert.equal(stations.length,1)
assert.equal(stations[0][0],'龙柏新村')
assert.equal(H[6][1],129)
function distanceTo(type,id){
 const p=D.g[type].find(r=>r[1]===id)[2]
 let best=d(p[0],p[1])
 for(let i=2;i<p.length;i+=2){
   const x=p[i-2],y=p[i-1],a=p[i]-x,c=p[i+1]-y
   const t=Math.max(0,Math.min(1,((H[1]-x)*a+(H[2]-y)*c)/(a*a+c*c||1)))
   best=Math.min(best,d(x+t*a,y+t*c))
 }
 return Math.round(best)
}
assert.equal(distanceTo("school","w1195538709"),rows.education.primary[0])
assert.equal(distanceTo("school","w1373105061"),rows.education.middle[0])
assert.equal(distanceTo("mall","n7150947670"),rows.mall.meters)
const base=quickRating(b)
const other=quickRating(JSON.parse(read('../hongqiao/input.json')))
assert.deepEqual(base,JSON.parse(read('result.json')))
assert.equal(other.reference,78.8)
const pct=h=>Math.round(h[7].reduce((a,b)=>a+b)/6)
const local=D.homes.filter(h=>d(h[1],h[2])<=1500)
const scenario=structuredClone(b)
scenario.proposal.rows.transit.grade=scenario.review.rows.transit.grade='A'
const noTransit=r=>Object.entries(r.rows).filter(([k])=>k!=='transit').reduce((v,[,row])=>v+row.weighted,0)/.75
console.log({score:base.reference,position:pct(H),localSamples:local.length,rank:1+local.filter(h=>pct(h)>pct(H)).length,
  fartherFromRailStation:D.homes.filter(h=>h[6][1]>H[6][1]).length,
  travelOnlyGap:base.rows.transit.weighted-other.rows.transit.weighted,
  withoutTransit:[noTransit(base),noTransit(other)],hypotheticalSameTransit:quickRating(scenario).reference})
