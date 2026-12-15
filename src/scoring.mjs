// 问居 0.5 评审参考实现。空间百分位由数据服务预先计算，资源字段仅接受审核后的值。
export const weights=[[20,25,10,15,20,10],[15,40,0,10,30,5],[15,15,10,35,10,15]];
export function applyResources(location, hospitalLevel, mallOpenSqm){
  if(!Array.isArray(location)||location.length!==6||!location.every(x=>Number.isInteger(x)&&x>=0&&x<=100))throw Error("需要六个 0 至 100 的整数位置分");
  const levels={1:50,2:75,3:100};
  const hospital=[1,2,3].includes(hospitalLevel)?levels[hospitalLevel]:null;
  const mall=Number.isFinite(mallOpenSqm)&&mallOpenSqm>0?(mallOpenSqm<30000?50:mallOpenSqm<80000?75:100):null;
  const dims=location.slice();
  if(hospital!==null)dims[3]=Math.round((6*location[3]+4*hospital)/10);
  if(mall!==null)dims[4]=Math.round((6*location[4]+4*mall)/10);
  const missing=[];
  if(hospital===null)missing.push("hospitalLevel");
  if(mall===null)missing.push("mallOpenSqm");
  const scores=missing.length?null:weights.map(w=>Math.round(dims.reduce((s,x,i)=>s+x*w[i],0)/10)/10);
  return {dims,missing,scores};
}
