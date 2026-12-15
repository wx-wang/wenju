import assert from 'node:assert/strict';
import {resourceWeights,resourceGrades,resourceParts,resourceCurves,resourceDistanceM,
  distanceFactor,topThree,scoreFacilities,resourcePart,resourceIndex,resourceRank} from '../src/resource-index.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' ≠ '+b);
for (const weights of [resourceWeights,...Object.values(resourceParts)])
  assert.equal(Object.values(weights).reduce((a,b)=>a+b,0),100);
assert.deepEqual(Object.values(resourceGrades),[100,90,75,60,40]);
for (const [kind,curve] of Object.entries(resourceCurves)) {
  resourceDistanceM.forEach((m,i)=>near(distanceFactor(kind,m),curve[i]/100));
  assert.equal(distanceFactor(kind,5001),null);
  assert.equal(distanceFactor(kind,null),null);
  assert.equal(distanceFactor(kind,0),1);
  assert.throws(()=>distanceFactor(kind,-1));
  for(let m=0;m<5000;m+=10)assert.ok(distanceFactor(kind,m)>=distanceFactor(kind,m+10));
}
near(distanceFactor('metro',650),0.875);
for(const [items,expected] of [[[90],90],[[85,90],92.55],[[90,85,80],93.75],[[60,60,60],70.8],[[80,70,60],86],[[0,0,0],0]])
  near(topThree(items),expected);
assert.throws(()=>topThree([101]));
for(let a=0;a<=100;a+=5)for(let b=0;b<=100;b+=5){
  const prev=topThree([a,b,20]),next=topThree([a,b,20,77]);
  assert.ok(prev<=next&&next<=100);
}
const rows=[['a',2000,'S'],['b',1000,'A'],['c',500,'B'],['d',300,'C'],['a',2500,'S']]
  .map(([id,meters,grade])=>({id,meters,grade,available:true}));
const shops=items=>scoreFacilities('mall',items,{complete:true});
assert.deepEqual(shops(rows).best.map(x=>x.value),[81,75,65]);
near(shops(rows).score,87.1275);
assert.equal(shops([]).score,0);
assert.equal(scoreFacilities('mall',[]).score,null);
for(const bad of [{available:false},{grade:null},{available:null},{grade:'A'},{meters:null}])
  assert.equal(shops([...rows,{...rows[0],...bad}]).score,null);
assert.equal(shops([{...rows[0],available:false}]).score,0);
assert.equal(resourcePart('education',{middle:80,distance:80,options:65}).score,null);
assert.equal(resourcePart('line',{core:90,jobs:90,transfers:90,coverage:90}).score,null);
near(resourcePart('transit',{distance:80,line:90,interchange:60,coverage:40}).score,74);
const base={location:91,transit:86,mall:87,education:76,hospital:72,park:72};
assert.equal(resourceIndex(base).score,83.1);
assert.equal(resourceIndex({...base,mall:shops(rows).score}).score,83.1);
assert.equal(resourceIndex({...base,mall:shops([{...rows[0],meters:300},...rows.slice(1)]).score}).score,85.1);
assert.equal(shops([{...rows[0],meters:5001}]).score,0);
assert.deepEqual(shops([...rows].reverse()).best.map(x=>x.value),[81,75,65]);
assert.equal(resourceIndex({...base,rail:0,community:100}).score,83.1);
const partial=resourceIndex({...base,education:null,mall:shops(rows).score});
assert.equal(partial.score,null);
assert.equal(partial.status,'reference');
assert.equal(partial.coverage,85);
assert.equal(partial.reference,84.4);
assert.deepEqual(partial.range,[71.7,86.7]);
assert.deepEqual(partial.missing,['education']);
assert.equal(resourceIndex({...base,mall:null,education:null}).coverage,70);
assert.equal(resourceIndex({...base,mall:null,education:null}).status,'reference');
assert.equal(resourceIndex({...base,transit:null,park:null}).status,'insufficient');
assert.equal(resourceIndex({}).reference,null);
assert.equal(resourceIndex({}).range,null);
assert.equal(resourceIndex({...base,education:0}).coverage,100);
assert.equal(resourceIndex({...base,education:0}).score,71.7);
assert.equal(resourceIndex({...base,education:0}).reference,null);
assert.equal(resourceIndex(base).status,'complete');
assert.throws(()=>resourceIndex({...base,education:NaN}));
assert.deepEqual(resourceRank(80,[70,80,80,90,null]),{n:4,below:1,tied:2,percentile:50,exceeds:25});
assert.equal(resourceRank(80,[80]),null);
console.log('居住资源指数 v0.6 验证通过');
