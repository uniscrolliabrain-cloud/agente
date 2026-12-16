import test from "node:test";
import assert from "node:assert/strict";
import {count,ratio,compare,sumMoney,inPeriod,series} from "../src/product/metrics/calculation.ts";
test("zero and unknown are distinct",()=>{
 assert.equal(count([],()=>true,"complete","tasks").value,0);
 assert.equal(count([],()=>true,"unknown","tasks").value,null);
});
test("conversion changes from 20 to 25 percent",()=>{
 const a=ratio(4,20,"complete","cohort"),b=ratio(5,20,"complete","cohort");
 assert.equal(a.value,20);assert.equal(b.value,25);
 assert.deepEqual(compare(b,a,true),{delta:5,relativePercent:25,unit:"percentage-points"});
});
test("invalid ratios do not become zero",()=>{
 for(const [a,b] of [[1,0],[3,2],[-1,3],[1.5,4]])assert.equal(ratio(a!,b!,"complete","cohort").value,null);
 assert.equal(ratio(0,20,"complete","cohort").value,0);
 assert.equal(ratio(1,20,"unknown","cohort").value,null);
});
test("comparisons reject incompatible coverage and periods",()=>{
 const a=ratio(0,20,"complete","cohort"),b=ratio(5,20,"complete","cohort");
 assert.equal(compare(b,a,true)?.relativePercent,null);
 assert.equal(compare(b,a,false),null);
 assert.equal(compare({...b,coverage:"partial"},a,true),null);
 assert.equal(compare({...b,basis:"other"},a,true),null);
});
test("money sums exact minor units and rejects mixed currencies",()=>{
 assert.equal(sumMoney([{minor:1001,currency:"EUR"},{minor:-99,currency:"EUR"}],"EUR","complete","paid").value,902);
 assert.equal(sumMoney([{minor:100,currency:"USD"}],"EUR","complete","paid").value,null);
 assert.equal(sumMoney([{minor:0.1,currency:"EUR"}],"EUR","complete","paid").value,null);
});
test("period boundaries and missing history",()=>{
 const p={from:"2026-12-01T00:00:00Z",until:"2026-12-02T00:00:00Z"};
 assert.equal(inPeriod(p.from,p),true);assert.equal(inPeriod(p.until,p),false);
 assert.equal(inPeriod("invalid",p),false);
 assert.equal(series([], [p],()=>undefined,"partial","events")[0]?.measure.value,null);
 assert.equal(series([], [p],()=>undefined,"complete","events")[0]?.measure.value,0);
});
