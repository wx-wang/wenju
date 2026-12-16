import {locationScore,makeTransit} from './q3-rating.mjs'

// 排序一次，按未舍入分数的同分组计算严格低于的数量。分母含目标和所有同分地块。
export function rankColumn(values){
  const sorted=values.map((value,i)=>({value,i})).filter(r=>r.value!=null)
  if(sorted.some(r=>!Number.isFinite(r.value)||r.value<0||r.value>100))throw Error('地图分数异常')
  const n=sorted.length, result=values.map(()=>null)
  if(n<2)return result
  sorted.sort((a,b)=>a.value-b.value)
  for(let below=0;below<n;){
    let end=below+1
    while(end<n&&sorted[end].value===sorted[below].value)end++
    const exceeds=Math.round(below*1000/n)/10
    for(let j=below;j<end;j++)result[sorted[j].i]={n,below,tied:end-below,exceeds}
    below=end
  }
  return result
}

export function q3Ranks(map,transit=makeTransit(map)){
  const ids=map.homes.map(h=>h[3])
  if(ids.some(id=>!id)||new Set(ids).size!==ids.length)throw Error('缺失或重复地块 ID')
  const location=rankColumn(map.homes.map(h=>locationScore(map,h).score))
  const rail=rankColumn(map.homes.map(h=>transit(h).score))
  return new Map(ids.map((id,i)=>[id,{location:location[i],transit:rail[i]}]))
}
