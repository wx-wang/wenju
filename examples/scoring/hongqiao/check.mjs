// 同一快照即可重跑。网络证据由 input.json 保存，运行时不发请求。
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
assert.equal(H[0],'虹桥悦澜')
const rows=b.evidencePack.rows
assert.equal(H[6][3],rows.hospital.meters)
assert.equal(H[6][5],rows.park.meters)
const nearest=D.anchors.map(n=>Math.round(Math.hypot(H[1]-D.stations[n][0],H[2]-D.stations[n][1]))).sort((a,b)=>a-b)
assert.deepEqual(nearest.slice(0,2),[3421,10958])
const stations=Object.entries(D.stations).filter(([n,[x,y]])=>Math.hypot(x-H[1],y-H[2])<=800)
assert.equal(stations.length,2)
for(const [n,[x,y,lines,stops]] of stations){
  assert.ok(stops.includes('虹桥火车站'))
  assert.ok([439,525].includes(Math.round(Math.hypot(x-H[1],y-H[2]))))
}
assert.deepEqual(stations.flatMap(([,v])=>v[2]).sort((a,b)=>a-b),[2,17])
// 仅用于上海市区近距离试算。将快照地块参考点近似换到高德坐标口径。
function localPoint(x,y){
 const lng=121.47+x/95250, lat=31.23+y/110880
 const a=6378245, e2=0.006693421622965943
 const u=lng-105,v=lat-35, t=lat*Math.PI/180
 const wave=(w,period,amplitude)=>Math.sin(Math.PI*w/period)*amplitude*2/3
 const shared=wave(u,1/6,20)+wave(u,1/2,20)+u*v/10
 const east=300+u+2*v+u*u/10+Math.sqrt(Math.abs(u))/10+shared+wave(u,1,20)+wave(u,3,40)+wave(u,12,150)+wave(u,30,300)
 const north=-100+2*u+3*v+v*v/5+Math.sqrt(Math.abs(u))/5+shared+wave(v,1,20)+wave(v,3,40)+wave(v,12,160)+wave(v,30,320)
 const w=Math.sqrt(1-e2*Math.sin(t)**2)
 return [lng+east*w*180/(a*Math.cos(t)*Math.PI),lat+north*w**3*180/(a*(1-e2)*Math.PI)]
}
const [lng,lat]=localPoint(H[1],H[2])
const gates=[[121.275514,31.188526],[121.276805,31.190586]].map(([x,y])=>Math.round(Math.hypot((x-lng)*95250,(y-lat)*110880)))

assert.deepEqual(gates,rows.mall.gateMeters)
assert.equal(Math.min(...gates),rows.mall.meters)
const base=quickRating(b)
assert.deepEqual(base,JSON.parse(read('result.json')))
function change(edit){
 const bundle=structuredClone(b)
 edit(bundle)
 return quickRating(bundle).reference
}
const grades={}
for(const dim of Object.keys(rows)){
 const grade={S:'A',A:'B',B:'C',C:'D'}[b.proposal.rows[dim].grade]
 grades[dim]=change(x=>{x.proposal.rows[dim].grade=grade;x.review.rows[dim].grade=grade})
}
console.log(JSON.stringify({gates,score:base.reference,schoolRange:base.range,otherGate:change(x=>x.evidencePack.rows.mall.meters=gates[1]),oneGradeLower:grades,withoutPark:change(x=>x.evidencePack.rows.park.available=null)},null,2))
