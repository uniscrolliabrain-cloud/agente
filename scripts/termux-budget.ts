import { readConfig } from "../apps/server/src/config.ts";
import { createPool } from "../apps/server/src/db.ts";
import { connection } from "../apps/server/src/backup-postgres.ts";
import { totalmem, freemem } from "node:os";
import { performance } from "node:perf_hooks";
async function main(){
 const c=readConfig(); if(!c.databaseUrl) throw Error("DATABASE_REQUIRED");
 const {env}=connection(c.databaseUrl);
 if(env.PGDATABASE!=="agntia_local"||env.PGPORT!=="55433"||!env.PGHOST?.startsWith("/")) throw Error("LOCAL_ONLY");
 const pool=createPool(c.databaseUrl);
 try{
 const start=performance.now();const client=await pool.connect();const acquireMs=performance.now()-start;
 try{
 await client.query("BEGIN READ ONLY");await client.query("SET LOCAL statement_timeout='5000ms'");
 const t=performance.now();
 const {rows:[db]}=await client.query("SELECT count(*)::int AS connections, count(*) FILTER (WHERE state='active')::int AS active FROM pg_stat_activity WHERE datname=current_database() AND pid<>pg_backend_pid()");
 const queryMs=performance.now()-t;
 const {rows:[stats]}=await client.query("SELECT xact_commit::text,xact_rollback::text,tup_inserted::text,tup_updated::text,tup_deleted::text FROM pg_stat_database WHERE datname=current_database()");
 const {rows:[ext]}=await client.query("SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname='pg_stat_statements') AS available");
 console.log(JSON.stringify({at:new Date().toISOString(),ram:{total:totalmem(),free:freemem()},acquireMs,queryMs,db,stats,pgStatStatements:ext.available,poolMax:pool.options.max,taskWorkerEnabled:c.taskWorkerEnabled,flags:{cognitionConfigured:Boolean(process.env.COGNITION_V2_TENANTS),roleConfigured:Boolean(process.env.PROCESS_ROLE)}}));
 }finally{try{await client.query("ROLLBACK")}finally{client.release(true)}}
 }finally{await pool.end()}
}
main().catch(()=>{console.error("TERMUX_BUDGET_FAILED");process.exitCode=1});
