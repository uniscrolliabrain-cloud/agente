import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { compareRevisions } from "../../scripts/observe/lib/notebook-delta.ts";

function fixture(t: {after: (fn:()=>void)=>void}) {
  const root=mkdtempSync(join(tmpdir(),"obs-report-"));
  const out=join(root,"out");
  mkdirSync(out);
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const run=(script:string,...args:string[])=>{
    const result=spawnSync(process.execPath,["--import","tsx","scripts/observe/"+script+".ts","--dir",out,...args],{
      encoding:"utf8",timeout:30000,
      env:{...process.env,AGNTIA_OBS_PRIVATE_OUTPUT:"0",AGNTIA_OBS_TENANTS:"",AGNTIA_API_URL:"",AGNTIA_OBS_EMAIL:"",AGNTIA_OBS_PASSWORD:"",METRICS_TOKEN:"",AGNTIA_CHILDREN_TOKEN:""}
    });
    assert.equal(result.status,0,result.stderr||String(result.error??""));
  };
  const load=(name:string)=>JSON.parse(readFileSync(join(out,name+".json"),"utf8")).data;
  return {root,out,run,load};
}
test("observatorio: sin auditoría no se certifican cero vulnerabilidades",t=>{
  const f=fixture(t);
  f.run("dependencias","--audit",join(f.root,"missing"),"--outdated",join(f.root,"missing"));
  assert.equal(f.load("dependencias").auditComplete,false);
  assert.equal(f.load("dependencias").vulnerabilities,null);
  assert.match(readFileSync(join(f.out,"dependencias.md"),"utf8"),/NO_DATA/);
});
test("observatorio: TAP truncado no acredita suite completa",t=>{
  const f=fixture(t);const log=join(f.root,"tap.log");
  writeFileSync(log,"TAP version 13\nok 1 - partial\n");
  f.run("tests-salud","--log",log);
  assert.equal(f.load("tests-salud").complete,false);
  writeFileSync(log,"TAP version 13\nok 1 - complete\n1..1\n# tests 1\n# pass 1\n# fail 0\n# cancelled 0\n# skipped 0\n# todo 0\n");
  f.run("tests-salud","--log",log);
  assert.equal(f.load("tests-salud").complete,true);
});
test("observatorio: destino público sin acceso de producción, informes explícitos NO_DATA",t=>{
  const f=fixture(t);
  f.run("runtime-informes");
  assert.equal(f.load("runtime").connected,false);
  for(const report of ["empresa-evolucion","consumo-recibos","instalaciones-runtime","circuito-determinista"])assert.equal(f.load(report).complete,false);
  f.run("infra-observabilidad");
  assert.equal(f.load("infra-observabilidad").status,"NO_DATA");
  f.run("resumen");
  f.run("direccion");
  const executive=readFileSync(join(f.out,"00-resumen-ejecutivo.md"),"utf8");
  assert.match(executive,/NO_DATA|INCOMPLETO/);
  assert.match(executive,/Recuperar resultado completo de la suite/);
  assert.match(executive,/Recuperar auditoría de vulnerabilidades/);
});
test("observatorio: primer snapshot no inventa cambios",()=>{
  assert.equal(compareRevisions(null,[{id:"a",version:1}]).baseline,"NO_DATA");
  const d=compareRevisions([{id:"a",version:1}],[{id:"a",version:2},{id:"b",version:1}]);
  assert.deepEqual(d.added,["b"]);
  assert.equal(d.changed[0]?.id,"a");
  assert.deepEqual(d.removed,[]);
});
