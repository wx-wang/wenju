import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {q3Ranks} from '../src/q3-ranks.mjs'
import {makeTransit,q3Rating} from '../src/q3-rating.mjs'

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const dataDir='examples/scoring/'
const json=path=>JSON.parse(read(dataDir+path+'.json'))
const encoded=read('index.html').split('<script id="raw" type="application/octet-stream">')[1].split('</script>')[0]
const D=JSON.parse(gunzipSync(Buffer.from(encoded,'base64')))
const malls=json('comparison/malls')
if(malls.snapshot!==D.date||malls.version!=='Q3')throw Error('商业资料版本不匹配')
const transit=makeTransit(D)
// 仅比较同版同快照的地图分布，不把参考总分用于全市排名。
const ranks=q3Ranks(D,transit)
const geometry=new Map(D.g.mall.map(([,id,p])=>[id,p]))
function metersTo(h,id){
  const p=geometry.get(id)
  if(!p?.length)throw Error('无法定位 '+id)
  const d=(x,y)=>Math.hypot(x-h[1],y-h[2])
  let best=d(p[0],p[1])
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],y=p[i-1],a=p[i]-x,b=p[i+1]-y
    const t=Math.max(0,Math.min(1,((h[1]-x)*a+(h[2]-y)*b)/(a*a+b*b||1)))
    best=Math.min(best,d(x+t*a,y+t*b))
  }
  return Math.round(best)
}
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

function run(key){
  const bundle=json(key+'/input'), {plot,projects,scenario}=malls[key]
  if(bundle.task.plot!==plot||bundle.task.asOf!==malls.asOf)throw Error('商业资料地块或日期不匹配')
  const h=D.homes.find(r=>r[3]===plot)
  const items=projects.flatMap(p=>{
    if(!p.evidence||!p.sources?.length)throw Error('商业缺依据')
    const prior=bundle.evidencePack.rows.mall
    const distances=p.primary&&prior.gateMeters?prior.gateMeters:[metersTo(h,p.id)]
    if(p.primary&&(Math.min(...distances)!==prior.meters||bundle.review.rows.mall.grade!==p.grade))
      throw Error('基准商业记录发生变化')
    return distances.map(meters=>({id:p.id,grade:p.grade,meters,available:p.grade?true:null}))
  })
  const evaluate=(list=items,scale)=>q3Rating(D,h,transit,bundle,list,scale)
  const base=evaluate()
  const [lng,lat]=localPoint(h[1],h[2]),[x,y]=scenario.point
  const meters=Math.round(Math.hypot((x-lng)*95250,(y-lat)*110880))
  const extra=evaluate([...items,{id:scenario.id,grade:scenario.grade,available:true,meters}])
  const one=evaluate(items.filter(r=>r.id===base.mall.best[0].id))
  const withoutOld=evaluate(items.filter(r=>!['w264572746','w1195586481'].includes(r.id)))
  const {location,transit:rail}=ranks.get(plot)
  return {...base,items,sample:{n:D.homes.length,belowLocation:location.below,belowTransit:rail.below,
    unit:'住宅地块',scope:'上海地图样本',location,transit:rail},checks:{single:one.reference,withoutOlderSources:withoutOld.reference,
    half12km:evaluate(items,12000).reference,half18km:evaluate(items,18000).reference,
    extra:{name:scenario.name,meters,mall:extra.rows.mall.score,reference:extra.reference,best:extra.mall.best}}}
}
console.log(JSON.stringify(['hongqiao','zhongkang'].map(run),(_,v)=>typeof v==='number'?+v.toFixed(6):v,2))
