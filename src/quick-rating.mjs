import {resourceWeights, resourceGrades, distanceFactor} from './resource-index.mjs'
export const dims=Object.keys(resourceWeights)
const round=n=>Math.round((n+1e-10)*10)/10
export const stages=['collect','evaluate','review']
const parts=['task','evidencePack','proposal','review']
export function sameCase(bundle,n=4) {
  const head=bundle.task
  if(!head?.plot || !head.asOf || head.version!=='Q2')throw Error('需要 Q2 地块和日期')
  for(const key of parts.slice(0,n)) {
    if(['plot','asOf','version'].some(f=>bundle[key]?.[f]!==head[f]))throw Error(key+' 对象、时点或版本不匹配')
  }
}
function factor(type,meters) {
  return Number.isFinite(meters) && meters>=0 ? distanceFactor(type,meters):null
}
function span(dim,g,row) {
  if(dim==='location'||dim==='transit')return [g,g]
  if(dim==='education') {
    const bounds=[row.primary,row.middle].map(list=>{
      if(!Array.isArray(list)||!list.length)return null
      const f=list.map(m=>factor('school',m))
      return f.includes(null)?null:[Math.min(...f),Math.max(...f)]
    })
    if(bounds.includes(null))return null
    return [0,1].map(i=>.85*g+15*(bounds[0][i]+bounds[1][i])/2)
  }
  const f=factor(dim,row.meters)
  return f===null?null:[g*f,g*f]
}
export function quickRating(bundle) {
  sameCase(bundle)
  const {task,evidencePack,proposal,review}=bundle
  const rows={},missing=[]
  let coverage=0,lo=0,hi=0
  for(const dim of dims) {
    const ev=evidencePack.rows?.[dim], rec=proposal.rows?.[dim], audit=review.rows?.[dim]
    const grade=rec?.grade,refs=rec?.refs
    const omit=reason=>{missing.push(dim); rows[dim]={score:null,reason}}
    if(!ev?.subject||ev.available!==true||ev.conflict===true||!Array.isArray(ev.facts)||!ev.facts.some(f=>typeof f==="string"&&f.trim())){omit('状态或对象待核');continue}
    if(typeof grade!=="string"||!Object.hasOwn(resourceGrades,grade)||!rec.reason||!rec.downgrade||audit?.decision!=='reference'||audit.grade!==grade||!audit.note){omit('评级或复核未通过');continue}
    if(!Array.isArray(refs)||!refs.length||!refs.every(r=>ev.refs?.includes(r)&&Object.hasOwn(evidencePack.sources,r)&&evidencePack.sources[r])||
       (['A','S'].includes(grade)&&(!Array.isArray(ev.facts)||new Set(ev.facts.filter(f=>typeof f==="string"&&f.trim())).size<2))||
       (grade==='S'&&new Set(refs.map(r=>evidencePack.sources[r])).size<2)){omit('证据不足');continue}
    const range=span(dim,resourceGrades[grade],ev)
    if(!range){omit('距离未知或超出曲线范围');continue}
    const w=resourceWeights[dim], mid=(range[0]+range[1])/2
    coverage+=w;lo+=range[0]*w;hi+=range[1]*w
    rows[dim]={grade,weight:w,score:round(mid),range:range.map(round),weighted:Number((mid*w/100).toFixed(6))}
  }
  const enough=coverage>=70&&dims.length-missing.length>=4
  return {version:'Q2',plot:task.plot,asOf:task.asOf,reference:enough?round((hi+lo)/(2*coverage)):null,
    range:enough?[round(lo/coverage),round(hi/coverage)]:null,coverage,missing,rows,publishable:false}
}
