# AG1 / MT01 — JWT, membresías y revocación
2026-12-13 · REV3 · rama código biopsia-31-ag1 · base bd700a7e8e11d633ae3eaada9eca62ca020fcc6d
Estado: IMPLEMENTACIÓN PARCIAL VERIFICADA POR API; montaje central y pruebas pendientes.

## 1. Fuentes y contraste
Leídos README, ADDENDUM REV3, CONTEXTO, PROTOCOLO, PROPIEDAD, ARQUEOLOGIA, DESBLOQUEO, CONVERGENCIA, prompt y misión central. Recuperados los 30 archivos BIO-01–30 por API (29 informes y BIO-22 plantilla); revisión focal de hallazgos de identidad y diagnóstico de los restantes, no se afirma lectura analítica exhaustiva de los 29. BIO-24 ya publicado. BIO-02 confirma bootstrap de última membership, metadatos no confiables y privilegio global; BIO-17 separa identidad profesional de autoridad; BIO-25/27/29 exigen scope y revocación fresca; BIO-24 autoridad OAuth. Reconsultar BIO-22 y arqueología nueva en MT02. Referencias arqueológicas del 11 dic recuperadas: AG1-INFORME-RECONCILIACION, AG1-ANEXO-A-RAMAS, AG1-AG2-MACROTURNOS-HASTA-CIERRE. CORE13 c67fb91b y founder-identities 21e10317, actor service blob fd3cc95360923a4ca7fbe763157a779ad5fe4024: INCOMPATIBLE como recuperación de identidad JWT, conserva alta implícita y escalada por admin global. CORE02 13403aabe80592f274bfa265c25c30b13159228b jwt.ts blob 3729b248a83f16989b4815cd544c2a63e190fb9b YA_PRESENTE (idéntico al inicial). Preservar firma JWT y TenantService.findMembership/revocación existentes. No merge ni cherry-pick.

## 2. Implementación y commits
- a33efe08918f23af4d62c5aa5b29074f47a0a95a: engine/auth/jwt-principal.ts nuevo resolver de solo lectura. Claim issuer-controlled, conflicto deniega, sin user_metadata, cuenta activa y binding sub, membership por clave exacta, suspensión, relectura cuenta y membership, rol tenant no rol global. No alta por autenticación. Preprovisionamiento explícito por autoridad confiable requerido.
- f0a984e82ca9ac0a569835dac63d3827a50ddce9: engine/auth/jwt.ts puerto estructural, descarta metadata editable antes de resolver, valida tenant y actor humano activo. Mantiene compatibilidad del puerto existente; P0 de re-alta por claim confiable sigue alcanzable hasta integrar resolver nuevo.
- a19b12de0944c90fa534df4df9d63b42e742cfd8: tenant-principal.ts vincula owner/id/userId/active y evita caída a otra empresa si sesión seleccionada pierde membership en composición no legacy.
- d79986bb8d86ab04a2a2d5c0a29603e667da2f89: jwt-verify.ts algoritmos own-property, clave JWKS compatible tipo/alg/uso, manejo body inválido y frontera exp.
- 4403ddf8889c31b3fbaf6a51c2a67ddb0df76c0d: cinco pruebas unitarias focales adjuntas, no ejecutadas.
- 1503320444545a5d2dad64af80efbfbcea3f316c: auth.ts sesión opaca valida expiración finita y cuenta vigente; conserva local-user sin fila únicamente modo session; sessionTenant no acepta expirado, firma de enlace hex y expiry entero seguro. Puerto assertActiveAccount reutilizable en enlaces. Revisar compatibilidad de datos legacy y tests históricos.

## 3. Integración reservada imprescindible
Coordinador / app.ts (líneas 724–726 del snapshot). Sustituir exactamente:
```diff
-    const { ActorService } = await import("./engine/actors/service.ts");
-    const actorService = new ActorService({ users, tenants: tenantService });
+    const { JwtMembershipActorResolver } = await import("./engine/auth/jwt-principal.ts");
+    const actorService = new JwtMembershipActorResolver({ users, tenants: tenantService });
```
El puerto jwt.ts acepta Pick<ActorService,"resolve">, por tanto no requiere cambio adicional de llamada. Alternativa AG10: delegar ActorService.resolve en nuevo resolver sin duplicar implementación, elegir UNA integración. No activar ambas como caminos divergentes. El resolver anterior puede re-alta ante claim confiable hasta aplicar hunk; no certificar P0 cerrado. Para altas legítimas JWT, provisionar mediante operación administrativa autorizada de TenantService.addMembership vinculada a user/authProviderId y tenant vigente, jamás inferir de token; comprobar productores actuales y flujo de invitación antes de certificar. No cambiar signup legado a JIT. 
Segundo hunk coordinador en app.ts tras resolver owner y antes de c.set("owner", owner), para enlaces:
```diff
+    if (signedLink) await auth.assertActiveAccount(owner);
     c.set("owner", owner);
```
Mantener error handler y la verificación posterior de membership. Si se usa local-user legacy, conservar compatibilidad solo perfil session. OAuth Google AG3 debe usar identidad fresca y comprobar consentimiento/generación; no editar google-auth.ts. No escribir app.ts ni engine/actors/service.ts ni tenant.ts. Ningún efecto real.

## 4. Pruebas y verificación
GitHub API: commits reales y comparación por SHA; no terminal/ejecución de pnpm en este flujo. Cinco escenarios nuevos: editable/conflict claim; no membership incluso admin; member no se eleva; revocación durante lookup; suspended/deleted. Ejecutar focal con runner real del repo al converger y añadir integración JWT middleware antes/después de revocación, signed-link deleted, opaque expiry, dos empresas y sesión legacy; validar tipos y suite de autoridad. No afirmar test PASS. Diff contra base incluye dos commits documentales de arranque anteriores a esta tarea, no modificados aquí; seis commits propios en seis rutas del perímetro, incluidos test. Código final HEAD 1503320444545a5d2dad64af80efbfbcea3f316c. No main, merge, despliegue, secretos.

## 5. Residuales y siguiente MT
P0: montaje del resolver y garantía de alta explícita, revisar todos callers de ActorService, prueba HTTP de revocación. MT02 PDP humano y roles frescos, denegación cross-tenant/actor inactive; comprobar binding de permiso y proyección OAuth. MT03 pruebas de revocación y fronteras, compatibilidad datos. No declarar cierre global ni sustituir autoridad de runtime por JWT.
