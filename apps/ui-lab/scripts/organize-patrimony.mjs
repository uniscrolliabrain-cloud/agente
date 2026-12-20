import {execFileSync} from "node:child_process";
import {mkdirSync,writeFileSync,existsSync} from "node:fs";
import {dirname,resolve} from "node:path";
const root=execFileSync("git",["rev-parse","--show-toplevel"],{encoding:"utf8"}).trim();
const base=resolve(root,"apps/ui-lab");
const sha="dcc97e7a3980e40b80ffdf422c0aef23a9de771a";
const git=(...args)=>execFileSync("git",args,{cwd:root,maxBuffer:128*1024*1024});
const folders=["branding","references","concepts","scripts","assets","components","surfaces","pages","versions/v00","versions/v01","themes/light","themes/dark","themes/spatial","legacy","experimental"];
for(const project of ["agntiapro","maitreya/ecobotic","maitreya/social","sevende","ia-dev"])for(const folder of folders){const dir=resolve(base,"projects",project,folder);mkdirSync(dir,{recursive:true});if(!existsSync(resolve(dir,".gitkeep")))writeFileSync(resolve(dir,".gitkeep"),"");}
for(const folder of ["library/components","library/surfaces","library/templates","library/layouts","library/typography","library/icons","library/motion","library/transitions","factory/prompts","factory/scripts","factory/compiler","factory/generators","factory/validators","knowledge/iamotion","knowledge/cinematic-web","knowledge/spatial-ux","knowledge/generative-ui","knowledge/design-guidelines","campaigns","graph","termux"]){const dir=resolve(base,folder);mkdirSync(dir,{recursive:true});if(!existsSync(resolve(dir,".gitkeep")))writeFileSync(resolve(dir,".gitkeep"),"");}
const paths=git("ls-tree","-r","-z","--name-only",sha,"apps/web","apps/ui-lab").toString().split("\0").filter(Boolean);
const records=paths.map(path=>({path,commit:sha,kind:/\.(png|jpg|jpeg|webp|svg|woff2?|gif|ico|mp4)$/i.test(path)?"asset":/\.(css|scss)$/.test(path)?"style":/\/components\//.test(path)?"component":/\/workspaces\//.test(path)?"workspace":"other",status:"unverified"}));
const dest=resolve(base,"projects/agntiapro/versions/v00/inventory.json");writeFileSync(dest,JSON.stringify({commit:sha,total:records.length,records},null,2)+"\n");
console.log("Inventoried",records.length,"tracked paths; no source files moved.");
