import assert from "node:assert/strict";
import { test } from "node:test";
import { maitreyaSignupRoutes } from "../apps/server/src/maitreya-signup.ts";
import { personas, profile } from "../apps/server/src/maitreya-seed.ts";
import type { Store } from "../apps/server/src/db.ts";
import type { Config } from "../apps/server/src/config.ts";
test("Maitreya seed stays tenant scoped and contains five cloned professionals",()=>{
 assert.equal(profile.tenantId,"maitreya");
 assert.deepEqual(personas.map(x=>x.persona.id),["laia","marcos","pedro","antonio","juan"]);
 assert.ok(personas.every(x=>!x.persona.capabilities.crossTenant && x.sopIds.length===0));
});
test("confirmation link GET cannot create or modify any data",async()=>{
 const db=new Proxy({}, {get(){throw new Error("unexpected db access")}}) as Store;
 const app=maitreyaSignupRoutes(db,{authProvider:"session"} as Config);
 const res=await app.request("/maitreya/confirm?token="+"A".repeat(43));
 assert.equal(res.status,200);
 assert.equal(res.headers.get("cache-control"),"no-store");
 assert.match(await res.text(),/method="post"/);
});
test("private signup rejects unsupported auth provider before accessing DB",async()=>{
 const db=new Proxy({}, {get(){throw new Error("unexpected db access")}}) as Store;
 const app=maitreyaSignupRoutes(db,{authProvider:"supabase"} as Config);
 app.onError((error,c)=>c.json({message:error.message},503));
 const res=await app.request("/maitreya/signup",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});
 assert.equal(res.status,503);
 assert.match(await res.text(),/Alta no disponible/);
});
