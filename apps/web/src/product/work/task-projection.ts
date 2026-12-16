import type {WorkItem} from "./model";
/** Current read contract does not supply a CAS revision or authorized organizational moves. */
export type RuntimeTaskRow={id:string;title:string;status:string;assignedTo:string|null;updatedAt:string;nextRunAt:string|null};
export function projectRuntimeTask(row:RuntimeTaskRow,names:ReadonlyMap<string,string>):WorkItem{
 const name=row.assignedTo?names.get(row.assignedTo):undefined;
 return {ref:{source:"runtime-tasks",kind:"task",id:row.id},title:row.title,sourceKind:"runtime",executionStatus:row.status,
 ...(row.assignedTo&&name?{assignee:{ref:{source:"company",kind:"responsible",id:row.assignedTo},name}}:{}),
 updatedAt:row.updatedAt,...(row.nextRunAt?{scheduledAt:row.nextRunAt}:{}),allowedMoves:[]};
}
