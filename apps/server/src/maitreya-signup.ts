// MAITREYA_PMV_SIGNUP_V1 — fixed founder invitation, no platform-admin grant.
// The recovery mailbox is operator-configured, never accepted from the request.
import { createHash, randomBytes } from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import type { Config } from "./config.ts";
import type { Store } from "./db.ts";
import { UserService, hashPassword } from "./users.ts";
import { AppError } from "./errors.ts";
import { RateLimiter } from "./rate-limit.ts";
import { ResendClient } from "../../../packages/integrations/src/resend.ts";
import { bootstrapAgency } from "../../../scripts/lib/agency-bootstrap.ts";
import { profile, personas } from "./maitreya-seed.ts";

const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const KIND = "maitreya-signup";
const LOCK = "maitreya-founder-signup-v1";
const bodySchema = z.object({email:z.email(),password:z.string().min(8).max(200),confirmation:z.string().min(8).max(200)}).strict();
type Pending = {id:string; passwordHash:string; email:string; recovery:string; expiresAt:number};
const form = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Maitreya.ai</title><style>body{font:16px system-ui;max-width:440px;margin:12vh auto;padding:24px;color:#222}input,button{box-sizing:border-box;width:100%;padding:12px;margin:8px 0;font:inherit}label{display:block}button{background:#222;color:white;border:0;border-radius:8px}</style><h1>Maitreya.ai</h1><p>Alta privada del propietario</p><form id="signup"><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Contraseña (mínimo 8 caracteres)<input name="password" type="password" minlength="8" maxlength="200" required autocomplete="new-password"></label><label>Repetir contraseña<input name="confirmation" type="password" minlength="8" maxlength="200" required autocomplete="new-password"></label><button>Solicitar confirmación</button></form><p id="status" role="status"></p><a href="/">Volver al acceso</a><script>document.getElementById('signup').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button'),s=document.getElementById('status');b.disabled=true;try{const data=Object.fromEntries(new FormData(f));const r=await fetch('/api/auth/maitreya/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});s.textContent=r.ok?'Revisa el correo de confirmación autorizado.':'No se pudo completar la solicitud.';if(r.ok)f.reset()}catch{s.textContent='Error de conexión.'}finally{b.disabled=false}})</script></html>`;
export function maitreyaSignupRoutes(db:Store,config:Config){
 const app=new Hono();
 const limiter=new RateLimiter(3,60*60*1000);
 const configured=()=>{
   const email=process.env.MAITREYA_OWNER_EMAIL?.trim().toLowerCase();
   const recovery=process.env.MAITREYA_RECOVERY_EMAIL?.trim().toLowerCase();
   if(config.authProvider!=="session" || !email || !recovery || !z.email().safeParse(email).success || !z.email().safeParse(recovery).success) throw new AppError("Alta no disponible",503);
   return {email,recovery};
 };
 app.get("/maitreya/signup",c=>{c.header("Cache-Control","no-store");return c.html(form)});
 app.post("/maitreya/signup",async c=>{
   const {email,recovery}=configured();
   const verdict=limiter.take("request:"+ (c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"));
   if(!verdict.allowed)throw new AppError("Demasiados intentos",429);
   const body=bodySchema.parse(await c.req.json());
   if(body.email.trim().toLowerCase()!==email || body.password!==body.confirmation)throw new AppError("Solicitud no válida",422);
   const mail=new ResendClient({apiKey:config.resendApiKey,from:config.emailFrom});
   if(!mail.configured)throw new AppError("Correo no configurado",503);
   const token=randomBytes(32).toString("base64url"),id=digest(token);
   const passwordHash=await hashPassword(body.password);
   await db.transaction(async tx=>{
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",[LOCK]);
      if(await new UserService(tx).getByEmail(email)||await tx.get("system","tenant-membership","maitreya"))throw new AppError("Alta no disponible",409);
      await tx.put("system",KIND,{id:"pending",tokenDigest:id,email,recovery,passwordHash,expiresAt:Date.now()+15*60*1000});
   });
   const url=new URL("/api/auth/maitreya/confirm",config.publicUrl);
   url.searchParams.set("token",token);
   await mail.send({to:recovery,subject:"Confirmación de alta Maitreya.ai",text:"Confirma únicamente si solicitaste el alta: "+url.href,html:"<p>Confirma únicamente si solicitaste el alta.</p><p><a href='"+url.href+"'>Confirmar Maitreya</a></p>",idempotencyKey:"maitreya-"+id});
   return c.json({ok:true});
 });
 // GET never consumes tokens (mail scanners may follow links).
 app.get("/maitreya/confirm",c=>{
   c.header("Cache-Control","no-store");c.header("Referrer-Policy","no-referrer");
   const token=c.req.query("token")??"";
   if(!/^[A-Za-z0-9_-]{43}$/.test(token))throw new AppError("Confirmación inválida",422);
   return c.html('<!doctype html><html lang="es"><meta charset="utf-8"><title>Confirmar Maitreya</title><h1>Confirmar alta Maitreya.ai</h1><form method="post"><input type="hidden" name="token" value="'+token+'"><button>Confirmar mi cuenta</button></form></html>');
 });
 app.post("/maitreya/confirm",async c=>{
   const {email,recovery}=configured();
   const verdict=limiter.take("confirm:"+ (c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"));
   if(!verdict.allowed)throw new AppError("Demasiados intentos",429);
   const token=z.string().regex(/^[A-Za-z0-9_-]{43}$/).parse((await c.req.parseBody()).token);
   await db.transaction(async tx=>{
     await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",[LOCK]);
     const pending=await tx.get<Pending & {tokenDigest:string}>("system",KIND,"pending");
     if(!pending||pending.tokenDigest!==digest(token)||pending.expiresAt<=Date.now()||pending.email!==email||pending.recovery!==recovery)throw new AppError("Confirmación inválida o caducada",422);
     const users=new UserService(tx);
     if(await users.getByEmail(email)||await tx.get("system","tenant-membership","maitreya"))throw new AppError("Alta no disponible",409);
     const user=await users.create({email,name:"Founder Maitreya",password:randomBytes(32).toString("base64url"),role:"user"});
     const record=await tx.get<{id:string;data:unknown;passwordHash:string}>("system","users",user.id);
     if(!record)throw new Error("MAITREYA_USER_MISSING");
     await tx.put("system","users",{...record,passwordHash:pending.passwordHash});
     await bootstrapAgency(tx,config,user.id,profile,{ownerEmail:email,personas,sops:[],status:"complete"});
     await tx.remove("system",KIND,"pending");
   });
   return c.html('<!doctype html><html lang="es"><meta charset="utf-8"><h1>Cuenta creada</h1><p>Ya puedes entrar con tu email y contraseña.</p><a href="/">Ir a AgntiaPro</a></html>');
 });
 return app;
}
