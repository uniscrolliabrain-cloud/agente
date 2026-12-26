// MAITREYA_PMV_SIGNUP_V1 — fixed founder invitation, no platform-admin grant.
// The recovery mailbox is operator-configured, never accepted from the request.
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import type { Config } from "./config.ts";
import type { Store } from "./db.ts";
import { UserService, hashPassword } from "./users.ts";
import { AppError } from "./errors.ts";
import { RateLimiter } from "./rate-limit.ts";
import { ResendClient } from "../../../packages/integrations/src/resend.ts";
import { bootstrapAgency } from "../../../scripts/lib/agency-bootstrap.ts";
import { profile } from "./maitreya-seed.ts";
import { publishMaitreyaProfessionals } from "./maitreya-publication.ts";
import { publicSignupEnabled } from "./auth-signup.ts";
import type { EventBus } from "./engine/events/bus.ts";

const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const KIND = "maitreya-signup";
const LOCK = "maitreya-founder-signup-v1";
const bodySchema = z.object({email:z.email(),password:z.string().min(8).max(200),confirmation:z.string().min(8).max(200),recovery:z.email()}).strict();
type Pending = {id:string; passwordHash:string; email:string; recovery:string; expiresAt:number; attempts:number; salt:string; codeDigest:string; challenge:string};
const form = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Crear cuenta</title><h1>Crear cuenta — Maitreya.ai</h1><p>Al confirmar, crearás tu cuenta de Maitreya y activarás sus cinco profesionales digitales.</p><form id="signup"><p><label>Email de acceso <input name="email" type="email" required autocomplete="email"></label></p><p><label>Contraseña <input name="password" type="password" minlength="8" maxlength="200" required autocomplete="new-password"></label></p><p><label>Repetir contraseña <input name="confirmation" type="password" minlength="8" maxlength="200" required autocomplete="new-password"></label></p><p><label>Email de recuperación <input name="recovery" type="email" required autocomplete="email"></label></p><button>Enviar código</button></form><form id="confirm" hidden><label>Código recibido <input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code"></label><button>Confirmar cuenta</button></form><p id="status" role="status"></p><a href="/?acceso=1">Volver al inicio de sesión</a><script>let challenge='';const s=document.getElementById('status'),a=document.getElementById('signup'),b=document.getElementById('confirm');async function post(path,data){const r=await fetch('/api/auth/maitreya/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const j=await r.json();if(!r.ok)throw Error(typeof j.error==='string'?j.error:'No se pudo completar la solicitud');return j}a.addEventListener('submit',async e=>{e.preventDefault();const button=a.querySelector('button');button.disabled=true;try{const j=await post('signup',Object.fromEntries(new FormData(a)));challenge=j.challenge;a.reset();a.hidden=true;b.hidden=false;s.textContent='Introduce el código enviado al correo de recuperación.'}catch(e){s.textContent=e.message}finally{button.disabled=false}});b.addEventListener('submit',async e=>{e.preventDefault();const button=b.querySelector('button');button.disabled=true;try{await post('confirm',{challenge,code:new FormData(b).get('code')});b.reset();b.hidden=true;s.textContent='Cuenta creada. Ya puedes iniciar sesión.'}catch(e){s.textContent=e.message}finally{button.disabled=false}})</script></html>`;
export function maitreyaSignupRoutes(db:Store,config:Config,bus?:EventBus){
 const app=new Hono();
 const limiter=new RateLimiter(3,60*60*1000);
 const configured=()=>{
   const email=process.env.MAITREYA_OWNER_EMAIL?.trim().toLowerCase();
   const recovery=process.env.MAITREYA_RECOVERY_EMAIL?.trim().toLowerCase();
   if(config.authProvider!=="session" || !email || !recovery || !z.email().safeParse(email).success || !z.email().safeParse(recovery).success || db.recordsRls) throw new AppError("Alta no disponible",503);
   return {email,recovery};
 };
 app.get("/maitreya/signup",async c=>{
   c.header("Cache-Control","no-store");
   if(publicSignupEnabled(config,db) && await db.get("system","tenant-membership","maitreya")) {
     return c.redirect("/?registro=1");
   }
   return c.html(form);
 });
 app.post("/maitreya/signup",async c=>{
   const {email,recovery}=configured();
   const verdict=limiter.take("request:"+ (c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"));
   if(!verdict.allowed)throw new AppError("Demasiados intentos",429);
   const body=bodySchema.parse(await c.req.json());
   if(body.email.trim().toLowerCase()!==email || body.password!==body.confirmation || body.recovery.trim().toLowerCase()!==recovery)throw new AppError("Solicitud no válida",422);
   const mail=new ResendClient({apiKey:config.resendApiKey,from:process.env.MAITREYA_EMAIL_FROM?.trim() || config.emailFrom});
   if(!mail.configured)throw new AppError("Correo no configurado",503);
   const challenge=randomBytes(32).toString("base64url"),salt=randomBytes(32).toString("hex"),code=String(randomInt(0,1000000)).padStart(6,"0");
   const passwordHash=await hashPassword(body.password);
   await db.transaction(async tx=>{
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",[LOCK]);
      if(await new UserService(tx).getByEmail(email)||await tx.get("system","tenant-membership","maitreya"))throw new AppError("Alta no disponible",409);
      await tx.put("system",KIND,{id:"pending",challenge,salt,codeDigest:digest(salt+code),attempts:0,email,recovery,passwordHash,expiresAt:Date.now()+10*60*1000});
   });
   await mail.send({to:recovery,subject:"Código de confirmación AgntiaPro",text:"Código de alta: "+code+". Caduca en 10 minutos. No lo compartas.",html:"<p>Tu código de alta: <strong>"+code+"</strong></p><p>Caduca en 10 minutos. No lo compartas.</p>",idempotencyKey:"maitreya-"+challenge});
   return c.json({ok:true,challenge});
 });
 // GET does not consume any token or create an account.
 app.get("/maitreya/confirm",c=>{c.header("Cache-Control","no-store");return c.html('<!doctype html><html lang="es"><a href="/api/auth/maitreya/signup">Crear cuenta</a><form method="post"></form></html>')});
 app.post("/maitreya/confirm",async c=>{
   const {email,recovery}=configured();
   const verdict=limiter.take("confirm:"+ (c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"));
   if(!verdict.allowed)throw new AppError("Demasiados intentos",429);
   const {challenge,code}=z.object({challenge:z.string().regex(/^[A-Za-z0-9_-]{43}$/),code:z.string().regex(/^\d{6}$/)}).strict().parse(await c.req.json());
   const confirmed=await db.transaction(async tx=>{
     await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",[LOCK]);
     const pending=await tx.get<Pending>("system",KIND,"pending");
     if(!pending||pending.challenge!==challenge||pending.expiresAt<=Date.now()||pending.email!==email||pending.recovery!==recovery||pending.attempts>=5)return false;
     if(!timingSafeEqual(Buffer.from(pending.codeDigest,"hex"),Buffer.from(digest(pending.salt+code),"hex"))){await tx.put("system",KIND,{...pending,attempts:pending.attempts+1});return false;}
     const users=new UserService(tx);
     if(await users.getByEmail(email)||await tx.get("system","tenant-membership","maitreya"))throw new AppError("Alta no disponible",409);
     const user=await users.create({email,name:"Founder Maitreya",password:randomBytes(32).toString("base64url"),role:"user"});
     const record=await tx.get<{id:string;data:unknown;passwordHash:string}>("system","users",user.id);
     if(!record)throw new Error("MAITREYA_USER_MISSING");
     await tx.put("system","users",{...record,passwordHash:pending.passwordHash});
     await bootstrapAgency(tx,config,user.id,profile,{ownerEmail:email,sops:[],status:"complete"});
     await publishMaitreyaProfessionals(tx,user.id,bus);
     await tx.remove("system",KIND,"pending");
     return true;
   });
   if(!confirmed)throw new AppError("Código inválido o caducado",422);
   return c.json({ok:true});
 });
 return app;
}
