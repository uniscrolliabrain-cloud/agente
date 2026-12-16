import type {Coverage} from "../base/contracts";
export type Measure = Readonly<{value:number|null;coverage:Coverage;unit:string;basis:string}>;
export type Period = Readonly<{from:string;until:string}>;
const validCount=(n:number)=>Number.isSafeInteger(n)&&n>=0;
export function count<T>(rows:readonly T[],predicate:(row:T)=>boolean,coverage:Coverage,basis:string):Measure{
 return {value:coverage==="unknown"?null:rows.filter(predicate).length,coverage,unit:"count",basis};
}
export function ratio(numerator:number|null,denominator:number|null,coverage:Coverage,basis:string):Measure{
 const value=coverage==="unknown"||numerator===null||denominator===null||!validCount(numerator)||!validCount(denominator)||denominator===0||numerator>denominator?null:100*numerator/denominator;
 return {value,coverage,unit:"percent",basis};
}
export function compare(current:Measure,previous:Measure,equivalentPeriods:boolean){
 if(!equivalentPeriods||current.unit!==previous.unit||current.basis!==previous.basis||current.coverage!=="complete"||previous.coverage!=="complete"||current.value===null||previous.value===null||!Number.isFinite(current.value)||!Number.isFinite(previous.value))return null;
 const delta=current.value-previous.value;
 return {delta,relativePercent:previous.value>0?100*delta/previous.value:null,unit:current.unit==="percent"?"percentage-points":current.unit};
}
export function inPeriod(at:string|undefined,period:Period):boolean{
 const t=Date.parse(at??""),from=Date.parse(period.from),until=Date.parse(period.until);
 return Number.isFinite(t)&&Number.isFinite(from)&&Number.isFinite(until)&&from<until&&t>=from&&t<until;
}
export function sumMoney(rows:readonly {minor:number;currency:string}[],currency:string,coverage:Coverage,basis:string):Measure{
 let total=0;
 if(coverage!=="unknown"&&/^[A-Z]{3}$/.test(currency)){
  for(const row of rows){if(row.currency!==currency||!Number.isSafeInteger(row.minor)||!Number.isSafeInteger(total+row.minor))return {value:null,coverage,unit:currency+":minor",basis};total+=row.minor;}
  return {value:total,coverage,unit:currency+":minor",basis};
 }
 return {value:null,coverage,unit:currency+":minor",basis};
}
export function series<T>(rows:readonly T[],periods:readonly Period[],at:(row:T)=>string|undefined,coverage:Coverage,basis:string){
 // A caller must certify coverage separately for each source and period.
 // Partial coverage cannot establish a zero for a missing historical bucket.
 return periods.map(period=>({period,measure:count(rows,r=>inPeriod(at(r),period),coverage,basis)})).map(point=>point.measure.coverage!=="complete"&&point.measure.value===0?{...point,measure:{...point.measure,value:null}}:point);
}
