import {execFileSync} from "node:child_process";
import {writeFileSync} from "node:fs";
const sha="dcc97e7a3980e40b80ffdf422c0aef23a9de771a";
const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:32*1024*1024});
const paths=git("ls-tree","-r","--name-only",sha,"apps/web","apps/ui-lab").trim().split("\n").filter(Boolean);
const groups={pages:paths.filter(p=>/\/(pages|workspaces|landing)\//.test(p)),components:paths.filter(p=>/\/components\//.test(p)),styles:paths.filter(p=>/\.(css|scss)$/.test(p)),assets:paths.filter(p=>/\/public\//.test(p))};
const report={sha,total:paths.length,groups,paths};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(report,null,2)+"\n");else console.log(JSON.stringify(report,null,2));
