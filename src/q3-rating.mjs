import {resourceIndex,resourceWeights,scoreFacilities,topThree} from './resource-index.mjs'
import {quickRating} from './quick-rating.mjs'

export const centers = {
  人民广场:1.3, 陆家嘴:1.3, 徐家汇:1.2, 虹桥火车站:1.2, 张江高科:1.2, 漕河泾开发区:1.2,
  五角场:1, 中山公园:1, 真如:1, 东方体育中心:1
}
const total = list => list.reduce((a,b)=>a+b,0)
const desc = (a,b)=>b.value-a.value
const decay = (d,scale)=>100/(1+(d/scale)**2)
const access = d=>Math.min(1,Math.max(0,(2000-d)/1400))
const round = n=>Math.round((n+1e-10)*10)/10
const distance = (h,[x,y])=>Math.hypot(h[1]-x,h[2]-y)

export function locationScore(D,h,scale=15000){
  if(!(Number.isFinite(scale)&&scale>0))throw Error('区位尺度须为正')
  const nodes=Object.entries(centers).map(([name,weight])=>{
    const meters=distance(h,D.stations[name])
    return {name,meters,weight,value:weight*decay(meters,scale)}
  }).sort(desc)
  const max3=total(nodes.map(n=>n.weight).sort((a,b)=>b-a).slice(0,3))
  const near=total(nodes.slice(0,3).map(n=>n.value))/max3
  const all=total(nodes.map(n=>n.value))/total(nodes.map(n=>n.weight))
  return {score:.6*near+.4*all,near,all,nodes}
}

// 编译实际交路，保留各支线。换乘数按不同的其他线路计，环线去掉重复端点。
export function makeTransit(D){
  const stations=Object.entries(D.stations).map(([name,point])=>({name,point,routes:[]}))
  const byName=new Map(stations.map(s=>[s.name,s]))
  const patterns=D.lines.map(([line,path])=>{
    const loop=path[0]===path.at(-1)
    const names=loop?path.slice(0,-1):path
    const others=new Set(names.flatMap(n=>D.stations[n][2]))
    others.delete(line)
    return {line,names,loop,transfers:others.size}
  })
  const maxT=Math.max(1,...patterns.map(r=>r.transfers))
  const maxN=Math.max(...patterns.map(r=>r.names.length))
  for(const {line,names,loop,transfers} of patterns){
    const quality=100*(.6*transfers/maxT+.4*names.length/maxN)
    names.forEach((from,i)=>{
      const direct=[]
      names.forEach((to,j)=>{
        if(i===j||(!Object.hasOwn(centers,to)&&new Set(D.stations[to][2]).size<3))return
        const gap=Math.abs(i-j),stops=loop?Math.min(gap,names.length-gap):gap
        direct.push({to,stops})
      })
      byName.get(from).routes.push({line,quality,transfers,count:names.length,direct})
    })
  }
  return h=>{
    let nearest=null, best=null
    const perLine=new Map(), perDest=new Map()
    for(const {name:from,point,routes} of stations){
      if(!routes.length)continue
      const meters=distance(h,point)
      if(!nearest||meters<nearest.meters)nearest={from,meters}
      const factor=access(meters)
      if(!factor)continue
      for(const {line,quality,transfers,count,direct} of routes){
        const base={from,line,meters,factor}
        if(!perLine.has(line)||meters<perLine.get(line).meters)perLine.set(line,base)
        const value=quality*factor
        if(!best||value>best.value)best={...base,quality,transfers,count,value}
        for(const {to,stops} of direct){
          const value=factor*decay(stops,10)
          if(!perDest.has(to)||value>perDest.get(to).value)
            perDest.set(to,{...base,to,stops,value})
        }
      }
    }
    if(!nearest)throw Error('缺少轨交数据')
    const lines=[...perLine.values()].sort((a,b)=>a.meters-b.meters)
    const destinations=[...perDest.values()].sort(desc).slice(0,3)
    const parts={
      distance:decay(nearest.meters,900),
      line:best?.value??0,
      choice:total(lines.slice(0,3).map((r,i)=>[50,35,15][i]*r.factor)),
      direct:total(destinations.map(r=>r.value))/3
    }
    const score=.35*parts.distance+.30*parts.line+.15*parts.choice+.20*parts.direct
    return {score,parts,nearest,best,lines,destinations}
  }
}

export function commercial(items){
  const {best,pending}=scoreFacilities('mall',items)
  const score=best.length?topThree(best.map(r=>r.value)):null
  return {score,best,pending,increment:score==null?null:score-best[0].value}
}

export function q3Rating(D,h,transit,bundle,items,scale=15000){
  const old=quickRating(bundle)
  if(h[3]!==old.plot||!bundle.task.snapshot.includes(D.date))throw Error('地块或快照不符')
  const location=locationScore(D,h,scale), mall=commercial(items)
  const rail=transit(h)
  const values={location:location.score,transit:rail.score,mall:mall.score}
  for(const key of ['education','hospital','park']){
    const row=old.rows[key]
    values[key]=row.score==null?null:row.weighted*100/row.weight
  }
  const mix=resourceIndex(values)
  const rows={}
  for(const [key,v] of Object.entries(values)){
    const prev=old.rows[key],weighted=v==null?null:v*resourceWeights[key]/100
    rows[key]={old:prev.score,score:v==null?null:round(v),weighted,
      delta:weighted==null||prev.score==null?null:weighted-prev.weighted}
  }
  return {version:'Q3',name:h[0],plot:old.plot,asOf:old.asOf,snapshot:D.date,
    baseline:old.reference,reference:mix.score??mix.reference,coverage:mix.coverage,
    missing:mix.missing,rows,location,transit:rail,mall,publishable:false}
}
