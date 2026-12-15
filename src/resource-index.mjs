// 资源指数 0.6。调用方传入同批次、已核实、口径一致的事实。
// 未知用 null；零仅表示已核实为零。计算过程中不提前取整。
export const resourceWeights = {location:25, transit:25, mall:15, education:15, hospital:10, park:10};
export const resourceGrades = {S:100,A:90,B:75,C:60,D:40};
export const resourceDistanceM = [300,500,800,1000,1500,2000,3000,5000];
export const resourceCurves = {
  metro:    [100,95,80,65,35,15,5,0],
  mall:     [100,100,95,90,80,65,45,15],
  hospital: [100,100,100,95,90,85,70,45],
  park:     [100,95,85,75,60,45,25,10],
  school:   [100,95,85,75,55,35,15,0]
};
export const resourceParts = {
  location:{core:30,regional:25,jobs:25,maturity:20},
  line:{core:30,jobs:25,transfers:20,coverage:15,service:10},
  transit:{distance:40,line:30,interchange:15,coverage:15},
  education:{primary:40,middle:35,distance:15,options:10}
};
function checkResourceScore(n){
  if(!Number.isFinite(n)||n<0||n>100)throw RangeError('分值须在 0 至 100 之间');
  return n;
}
function resourceRound(n){return Math.round((n+1e-10)*10)/10}
export function distanceFactor(type,meters){
  if(!Object.hasOwn(resourceCurves,type))throw Error('未知设施类别');
  if(meters==null)return null;
  if(!Number.isFinite(meters)||meters<0)throw RangeError('需要非负米数');
  const a=resourceDistanceM, b=resourceCurves[type];
  const i=a.findIndex(x=>meters<=x);
  if(i<0)return null; // 超过本版检索边界，不能外推
  if(i===0)return b[0]/100;
  return (b[i-1]+(b[i]-b[i-1])*(meters-a[i-1])/(a[i]-a[i-1]))/100;
}
export function topThree(scores){
  if(!Array.isArray(scores))throw Error('需要贡献分列表');
  if(scores.some(x=>x==null))return null;
  const [a=0,b=0,c=0]=scores.map(checkResourceScore).sort((x,y)=>y-x);
  return a+(100-a)*(0.30*b+0.15*c)/100;
}
// 同类候选须先完成实体消歧。一个稳定 ID 的多个入口只取最近一次。
export function scoreFacilities(type,items,{complete=false}={}){
  if(!['mall','hospital','park'].includes(type))throw Error('本函数仅计算商业、医院和公园');
  const entities=new Map(), pending=new Set(), status=new Map();
  for(const item of items){
    const {id,meters,grade,available}=item;
    if(typeof id!=='string'||!id.trim())throw Error('缺少设施 ID');
    if(status.has(id)&&status.get(id)!==available)pending.add(id);
    status.set(id,available);
    if(available===false)continue;
    const f=distanceFactor(type,meters);
    if(meters>5000)continue;
    if(f==null || available!==true || grade==null){pending.add(id);continue}
    if(!Object.hasOwn(resourceGrades,grade))throw Error('未知资源等级');
    const old=entities.get(id);
    if(old&&old.grade!==grade)pending.add(id);
    if(!old||meters<old.meters)entities.set(id,{id,meters,grade,factor:f,value:resourceGrades[grade]*f});
  }
  const best=[...entities.values()].filter(r=>!pending.has(r.id)).sort((x,y)=>y.value-x.value).slice(0,3);
  const score=complete&&!pending.size?topThree(best.map(o=>o.value)):null;
  return {score,best,pending:[...pending],complete:score!==null};
}
function resourceMix(values,weights){
  const missing=[], contributions={};
  let sum=0;
  for(const [k,w] of Object.entries(weights)){
    const n=values[k];
    if(n==null){missing.push(k);continue}
    contributions[k]=checkResourceScore(n)*w/100;
    sum+=contributions[k];
  }
  return {score:missing.length?null:Math.min(100,sum),missing,contributions};
}
export function resourcePart(kind,values){
  if(!Object.hasOwn(resourceParts,kind))throw Error('未知分项');
  return resourceMix(values,resourceParts[kind]);
}
export function resourceIndex(values){
  const row=resourceMix(values,resourceWeights);
  const coverage=100-row.missing.reduce((sum,k)=>sum+resourceWeights[k],0);
  const confirmed=Object.values(row.contributions).reduce((a,b)=>a+b,0);
  // 参考分只用已知项。不要将它作为正式分或跨样本排名的输入。
  const canEstimate=coverage>=70 && Object.keys(row.contributions).length>=4;
  const status=row.score!=null?'complete':canEstimate?'reference':'insufficient';
  const reference=status==='reference'?resourceRound(confirmed*100/coverage):null;
  const range=status==='reference'?[resourceRound(confirmed),resourceRound(confirmed+100-coverage)]:null;
  return {...row,score:row.score==null?null:resourceRound(row.score),status,coverage,reference,range,version:'0.6'};
}
// cohort 由调用方按同一模型、样本批次和行政范围筛选，含目标本身。
export function resourceRank(value,cohort){
  if(value==null||!cohort.length)return null;
  checkResourceScore(value);
  const valid=cohort.filter(v=>v!=null).map(checkResourceScore);
  const below=valid.filter(v=>v<value).length, tied=valid.filter(v=>v===value).length;
  if(!tied || valid.length<2)return null;
  return {n:valid.length,below,tied,percentile:resourceRound(100*(below+tied/2)/valid.length),
    exceeds:resourceRound(100*below/valid.length)};
}
