// MT06: compare metadata-only notebook snapshots, never notebook text.
export type Revision = {id:string; version?:number; revision?:unknown; state?:string};
export function compareRevisions(before: Revision[] | null, after: Revision[]) {
  if (before === null) return {baseline:"NO_DATA" as const, added:[], changed:[], removed:[]};
  const old = new Map(before.map(x=>[x.id,x]));
  const now = new Map(after.map(x=>[x.id,x]));
  return {baseline:"AVAILABLE" as const,
    added:after.filter(x=>!old.has(x.id)).map(x=>x.id),
    changed:after.filter(x=>{const p=old.get(x.id);return p && (p.version!==x.version || p.revision!==x.revision || p.state!==x.state)}).map(x=>({id:x.id,from:old.get(x.id),to:x})),
    removed:before.filter(x=>!now.has(x.id)).map(x=>x.id)};
}
