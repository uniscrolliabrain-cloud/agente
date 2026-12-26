import {test} from "node:test";
import assert from "node:assert/strict";
import {CodeSessionStore} from "./code-session-store.ts";
import type {TenantScopedStore} from "../../db-tenant.ts";
const id="123e4567-e89b-42d3-a456-426614174000";
const session={id,repository:"org/repo",expiresAt:"2030-01-01T00:00:00Z",scope:{tenantId:"t",owner:"o",actorId:"a",connectionId:"c",connectionGeneration:"1",repositoryId:"r",correlationId:"x",revision:"a".repeat(40)}};
function fixture(){let row:Record<string,unknown>|null=null;const db={get:async()=>structuredClone(row),insertIfAbsent:async(_o:string,_k:string,v:Record<string,unknown>)=>{if(row)return null;row=structuredClone(v);return v;},compareAndSwap:async(_o:string,_k:string,_i:string,e:Record<string,unknown>,p:Record<string,unknown>)=>{if(!row||Object.entries(e).some(([k,v])=>row?.[k]!==v))return null;row={...row,...p};return row;}} as unknown as TenantScopedStore;return new CodeSessionStore(db,"t","o");}
test("persistent lifecycle and stale version",async()=>{const s=fixture();await s.create(session);await s.transition(id,1,"ready",{providerId:"p"});await assert.rejects(s.transition(id,1,"closing"));await s.transition(id,2,"busy",{attemptId:id});await s.transition(id,3,"unknown");await assert.rejects(s.transition(id,4,"ready"));});
test("scope mismatch",async()=>{await assert.rejects(fixture().create({...session,scope:{...session.scope,tenantId:"other"}}));});
test("duplicate session",async()=>{const s=fixture();await s.create(session);await assert.rejects(s.create(session));});
