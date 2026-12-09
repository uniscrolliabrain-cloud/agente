import assert from "node:assert/strict";
import {test} from "node:test";
import {isSpaceConnected,isMetaappConnected,isPilotSpace,isPilotMetaapp} from "../src/lib/connected-spaces.ts";
// CONNECTED_SPACES_V2: lecturas certificadas pasan al registro; lo que depende
// de cognicion V2 por empresa sigue siendo piloto opt-in y solo en sesion real.
test("certified read spaces are connected; knowledge stays a live-only pilot",()=>{
 for(const view of ["today","chat","whatsapp","formation","tasks","projects","documents","apps","centro-mando"] as const)assert.equal(isSpaceConnected(view),true,view);
 for(const view of ["memory","team","command-studio","users","operations","workspace","control-center"] as const)assert.equal(isSpaceConnected(view),false,view);
 assert.equal(isPilotSpace("memory",true,true),true);
 assert.equal(isPilotSpace("memory",true,false,true),true);
 assert.equal(isPilotSpace("memory",false,true),false);
 assert.equal(isPilotSpace("memory",true,false),false);
 for(const view of ["tasks","projects","documents","apps","centro-mando","team","command-studio"] as const)assert.equal(isPilotSpace(view,true,true),false,view);
});
test("Mi Empresa is connected; observability stays a live-only pilot",()=>{
 assert.equal(isMetaappConnected("company"),true);
 assert.equal(isMetaappConnected("observability"),false);
 assert.equal(isPilotMetaapp("observability",true,true),true);
 assert.equal(isPilotMetaapp("observability",false,true),false);
 assert.equal(isPilotMetaapp("company",true,true),false);
 assert.equal(isPilotMetaapp("code",true,true),false);
});
