// CORE12 R2: local, read-only reception manifest. Never runs gates or providers.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve as resolvePath } from 'node:path';
import { pathToFileURL } from 'node:url';

const lanes = [
  'c8-registro','c8-verticales','autoridad-efectos','bus-resultados',
  'rls-cognition','laia-jev','sop-procedure','pattern-publication',
  'empresa-c9','arqueologia-p03','superficies','certificacion-e2e'
];
const circuits = {
  C01:[3,5,12], C02:[4,5,6,12], C03:[3,4,6,7],
  C04:[1,2,3,9], C05:[7,8,9], C06:[5,9,11],
  C07:[2,3,4,12], C08:[4,6,11,12]
};
const id = n => 'AG' + String(n).padStart(2,'0');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (cwd,args) => { const out=execFileSync('git',args,{cwd,encoding:'utf8',timeout:15000,maxBuffer:16*1024*1024}); return args.includes('-z')?out:out.trim(); };
const resolve = (root,ref) => git(root,['rev-parse','--verify',ref+'^{commit}']);
const ancestor = (root,a,b) => {
  try { git(root,['merge-base','--is-ancestor',a,b]); return true; }
  catch(e) { if(e.status===1) return false; throw e; }
};
function parseArgs(args) {
  const options = {};
  for(let i=0;i<args.length;i+=2) {
    const key=args[i], value=args[i+1];
    if(!['--candidate','--base','--prefix'].includes(key) || !value || value.startsWith('-') || Object.hasOwn(options,key))
      throw Error('Usage: node scripts/core12-reception.mjs --candidate <full SHA> --base <full SHA> [--prefix refs/remotes/origin/]');
    options[key]=value;
  }
  for(const key of ['--candidate','--base']) if(!/^[a-f0-9]{40}$/.test(options[key]??'')) throw Error(key+' requires full SHA');
  const prefix=options['--prefix']??'refs/remotes/origin/';
  if(!['refs/remotes/origin/','refs/heads/'].includes(prefix)) throw Error('Unsupported ref prefix');
  return {candidate:options['--candidate'],base:options['--base'],prefix};
}
// Explicitly separate integration evidence from the branch's documentary history.
function commitMap(root, tip, candidate, commits) {
  return commits.map(sha => {
    const parents=git(root,['show','-s','--format=%P',sha]).split(' ').filter(Boolean);
    const paths=git(root,['diff-tree','--root','-m','--no-commit-id','--name-only','-r','-z',sha]).split('\0').filter(Boolean);
    const files=[...new Set(paths)];
    const functional=files.filter(p=>!p.startsWith('docs/campaigns/core12/'));
    return {sha,parents,files,functional,kind:parents.length>1?'MERGE_REVIEW':functional.length?'FUNCTIONAL_REVIEW':'CAMPAIGN_DOCS',
      ancestorOfCandidate:ancestor(root,sha,candidate)};
  });
}
export function collectReception(options, cwd=process.cwd()) {
  options=parseArgs(['--candidate',options.candidate,'--base',options.base,'--prefix',options.prefix??'refs/remotes/origin/']);
  const root=git(cwd,['rev-parse','--show-toplevel']);
  const candidate=resolve(root,options.candidate), base=resolve(root,options.base);
  const head=resolve(root,'HEAD');
  const dirty=git(root,['status','--porcelain=v1','--untracked-files=all']).length>0;
  if(head!==candidate || dirty || !ancestor(root,base,candidate)) throw Error('Candidate must be checked out, clean and descend from base');
  const pkg=JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
  const commands=['typecheck','build:server','verify:server-dist','test:capacidades','test:arquitectura','test:cognition-v2','verify:slice','gate'].map(name=>({
    name, command:typeof pkg.scripts?.[name]==='string'?['pnpm','run',name]:null,status:'NOT_RUN'
  }));
  const deliveries=lanes.map((lane,i)=>{
    const agent=id(i+1),ref=options.prefix+'campaign/core12-'+agent.toLowerCase()+'-'+lane;
    let tip;
    try { tip=resolve(root,ref); } catch { return {agent,ref,status:'REF_UNAVAILABLE'}; }
    const mergeBase=git(root,['merge-base',base,tip]);
    const commits=git(root,['rev-list','--reverse',mergeBase+'..'+tip]).split('\n').filter(Boolean);
    const files=git(root,['diff','--name-only','-z',mergeBase,tip]).split('\0').filter(Boolean);
    const handoff=files.filter(p=>p.startsWith('docs/campaigns/core12/handoff/'+agent+'/'));
    return {agent,ref,tip,mergeBase,commits,commitMap:commitMap(root,tip,candidate,commits),files,handoff,tipAncestorOfCandidate:ancestor(root,tip,candidate),
      status:'REVIEW_REQUIRED'};
  });
  const conflicts=new Map();
  for(const d of deliveries) for(const file of d.files??[]) {
    if(file.startsWith('docs/campaigns/core12/')) continue;
    const owners=conflicts.get(file)??[]; owners.push(d.agent); conflicts.set(file,owners);
  }
  return {schema:'core12-reception-v2',candidate,base,head,dirty,
    lockSha256:sha256(readFileSync(join(root,'pnpm-lock.yaml'))),
    packageSha256:sha256(readFileSync(join(root,'package.json'))),
    deliveries,overlappingPaths:[...conflicts].filter(([,owners])=>owners.length>1).map(([path,owners])=>({path,owners})),
    circuits:Object.entries(circuits).map(([c,owners])=>({circuit:c,owners:owners.map(id),status:'NOT_RUN'})),
    commands, verdict:'NOT_CERTIFIED',
    notes:['Local refs only; fetch separately before use.','Ancestry does not establish semantic equivalence; cherry-picks need review.','Overlaps are review candidates, not proven merge conflicts.','No command in the manifest is executed.']};
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolvePath(process.argv[1])).href) {
  try { process.stdout.write(JSON.stringify(collectReception(parseArgs(process.argv.slice(2))),null,2)+'\n'); }
  catch(e) { process.stderr.write('CORE12 reception: '+(e instanceof Error?e.message:String(e))+'\n'); process.exitCode=1; }
}
