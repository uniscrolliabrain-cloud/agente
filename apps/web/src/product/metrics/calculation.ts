import type {Coverage} from "../base/contracts";
import { txt, local } from "../../i18n";
export type Measure = Readonly<{value:number|null;coverage:Coverage;unit:string;basis:string}>;
export type Period = Readonly<{from:string;until:string}>;
const validCount=(n:number)=>Number.isSafeInteger(n)&&n>=0;
export function count<T>(rows:readonly T[],predicate:(row:T)=>boolean,coverage:Coverage,basis:string):Measure{
 return {value:coverage==="unknown"?null:rows.filter(predicate).length,coverage,unit:"count",basis};
}
/** A ratio over part of the records is not the rate of the whole: without complete coverage there is none. */
export function ratio(numerator:number|null,denominator:number|null,coverage:Coverage,basis:string):Measure{
 const value=coverage!=="complete"||numerator===null||denominator===null||!validCount(numerator)||!validCount(denominator)||denominator===0||numerator>denominator?null:100*numerator/denominator;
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
  if(!rows.length&&coverage!=="complete")return {value:null,coverage,unit:currency+":minor",basis};
  return {value:total,coverage,unit:currency+":minor",basis};
 }
 return {value:null,coverage,unit:currency+":minor",basis};
}
export function series<T>(rows:readonly T[],periods:readonly Period[],at:(row:T)=>string|undefined,coverage:Coverage,basis:string):{period:Period;measure:Measure}[]{
 // A caller must certify coverage separately for each source and period.
 // Partial coverage cannot establish a zero for a missing historical bucket.
 // Rows without a readable date belong to no period, so no period can be called complete.
 const undated=rows.some(r=>!Number.isFinite(Date.parse(at(r)??"")));
 const seen:Coverage=undated&&coverage==="complete"?"partial":coverage;
 return periods.map(period=>{
  const from=Date.parse(period.from),until=Date.parse(period.until);
  if(!(from<until))return {period,measure:{value:null,coverage:"unknown",unit:"count",basis}};
  const measure=count(rows,r=>inPeriod(at(r),period),seen,basis);
  return {period,measure:measure.coverage!=="complete"&&measure.value===0?{...measure,value:null}:measure};
 });
}
/** The value with its unit; amounts are stored in minor units and never shown as such. */
export function measureLabel(m:Measure,locale=local()):string{
 if(m.value===null||!Number.isFinite(m.value))return txt("Sin datos suficientes");
 if(m.unit==="count")return new Intl.NumberFormat(locale).format(m.value);
 if(m.unit==="percent")return new Intl.NumberFormat(locale,{style:"percent",maximumFractionDigits:1}).format(m.value/100);
 const currency=/^([A-Z]{3}):minor$/.exec(m.unit)?.[1];
 if(!currency)return txt("Sin datos suficientes");
 const format=new Intl.NumberFormat(locale,{style:"currency",currency});
 return format.format(m.value/10**(format.resolvedOptions().maximumFractionDigits??2));
}
