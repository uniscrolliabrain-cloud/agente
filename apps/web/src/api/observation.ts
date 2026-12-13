import {apiFetch} from "./client";

// OBSERVATION_CENSUS_V1 - censo cognitivo de la empresa activa (solo administradores).
type Counts=Record<string,number>;
export type CognitiveCensus={kind:"cognitive-census";schemaVersion:1;tenantId:string;period:{from:string;until:string};
  circuit:{fast:{turns:Counts;total:number;pendingSlowObservation:number};slow:{jobs:Counts;failures:Counts};
    kernel:{decisions:Counts};runtime:{tasks:{kind:string;status:string;count:number}[]};observedTurnRatio:number|null};
  personas:{persona:string;turns:number}[];
  cards:{byCertainty:{epistemic:string;lifecycle:string;count:number}[];byFamily:Counts;recent:{id:string;title:string;epistemic:string;createdAt:string}[];storedIn:string};
  memory:{byKind:{memoryKind:string;epistemic:string;count:number}[];fedBy:Counts;storedIn:string};
  objects:Counts;graph:{layers:{relation:string;from:string;to:string;count:number}[];storedIn:string};
  attention:{workspaces:{actor:string;count:number}[];storedIn:string};journal:Counts;
  company:{recordsTouched:Counts;approvals:Counts}};

export function validateCensus(raw:unknown):CognitiveCensus{
  const c=raw as CognitiveCensus;
  if(!c||c.kind!=="cognitive-census"||c.schemaVersion!==1||typeof c.tenantId!=="string"||!c.circuit||!c.cards||!c.memory||!c.graph||!c.attention)
    throw Error("Censo no verificable");
  return c;
}
export async function readCensus(days:number,signal?:AbortSignal):Promise<CognitiveCensus>{
  const until=new Date(),from=new Date(until.getTime()-days*86_400_000);
  const q=new URLSearchParams({from:from.toISOString(),until:until.toISOString()});
  return validateCensus(await apiFetch(`/api/observation/census?${q}`,{signal}));
}
