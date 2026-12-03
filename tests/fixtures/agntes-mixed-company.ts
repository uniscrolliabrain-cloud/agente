export function mixedCompanyFixture(tenantId: string) {
  const profiles = ["director","operator","analyst"].map((userId,i)=>({
    id:userId,userId,tenantId,revision:1,profession:["Dirección","Operaciones","Análisis"][i],
    positionRefs:[["direction","operations","analysis"][i]],responsibilities:[],competencies:[]
  }));
  const input={tenantId,revision:1,positions:[
    {id:"direction",title:"Dirección",parent:null,occupants:[{kind:"human",userId:"director"},{kind:"agent",identityId:"agntia-laia"}]},
    {id:"operations",title:"Operaciones",parent:"direction",occupants:[{kind:"human",userId:"operator"},{kind:"agent",identityId:"agntia-marcos"}]},
    {id:"analysis",title:"Análisis",parent:"direction",occupants:[{kind:"human",userId:"analyst"}]},
  ]};
  return {input,profiles};
}
