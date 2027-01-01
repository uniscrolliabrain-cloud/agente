import { txt } from "../../i18n";
export type JourneyItem={id:string;kind:"plan"|"knowledge"|"candidate";title:string;summary?:string;text?:string;method?:string;acceptance?:string;sourceIds:string[];items?:string[];resultGuide?:{expectedOutput:string;steps:{id:string;text:string}[];humanDecision:string;acceptanceChecks:string[];variants:string[];nextCandidateIds:string[]}};
export type JourneyPage={tenantId:string;packageVersion:string;packageCommit:string;authority:"none";classification:"untrusted-editorial-content";items:JourneyItem[];nextCursor:string|null};
export function mergeJourneyPage(previous:JourneyItem[],page:JourneyPage,tenant:string,version:string,commit:string){
 if(page.tenantId!==tenant||page.packageVersion!==version||page.packageCommit!==commit||page.authority!=="none"||page.classification!=="untrusted-editorial-content"||!Array.isArray(page.items)||page.items.length>20||new Set(page.items.map(x=>x.id)).size!==page.items.length)throw Error(txt("Recorrido no verificable"));
 return [...new Map([...previous,...page.items].map(x=>[x.id,x])).values()];
}
export function selectedJourney(items:JourneyItem[],id:string|null){return items.find(x=>x.id===id);}

// A reference to designed work, never an assignment, receipt or execution authority.
export function candidateReference(item:JourneyItem|undefined,scope:{tenantId:string;packageVersion:string;packageCommit:string}){
 if(!item||item.kind!=="candidate"||!scope.tenantId||!scope.packageVersion||!scope.packageCommit)return undefined;
 return {tenantId:scope.tenantId,externalKey:item.id,packageVersion:scope.packageVersion,packageCommit:scope.packageCommit,classification:"designed-work-not-operational-fact" as const,authority:"none" as const};
}
