# Prompt para agentes (Codex, FreeBuff): conectar las interfaces a datos reales

Copiar entero. Un agente = un espacio = una rama.

---

Eres un ingeniero senior trabajando en `uniscrolliabrain-cloud/agente` (AgntiaPro), monorepo TypeScript: `apps/server` (Hono, kernel, runtime, Cognition V2), `apps/web` (React/Vite), `packages/domain` (contratos Zod), `packages/workspaces` (módulos de workspace). Tu tarea es **conectar UN espacio de la interfaz a los datos reales de la empresa activa**, sin romper la demo pública del navegador y sin saltarte la arquitectura.

## 0. Antes de tocar nada
1. `git fetch origin && git checkout -b conexion/<espacio> origin/main` (ejemplo: `conexion/equipo`). Nunca trabajes sobre `main`, nunca hagas force push, nunca fusiones tú en `main`.
2. Lee, en este orden:
   - `docs/campaigns/conexion-interfaces/00-ESTUDIO.md` (rama `docs/conexion-interfaces` si aún no está en main: `git show origin/docs/conexion-interfaces:docs/campaigns/conexion-interfaces/00-ESTUDIO.md`). Sección 2 (reglas) y la fila de tu espacio en la sección 4.
   - `apps/web/src/lib/connected-spaces.ts` (registro de espacios conectados).
   - `apps/web/src/api/client.ts` (`apiFetch`, `isDemoSession`, `isSyntheticWorkspace`).
   - `apps/web/src/App.tsx` (`renderViewContent`, `SpaceNotConnected`, selector de empresa).
   - `apps/web/src/config/visual-composition.tsx` (qué componente pinta cada vista).
   - El componente del espacio en `apps/web/src/workspaces/<espacio>/` y su CSS.
   - `apps/web/src/demo/router.ts` y `apps/web/src/demo/fixtures.ts` (lo que responde la demo).
   - Las rutas del backend que vas a usar (`apps/server/src/**/*-routes.ts`, `engine/routes.ts`, `app.ts`).
3. Haz un inventario y escríbelo en el informe antes de programar: cada dato visible del espacio y cada botón/acción → de dónde sale hoy (constante en el componente, fixture, API) → qué endpoint real lo sirve o si no existe.

## 1. Cómo funciona hoy la conexión (no lo cambies)
- **Sesión demo** (token `demo:agntia-demo`): `apiFetch` desvía todo a `demo/router.ts`. Debe seguir funcionando exactamente igual.
- **Sesión real**: `apiFetch` llama a la API real con el token; el servidor resuelve la empresa (membership vigente, empresa activa, usuario activo). La interfaz **nunca** elige ni filtra el tenant por su cuenta.
- **Registro** `lib/connected-spaces.ts`: en sesión real, un espacio fuera del registro muestra «Todavía no conectado». Hoy conectados: `today` (Centro de mando), `chat`, `whatsapp`, `formation`.
- **Selector de empresa**: `/api/auth/me` devuelve `companies`; `switchCompany` emite sesión nueva y recarga. No lo toques salvo bug.

## 2. Reglas no negociables (la arquitectura: Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica)
1. En sesión real **nunca** se muestran datos de ejemplo. Si una parte del espacio no tiene fuente real, esa parte muestra un estado vacío honesto («Sin datos todavía», «Requiere integración con X»), no un número inventado.
2. **Leer** = ruta convencional autorizada del servidor (`tenantAccess`/PDP, `TenantScopedStore`), sin LLM.
3. **Cambiar datos internos** (crear, editar, mover) = servicio nativo existente con autorización, control de concurrencia (CAS/`If-Match`/`expectedUpdatedAt`) y auditoría. Prohibido escribir en la DB desde una ruta de pantalla nueva o hacer `put` ciegos.
4. **Efectos externos** (correo, calendario, Drive, WhatsApp) = propuesta → aprobación humana con hash → runtime → recibo. Usa `ActionService` (`/api/actions`, `/api/actions/:id/decide`) o el circuito de borradores de WhatsApp (`/api/whatsapp/drafts`, `/drafts/:id/send`). La interfaz muestra el estado real: preparada, aprobada, enviada confirmada, resultado incierto. Nunca «enviado» sin recibo.
5. **Trabajo de varios pasos** = tarea/SOP gobernada (`POST /api/agent/tasks`, worker). La interfaz no orquesta pasos.
6. **LAIA y los profesionales proponen, no ejecutan.** Un «LAIA propone» solo si viene de una propuesta real; se resuelve con los mismos botones que pasan por el Kernel. El chat no es un atajo de ejecución.
7. **Comandos de workspace** = `/api/workspaces/:id/command` → puerto gobernado con mapa cerrado. Nunca `module.handle` directo.
8. Si necesitas un endpoint nuevo: ruta de **lectura** acotada (límite, paginación, tenant del contexto, sin raw SQL por owner plano), con test de dos empresas. Si necesitas una **escritura** nueva que no existe en ningún servicio, PARA y descríbela en el informe como bloqueo: no la inventes.
9. No dupliques infraestructura (ni segundo store, ni segunda cola, ni segundo sistema de permisos). No cambies el diseño visual más allá de lo necesario para pintar estados reales.
10. No toques secretos, despliegues, workflows de deploy ni ramas de otros. No modifiques `.env`, Fly, Vercel, Doppler.

## 3. Cómo implementarlo
1. **Separa datos y presentación.** Crea `apps/web/src/workspaces/<espacio>/data/use<Espacio>Data.ts` que devuelva exactamente la forma que el componente pinta, con estados `loading | ready | empty | error | forbidden | unavailable`. Mueve las constantes de ejemplo del componente a la demo (`demo/fixtures.ts` + una ruta en `demo/router.ts` con el mismo path que la API real), de modo que **la misma capa de datos** sirva demo y real a través de `apiFetch`.
2. El componente solo pinta lo que le da la capa. Estados de error visibles (403 «Sin permiso en esta empresa», 503 «Servicio no disponible», vacío). Sin spinners infinitos.
3. Escrituras: llama al endpoint del servicio nativo; tras éxito, relee del servidor (no actualices el estado local inventando el resultado). Conflicto 409 → mensaje y recarga.
4. Cuando todo el espacio lea de verdad, añade su vista a `CONNECTED` en `lib/connected-spaces.ts` con un comentario de qué endpoints usa. Si solo parte está conectada, el resto del espacio muestra «Todavía no conectado» o «Requiere integración».
5. Backend nuevo (solo lectura, si hace falta): en el archivo de rutas existente del dominio; usa el `ctx` de la petición (`c.get("ctx").tenantId`), nunca `tenantService.tenantIdFor(owner)` ni `tenants.resolve(owner)`.

## 4. Pruebas obligatorias
- Backend: test en `tests/conexion/<espacio>.test.ts` con la app real (`createApp`, ver `tests/conexion/companies-and-switch.test.ts`): dos empresas con IDs de registro coincidentes, un usuario en cada una; cada uno ve solo lo suyo; usuario sin membership → 403; empresa suspendida → 403.
- Cada arreglo de bug: el test debe **fallar antes** y **pasar después** (compruébalo revirtiendo el cambio).
- Frontend en navegador: actualiza `apps/ui-lab/scripts/qa-canonical-web.mjs` en el bloque de sesión real: tu espacio deja de esperar `.snc` «Todavía no conectado» y pasa a esperar su raíz real con datos mockeados; navegar no debe escribir (`method === "GET"`), y nunca deben aparecer textos de la demo (por ejemplo «Taller Bruma»).
- Comandos (Node 22, desde la raíz):
  ```
  pnpm install --frozen-lockfile
  pnpm exec tsc --noEmit
  pnpm --filter @agente/web exec tsc --noEmit
  pnpm test
  node --import tsx --import ./tests/setup.ts --test --test-force-exit --test-timeout=90000 tests/cognition-v2-*.test.ts
  VITE_CANONICAL_SYNTHETIC=true VITE_PUBLIC_DEMO=false pnpm --filter @agente/web build
  pnpm --filter @agente/web exec vite preview --host 127.0.0.1 --port 4173 --strictPort &
  node apps/ui-lab/scripts/qa-canonical-web.mjs http://127.0.0.1:4173
  ```
- Fallos conocidos que NO son tuyos: 8 tests VIVA/FRACTAL (`viva-c10-reconciliation`, `viva-fractal-catalog`, `viva-representation-inventory`) fallan con clones parciales de git (necesitan historial completo). `tests/code-run/governed-code-run.test.ts` puede pasar de 30 s en CI. `pnpm test:cognition-v2` usa `--test-isolation=none`, que Node 22.23 no admite: usa el comando de arriba. Cualquier otro fallo es tuyo hasta demostrar lo contrario.

## 5. Commits y entrega
- Un commit por cambio lógico, mensaje en inglés en imperativo con el porqué. Sin identificadores de modelo en commits ni código.
- `git push -u origin conexion/<espacio>`. No abras PR ni fusiones salvo que el fundador lo pida.
- Informe final en `docs/campaigns/conexion-interfaces/<NN>-<espacio>.md` (en tu rama):
  1. Inventario dato/acción → fuente antes → fuente ahora.
  2. Endpoints usados y nuevos (con su autorización).
  3. Qué queda sin conectar y por qué (integración, escritura inexistente, decisión de producto).
  4. Tests añadidos y su resultado antes/después; resultados de typecheck, suite, cognition, build y QA del navegador con números.
  5. Riesgos y lo que no se ha probado (PostgreSQL real, navegador con backend real).

## 6. Para y pregunta si
- Necesitas una escritura o un efecto externo que ningún servicio ofrece.
- Una regla de la sección 2 choca con lo que pide el espacio.
- Tendrías que cambiar contratos de `packages/domain`, el kernel, la autorización o el runtime.
- Los tests del core empiezan a fallar por tu cambio y no ves cómo evitarlo sin tocar el core.

## 7. Orden de espacios y pistas
1. **Equipo** (`team`, `workspaces/team-v1`): `/api/company` (miembros, agentes), `/api/agent-personas`, `/api/company/members` (alta). Departamento/rol/estado: solo si existen; no inventar disponibilidad ni métricas de agentes.
2. **Apps** (`apps`, `workspaces/apps-launcher`): `/api/workspaces` (instalados y activos en la empresa).
3. **Tareas** (`tasks`, `workspaces/tasks-automations-v1`), sin el lienzo de automatizaciones: `/api/agent` (tareas), `/api/agent/tasks/:id/*` (control, input, reasignar, escalar), `/api/actions/pending` y `/api/actions/:id/decide`. El lienzo de automatizaciones queda «Todavía no conectado» (es la Pattern Factory).
4. **Documentos** (`documents`): `/api/files`, `/api/drive/*`, `/api/rag/*`. Carpetas, favoritos, compartidos y papelera: «Todavía no conectado» si no hay modelo.
5. **Cartera** (`projects`): `/api/business/entities`, `/api/business/relations`, `/api/projects`, `/api/leads`.
6. **Analítica** (`centro-mando`): solo métricas operativas propias (`/api/analytics/overview`, tareas, aprobaciones, agentes). Finanzas/comercial/marketing: «Requiere integración».
7. **WhatsApp**: conectar en la interfaz el circuito real de borradores y envío (`/api/whatsapp/inbox/:id/draft`, `/drafts`, `/drafts/:id/send`); el envío solo si el servidor lo tiene habilitado. Llamadas/SMS y Slack siguen «En construcción».
8. Después: Conocimiento (editor), Observabilidad, Mi Empresa, Estudio. Antes de empezarlos, informe de diseño y aprobación del fundador.


---

# ANEXO A — Proyecto paralelo: realidad empresarial, dogfooding y scaffolding interactivo del tenant

**Fecha:** 2026-12-08 (Canarias).  
**Destinatarios:** fundador y agentes responsables de la campaña de conexión de interfaces y de la campaña de realidad empresarial.  
**Naturaleza:** documento de coordinación, diseño y plan de trabajo. No es autorización de instalación, cambio de arquitectura, escritura de datos operativos ni orden de ampliar el alcance de las ramas `conexion/<espacio>`. Las secciones 0–7 precedentes siguen vigentes íntegramente.  
**Prioridad:** la vida empresarial real del fundador es el fin; el scaffolding es un instrumento provisional que permite empezar a trabajar con el producto antes de completar su workflow empresarial.

## A.1. Resumen ejecutivo y motivación

El fundador va a empezar a trabajar como freelance aumentado por IA sin esperar a que AgntiaPro alcance su estado productivo final. Marketeará, venderá, asesorará, investigará, desarrollará e implementará servicios reales, usando su propia experiencia, las capacidades disponibles del producto y sus agentes de programación e investigación externos. El trabajo económico y el desarrollo de software se retroalimentarán. No se pretende construir primero una empresa hipotética completa y después intentar vivir en ella.

La analogía del fundador es la constitución orgánica de una empresa convencional: se monta el negocio mientras se organiza el papeleo; se forma a los empleados al delegar; se registra lo que debe registrarse; se resuelven situaciones varias veces y en sus variantes; se desarrollan herramientas al necesitarlas. La experiencia termina distribuida en una red inteligente empresarial. En este proyecto la red combina personas, agentes humanizados, documentación, ontologías, software convencional, procedimientos, algoritmos, workflows, workers y controles de gobierno.

El producto debe permitir trabajar antes de disponer de todos los workflows certificados. Para ese intervalo, el repositorio tenant proporcionará información empresarial, actividades, referencias, recursos y métodos de trabajo estructurados. Esta provisión es software normal: un paquete instalable/adaptador de datos, con semántica comparable a una API de lectura, no una nueva aplicación, un runtime, un tablero ni una interfaz generativa. No se presume que exista ya una API HTTP de este paquete ni se prescribe abrir un servidor independiente.

La campaña de conexión de interfaces y la campaña tenant son complementarias: una conecta las superficies canónicas a los servicios del padre; la otra prepara la realidad singular que esos servicios podrán consumir. Ninguna debe sustituir a la otra.

## A.2. Jerarquía de objetivos (mantener completa en todos los handoffs)

1. Actividad profesional y económica real: vender, producir, aprender, cobrar, servir bien y conservar capacidad de trabajo.
2. Constitución y gestión de las tres empresas/actividades del fundador, incluyendo identidad, productos, estrategia, organización, administración, economía, recursos y obligaciones.
3. Aprovechar la capacidad agéntica externa disponible (Freebuff, Copilot, Cline, Codex, Claude Code, OpenHands y Agntia Code), sin presuponer conectividad automática ni permisos.
4. Patrimonio de los departamentos y formación funcional de sus agentes como interlocutores humanizados.
5. Desarrollo convencional de capacidades en repositorios especialistas, propagación y uso gobernado desde el padre.
6. Maduración de ontologías, memoria, cognición, kernel y runtime, con certificación por alcance y no por apariencia.
7. Multitenancy productivo mediante reutilización de capacidades y separación de datos, identidades, permisos y policies.
8. Experimentación empresarial con servicios, SaaS, Business as a Service y productos educativos con avatares.
9. Autorreflexión aumentada, reconstrucción post-simulada, especificación, implementación, pruebas y delegación progresiva.
10. Roadmap transversal de cobertura y scaffolding consumible que permita vivir la realidad diseñada desde el primer día.

Ningún objetivo queda subordinado a construir un tablero, generar una interfaz, contar sprints o producir documentos. Tampoco se reduce todo el proyecto a la última idea de autorreflexión. Las diez líneas coexisten.

## A.3. Repositorios, ramas y propiedad de cambios

| Repositorio y rama | Función y responsabilidad |
|---|---|
| `uniscrolliabrain-cloud/agente`, `main` | Padre, fuente canónica del código y contratos que gobiernan la operación. No se modifica desde la campaña tenant. |
| `agente`, `docs/conexion-interfaces` | Estudio, prompt original y este anexo de coordinación. Rama documental; no es una rama de ejecución ni de integración automática. |
| `agente`, `conexion/<espacio>` | Ramas individuales de los agentes de brancheado; un espacio por agente, según secciones 0–7. No son propiedad de la campaña tenant. |
| `uniscrolliabrain-cloud/agntiapro-tenant`, `main` | Patrimonio empresarial existente y biblioteca `AUTONOMO/`; conservar originales y procedencia. |
| `agntiapro-tenant`, `feat/enterprise-reality-middleware` | Rama de desarrollo de la campaña propia, con compilador, catálogo, perfiles semánticos, recuperación documental y pruebas. |
| Repositorios especialistas | Software funcional reutilizable; cada capacidad tiene propietario, contrato y pruebas. No se copia su lógica al tenant. |
| Futuro repositorio de observación | Propuesta posterior, aún sin nombre/contrato definitivo en esta campaña; no construir aquí. |

Referencias verificables:
- [Rama del middleware](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/tree/feat/enterprise-reality-middleware/middleware).
- [V0.1: compilación inicial](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/commit/625a8651f1a28f829a95d83c0b7e8eda6d111633).
- [V0.2: conocimiento contextual y planificación abierta](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/commit/528f4d793970bc04c14f6379d0fea69d4c25e872).
- HEAD tenant comprobado al redactar: `528f4d793970bc04c14f6379d0fea69d4c25e872`.
- [Biblioteca AUTONOMO](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/tree/main/AUTONOMO).
- [Contrato de instalación](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/tree/main/instalacion).
- [Empresas declaradas en el padre](https://github.com/uniscrolliabrain-cloud/agente/tree/main/clientes).

La instalación final, los cambios que requieran el padre y cualquier merge serán decisiones separadas del fundador. No abrir PR, fusionar ni desplegar por este anexo. No tocar las ramas activas de otros agentes. La campaña propia trabaja en la rama del tenant; la publicación de este anexo en el padre es exclusivamente documental.

## A.4. Las tres empresas como laboratorios productivos

**Agntia Pro (`agntia`)**: servicios profesionales de diagnóstico, asesoría e implementación tecnológica a empresas que ya tienen demanda. Recuperación de oportunidades perdidas, formularios, presupuestos, citas, reservas, fichas Google, web, automatización, desarrollo y seguridad según competencia y autorización. Inicialmente vender intervenciones reales, no prometer licencias o autonomía de una plataforma aún no certificada. La oferta puede evolucionar; la realidad comercial no se deduce de un plan.

**Agntia IA Dev (`agntia-iadev`)**: formación tecnológica, coding, arquitectura cognitiva y aumentada. Productos educativos reutilizables con avatar, vídeo breve, práctica interactiva y entrevista/evaluación. Aprovecha el conocimiento técnico generado en la actividad de Agntia Pro. El precio, currículo vigente y publicación de unidades deben validarse; no inventar alumnos, suscripciones ni ingresos.

**Agntia SeVende (`agntia-sevende`)**: formación comercial, ventas, marketing, auditorías y consultoría. Productos relativamente pasivos, con mantenimiento y soporte, ejercicios y avatares; posible práctica real supervisada y remunerada cuando proceda y esté acordada. Aprovecha experiencias comerciales anonimizadas. El precio de membresía y modelo operativo son decisiones de producto, no hechos de facturación.

Los tres tenants permiten aprender a producir y comercializar SaaS y BaaS mediante experiencia real. Una capacidad común puede instalarse en varias empresas, pero no se trasladan automáticamente datos de clientes, memorias privadas, permisos, credenciales ni estado de ejecución. Tenant lógico no equivale necesariamente a sociedad jurídica distinta. Los contenidos pedagógicos derivados de experiencias requieren revisión, derechos y anonimización.

## A.5. Departamentos: agentes como cuadernos inteligentes humanizados

El agente no es solo un chatbot. Representa el acceso conversacional a un patrimonio departamental persistente y a capacidades funcionales gobernadas. El fundador debe poder hablar con su cuaderno tecnológico, administrativo o comercial y recuperar lo que necesita, sin tener que reconstruir mentalmente la ubicación de cada dato.

| Interlocutor | Patrimonio y trabajo |
|---|---|
| Juan | Gestoría, archivo de originales, facturas, presupuestos, pedidos, clientes, obligaciones, agenda, diario, fiscalidad, Seguridad Social y necesidades de miniaplicaciones administrativas (incluido VeriFactu cuando aplique). |
| Marcos | Marketing, prospección, investigación, diagnóstico, venta, campañas, propuestas, producción de servicios, seguimiento y aprendizaje comercial. |
| Pedro | Tecnología, ciberseguridad defensiva, preparación criptográfica postcuántica, infraestructura, repositorios, desarrollo singular de agente, Agntia Code, pruebas y gestión de encargos tecnológicos. |
| Antonio | Finanzas, costes, margen, cobros, conciliación y previsiones; delimitar con Juan la frontera administrativa/financiera mediante decisiones y contratos efectivos. |
| Ana | Personas, organización, competencias y formación; identidad y habilitación efectiva sujetas a la configuración vigente de cada tenant. |
| LAIA | Dirección, visión compartida, coordinación, contexto y comunicación transversal; propone, no se convierte en autoridad ejecutora. |

Este cuadro refleja el diseño del fundador, no afirma que todas las personas o capacidades estén ya activas. Verificar `agency.json`, `team.json`, `personas/`, `sops.ts` y contratos del padre por tenant. Una persona narrativa no es un principal autenticado. La pertenencia y permisos los resuelve el host.

Cada departamento debe disponer de referencias a identidad, ontología, documentación, procedimientos, diario, agenda, expedientes, herramientas, miniaplicaciones, memoria, tests, métricas y excepciones. Compartir infraestructura y referenciar originales; no crear silos ni duplicar bases operativas. Un encargo comercial puede originar un proyecto técnico, un expediente administrativo, una obligación de cobro y una decisión de dirección, todos relacionados por identificadores nativos.

## A.6. Tres sesiones y método evolutivo

- **Planificación:** el fundador diseña y modifica la realidad, selecciona objetivos, revisa prioridades y define proyectos. El scaffolding sirve el mapa y las referencias.
- **Trabajo:** el fundador ejecuta actividad profesional real utilizando las UX convencionales de AgntiaPro, herramientas disponibles y agentes externos. No necesita diseñar software mientras vende o entrega. Puede registrar resultados mediante servicios autorizados existentes.
- **Coding:** el fundador desarrolla capacidades, distribuye mandatos a agentes de programación, revisa cambios y certifica comportamiento. No se confunde una actividad manual con una tarea ejecutable del runtime.

Durante la actividad real se producirán observaciones, decisiones, resultados y fricciones. Más adelante, el sistema observador del padre y una extensión especializada podrán analizar evidencias autorizadas, proponer patrones y mejoras, y preparar material para planificación y coding. Esta parte futura no es un requisito para instalar el scaffolding inicial. No capturar indiscriminadamente pantallas, secretos o comunicaciones privadas; actividades externas sin integración podrán aportarse mediante referencias y handoffs.

El ciclo de ingeniería retrospectiva es: experiencia real DIY → autorreflexión aumentada → reconstrucción de cómo habría actuado AgntiaPro → caso de estudio post-simulado claramente etiquetado → identificación de brechas → diseño/implementación → replay, variantes y tests → certificación por alcance → delegación progresiva. Nunca registrar una simulación como ejecución o resultado real. La observación propone; no concede permisos ni modifica policies automáticamente.

## A.7. Desarrollo modular y reglas de propagación

Una capacidad nueva nace de una necesidad o hipótesis útil. Se desarrolla como software convencional en su repositorio propietario, se valida aisladamente, se documenta mediante contratos tipados y se prepara su propagación. El padre registra la capacidad y sus restricciones, Slow debe comprender qué hace y cuándo proponerla, el Kernel valida la policy de la empresa y las invariantes, el Runtime ejecuta dentro del alcance autorizado y Fast comunica el resultado verificado.

La activación conversacional por el agente adecuado y LAIA es una prueba adicional de integración, no una autorización independiente. Los gates diferencian declarado, instalado, conectado, verificado y habilitado. Un README, un handoff o un test aislado no acreditan el recorrido completo. Si una capacidad falla, se preserva el procedimiento manual disponible, con advertencia de su alcance.

La campaña tenant no implementa por anticipado toda esa infraestructura. Referencia capacidades disponibles y candidatas con evidencia y procedencia. No presupone que los repositorios sugeridos existan o estén instalados hasta verificar su inventario efectivo.

## A.8. Roadmap empresarial: transversal, granular y abierto

El fundador no trabaja por departamentos cerrados ni por fases lineales. Recorre toda la empresa repetidamente desde distintos aspectos, aumenta la resolución, conecta ideas y distribuye trabajos paralelos. Los sprints son unidades de atención o coordenadas potenciales de trabajo, no bloques obligatorios de 50 minutos ni una agenda que el software impone.

La primera cartografía V3 propuesta tiene 30 macrorecorridos y 180 actividades. Es una base revisable, no un número contractual ni una lista de trabajos ya aceptados. Sus títulos actuales son demasiado resumidos. La prioridad intelectual es enriquecer cada actividad de forma específica, aprovechando la granularidad previa y actualizando lo obsoleto.

| Macrorecorridos | Cobertura (no orden obligatorio) |
|---|---|
| M01–M05 | Cartografía, constitución, identidad, oferta, potencia agéntica. |
| M06–M10 | Presencia, investigación, auditorías, contenidos, ventas. |
| M11–M15 | Cuadernos departamentales, archivo, economía/gestoría, producción, tecnología. |
| M16–M20 | Repositorios hijos, propagación, ontologías, formación de agentes, SOPs/runtime. |
| M21–M25 | IA Dev, SeVende, fábrica educativa, multitenancy, SaaS/BaaS. |
| M26–M30 | Reflexión, post-simulación, testing, simplificación, nueva vuelta. |

Cada actividad deberá servir qué hacer, por qué, cómo, con qué herramientas/agentes, qué consultar, qué producir, cómo verificarlo y con qué otros elementos se relaciona. Debe incluir microtareas realmente útiles, decisiones abiertas, restricciones y fuentes, evitando checklists genéricos idénticos. Puede repetirse, combinarse con otras y generar diferentes instancias operativas. Duración estimada, fecha y prioridad pueden quedar sin definir; el estado real y el tiempo empleado pertenecen al host.

Ejemplo de cobertura transversal: una auditoría comercial real permite trabajar simultáneamente investigación, oferta, cliente, coste, tecnología, privacidad, documentación, formación y futura post-simulación. El mapa no obliga a terminar una disciplina antes de tocar otra.

## A.9. Patrimonio documental previo y criterio de reconciliación

En `agntiapro-tenant/AUTONOMO/` se ha identificado una biblioteca extensa: planificación histórica de 102 sprints (18 de fase 0 + 84 de primeras dos semanas), escenarios aumentados, 130 identificadores procedimentales candidatos, 26 categorías, 21 handoffs, manuales Vender/Implementar/Operar, fábricas de auditorías, contenidos y microservicios, activos comerciales, bitácora y mapa de producción. Estas cifras proceden de la revisión documental previa, no de una certificación de capacidades o ejecución. No se ha leído exhaustivamente cada archivo.

La documentación antigua conserva valor por su granularidad, pero su enfoque, tiempos, prioridades y algunos supuestos técnicos requieren revisión. No trasladar sin crítica horarios, estados históricos, costes, integraciones o promesas. Conservar originales y registrar procedencia; separar referencia histórica de recomendación vigente, hechos de hipótesis y borradores de decisiones aprobadas.

Fuentes de arranque:
- `AUTONOMO/00-VENDER.md`, `00-IMPLEMENTAR.md`, `00-OPERAR.md`.
- `AUTONOMO/00-PRIMERAS-DOS-SEMANAS.md`, `FASE-0/`, `PRIMERAS-DOS-SEMANAS/`.
- `AUTONOMO/AGNTIAPRO-AUMENTADO/`, `BIBLIOTECA-PROCEDIMENTAL/`.
- `AUTONOMO/MAPA-PRODUCCION.md`, `BITACORA/`, `ACTIVOS-COMERCIALES/`.
- `AUTONOMO/FABRICA-DE-AUDITORIAS/`, `FABRICA-DE-MICROSERVICIOS/`, `FABRICA-DE-CONTENIDOS/`.
- `instalacion/02-CONTRATO-Y-ESTRUCTURA.md`, `05-CONSTRUIR-Y-PROPAGAR.md`, `06-LEXICO-AGENTE.md`.

Los cinco microservicios históricamente priorizados (formularios, recuperación de presupuestos, ausencias, reservas WhatsApp y ficha Google) son referencias comerciales, no límite de la oferta futura ni SOPs certificados. Recuperar procedimientos según necesidad real, no convertir una campaña estacional en obligación permanente. Verificar requisitos fiscales, legales, comerciales y técnicos al actuar; no utilizar documentación antigua como autoridad vigente.

## A.10. Qué es y qué no es el scaffolding

Es un paquete versionado de realidad empresarial diseñada, con compilación determinista y consultas acotadas. Debe poder integrarse en el padre como biblioteca/adaptador instalable; el padre lo sirve a la aplicación a través de sus mecanismos convencionales. No exige que un LLM intervenga para leer una actividad. No prescribe un microservicio HTTP, una DB propia o una segunda API operativa. Una API semántica de consulta puede empezar como funciones puras e importación de datos.

**Frontera:** tenant define y prepara; padre autentica, autoriza, valida, persiste, gobierna y presenta. El navegador no lee GitHub directamente para decidir qué empresa está activa. El tenant no genera identidad confiable, permisos ni estados de ejecución. No se almacenan secretos, datos personales de clientes o facturas reales en la biblioteca Git.

**Transitoriedad:** conforme una actividad manual dispone de una capacidad nativa certificada, se añade la referencia correspondiente y se reduce la necesidad del scaffolding operativo. El conocimiento profesional permanece como biblioteca, formación, explicación, alternativa manual y fuente de tests. No mantener dos fuentes de verdad sobre estado operativo.

## A.11. Estado del código ya publicado y deuda conocida

En la rama `feat/enterprise-reality-middleware`, el directorio `middleware/` contiene:
- `manifest.json`: identidad del bundle, versión 0.2.0, autoridad host-only, observación deshabilitada.
- `roadmap.json`: 30 grupos/180 actividades repetibles, estimación y fecha abiertas.
- `knowledge.json`: 30 perfiles semánticos, tres empresas, seis interlocutores y referencias a 41 rutas documentales verificadas en la revisión anterior.
- `compiler.mjs`: compilación de proyectos y candidatos de trabajo en dry-run, selección por contexto.
- `context.mjs`: recuperación offline de referencias y extractos acotados, hashes de fuente; no sustituye al RAG del padre.
- `cli.mjs`: herramienta técnica local para consulta.
- `compiler.test.mjs`: suite publicada; `.github/workflows/reality-middleware.yml` para ejecución CI.
- `README.md`: frontera y handoff al padre.

Comandos locales (Node 20+ en tenant):
```bash
node middleware/cli.mjs
node middleware/cli.mjs agntia-reality:S037
node middleware/cli.mjs context agntia marcos auditoria
node --test middleware/compiler.test.mjs
```

Durante la autoría de V0.2 se comprobaron ocho condiciones de lógica en memoria y la existencia de las referencias. No se acreditó aquí la ejecución de GitHub Actions, la suite Node completa, compatibilidad del bundle con el compilador real, persistencia, instalación, ni un recorrido de interfaz conectado. Los perfiles agrupan actividades; no constituyen 180 procedimientos individualmente desarrollados. Las etiquetas de persona y tenant no autorizan acceso. Los destinos de repositorio son candidatos sujetos a inventario. Estado: código de preparación existente; integración productiva NO certificada.

Revisar el catálogo y su esquema para crecimiento sin rigidez artificial, fortalecer validaciones, límites de extracción, referencias, controles de duplicados y determinismo. Eliminar términos de presentación independientes si quedasen restos: no producir interfaces ni semántica ejecutable falsa. No afirmar que `projects` y `tasks` del dry-run son objetos nativos persistidos. Son candidatos de importación.

## A.12. Contrato de convergencia con el brancheado

La campaña de interfaces conserva `apps/web` como frontend canónico. UI Lab es legacy y referencia visual, salvo el harness QA que la campaña usa para probar la web canónica. No confundir la futura capacidad de renderización conversacional con este trabajo de software convencional. En una sesión real, cada espacio consulta sus rutas autorizadas por `apiFetch`; el servidor obtiene tenantId de la sesión y membership vigente. La demo conserva su comportamiento mediante router/fixtures separados.

| Espacio | Información del scaffolding que podría interesar | Contrato/servicio a contrastar |
|---|---|---|
| Equipo | Diseño organizativo, competencias, referencias de departamentos | `/api/company`, `/api/agent-personas`; roles/miembros reales solo del host. |
| Apps | Inventario de capacidades requeridas y referencias de herramientas | `/api/workspaces`; distinguir requerido de instalado/habilitado. |
| Tareas | Actividades seleccionadas y contexto de trabajo | `/api/agent`, servicios de tareas/asignaciones; no crear tareas ejecutables indiscriminadamente. |
| Documentos | Manuales, referencias y fuentes versionadas | `/api/files`, `/api/drive/*`, `/api/rag/*`; permisos y almacenamiento los controla el padre. |
| Cartera | Proyectos, catálogo, relaciones de actividades y oportunidades reales registradas | `/api/projects`, `/api/business/entities`, `/api/business/relations`, `/api/leads`. |
| Analítica | Metodologías y definiciones de indicadores | `/api/analytics/overview`; valores solo de hechos observados, jamás del plan. |
| Comunicaciones | Guías y borradores candidatos | Servicios nativos de propuestas y acciones; ningún envío automático. |
| Mi Empresa, Estudio, Conocimiento | Diseño empresarial y patrimonio documental | Diseño/contratos a validar posteriormente; no adelantar su brancheado. |

Esta tabla expresa correspondencias semánticas, no confirma que haya endpoints de importación o escrituras autorizadas para cada contenido. Los agentes de interfaces no deben consumir el JSON del tenant directamente ni introducir fixtures del scaffolding en la sesión real.

Hallazgos técnicos de la inspección previa:
- `packages/domain/src/agent.ts` define `AgentTask` con kinds ejecutables, status, plan, leases, intentos, tenantId y otros campos del runtime. No tiene un kind manual genérico observado. No falsificar `AgentTask`, ni mapear un sprint humano a kind agent/plan/sop sin una delegación real autorizada.
- `packages/domain/src/assignment.ts` define una proyección unificada de task, goal, monitor, approval y sop. No es una entidad persistible independiente. No crear un segundo Assignment store.
- `apps/server/src/projects-routes.ts` genera UUID al crear proyectos. No asumir upsert idempotente por título o repetir POST de importación. Investigar un mecanismo nativo de reconciliación.
- `apps/server/src/form-routes.ts` usa FormBuilder y grafo; no emplearlo como vía de importación privilegiada. Contrastar autorización efectiva.
- `apps/web/src/components/TasksView.tsx`, `TaskDetailModal.tsx` y `api/tasks.ts` consumen tareas del backend. Los modelos locales demo no son contratos de persistencia.
- `RuntimeViewSpec`, `ViewEnvelope`, `ViewRenderer` y `ContextualPanel` existen, pero no son el eje de esta campaña. Renderización conversacional queda fuera de alcance.

Los hallazgos proceden de lecturas de main en momentos anteriores; volver a fijar SHA y revisar cambios antes de programar. No son un dictamen de seguridad de las rutas.

## A.13. Protocolo de instalación y consumo (propuesto; no implementado aún)

1. Fijar revisión del bundle y del host; obtener inventario de fuentes, hashes y versión.
2. Validar formato, claves estables, referencias, duplicados, límites y compatibilidad real con contratos del padre. Rechazar artefactos inválidos sin efectos.
3. Preparar dry-run legible: qué conocimiento se registra, qué candidatos se ofrecen y qué operaciones requieren servicio nativo. Nunca tratar dry-run como ejecución.
4. Resolver identidad y tenant mediante contexto autenticado del padre; aplicar policy, membership, PDP y almacenamiento scoped. No confiar en tenantHint de un JSON.
5. Importar únicamente mediante mecanismos existentes y aprobados. Si falta un puerto de escritura, documentar bloqueo y elevar al fundador; no añadir ruta de escritura unilateral ni hacer put directo.
6. Registrar procedencia y reconciliar revisiones sin sobrescribir progreso operativo, observaciones humanas o resultados. Si existe materialización, la correspondencia clave externa → ID nativo debe ser durable y tenant-scoped mediante mecanismo aprobado.
7. Publicar/seleccionar solo contenido pertinente. Un catálogo puede leerse sin materializar tareas. Repetir una actividad no duplica el catálogo, y cada instancia real tiene su identidad operativa si el host ofrece ese modelo.
8. Verificar lectura en espacios conectados, aislamiento y separación demo/real. Una ausencia de información aparece como vacío honesto, no como ejemplo.
9. Mantener rollback de la versión de biblioteca sin borrar expedientes o trabajo real; validar idempotencia, concurrencia y auditoría.
10. Habilitar únicamente el alcance certificado y documentar el resto como pendiente.

Una instalación puede ser útil aunque inicialmente solo permita consultar conocimiento y referencias. No retrasarla artificialmente por falta de automatización total; tampoco saltarse gates. La autorización del fundador para redactar este documento no autoriza la instalación.

## A.14. Plan de desarrollo propuesto para la campaña tenant

Son recorridos de ingeniería revisables, no cronograma rígido del fundador. Se pueden intercalar y repetir en función del valor inmediato y de los cambios en el padre.

| Recorrido de ingeniería | Entregable y criterio |
|---|---|
| T01 — Reconciliación | Inventario completo y mapa de correspondencias entre AUTONOMO, conversación, tres empresas y 180 actividades. Detectar obsolescencia y preservación de originales. |
| T02 — Granularización | Actividades específicas con microtareas, métodos, herramientas, referencias, entregables, límites y criterios de aceptación; cobertura transversal de todas las funciones. |
| T03 — Patrimonio departamental | Bibliotecas de Juan, Marcos, Pedro, Antonio, LAIA y otros según configuración, con referencias a expedientes, competencias y conocimiento; sin datos privados en Git. |
| T04 — Empresas y producto | Contexto singular de Agntia Pro, IA Dev, SeVende; ofertas, producción educativa, SaaS/BaaS y componentes comunes; sin inventar estados reales. |
| T05 — Compilación y consulta | Contratos declarativos extensibles, validación determinista, selección, recuperación y procedencia; límites y errores explícitos. |
| T06 — Convergencia con padre | Inspeccionar contratos y servicios nativos en SHA fijado; matriz de operaciones disponibles/bloqueadas, propuesta de instalación, mapping y gates. No construir otra UX. |
| T07 — Integración autorizada | Solo si existe puerto válido y el fundador autoriza: instalación y pruebas en entorno de ensayo con dos tenants, actualización, reconciliación y rollback. |
| T08 — Dogfooding y evolución | Verificar que el fundador recibe trabajo útil en sus espacios reales; incorporar feedback, casos retrospectivos y relaciones a capacidades certificadas. No implementar Observer futuro en esta rama. |

Cada recorrido de ingeniería deja informe con SHA, fuentes, cambios, pruebas realmente ejecutadas, riesgos, resultados y siguiente decisión. Priorizar verticales de valor que sirvan la actividad profesional del primer día sin perder cobertura de las demás dimensiones. La cantidad de sprints enriquecidos no sustituye la utilidad de su contenido.

## A.15. Gates y pruebas de aceptación

**Datos y biblioteca:** referencias resolubles; claves estables; sin secretos/datos privados; diferenciación hecho/hipótesis/plan; no tiempos obligatorios; selección determinista; límites de tamaño y consulta; integridad de fuentes; aislamiento conceptual entre contenidos compartidos y singulares.

**Contratos y host:** validación con schemas nativos en revisión fijada; tenantId resuelto por contexto; no confiar en hints; dos empresas con IDs coincidentes, membership ausente y empresa suspendida; denegación sin efectos; importación repetida no duplica; conflictos preservan trabajo real; rollback de bundle sin destrucción de registros.

**Interfaz y servicios:** las pruebas de la campaña original se mantienen. Una navegación de lectura no escribe, demo intacta y sesión real sin fixture; estados loading/ready/empty/error/forbidden/unavailable. No mostrar propuestas o tareas reales inexistentes. Confirmar que datos del bundle se leen a través del servicio autorizado, no mediante GitHub directo desde React.

**Runtime:** no encolar trabajo por instalar/leer biblioteca. Una delegación real pasa por los servicios, policy y aprobaciones existentes. Efectos externos solo con recibo y circuito gobernado. La sustitución de una actividad por una capacidad nativa requiere pruebas de alcance, variantes y recuperación.

**Profesional:** una actividad concreta debe permitir al fundador trabajar mejor, con referencias útiles, instrucciones específicas, recursos disponibles y criterio verificable de resultado. Evitar burocracia de registro que interrumpa el trabajo. Separar tiempo planificado de tiempo real y permitir revisitas.

Los gates son propuesta de certificación futura. No declarar PASS sin ejecutar pruebas. Las pruebas en memoria del compilador no acreditan el host, PostgreSQL, el navegador o integraciones externas.

## A.16. Qué deben hacer los dos agentes de brancheado con este anexo

Continuar exactamente el espacio asignado según el prompt original. Este anexo proporciona contexto de qué clase de empresa terminará consumiendo el software, y permite identificar contratos adecuados sin acoplarse al contenido particular del fundador.

En su informe, si resulta pertinente, indicar: (a) qué fuente nativa puede consumir información empresarial preparada; (b) qué modelo representa trabajo humano frente a trabajo del runtime; (c) qué escritura, importación o asociación falta realmente; (d) qué campos todavía no tienen fuente. No extender la implementación de la rama para resolver toda la campaña tenant. No es necesario añadir nuevos endpoints por este anexo. Un bloqueo debe quedar identificado, no disimulado con datos demo o una nueva infraestructura.

La campaña tenant leerá los informes y contrastará las ramas convergidas cuando el fundador lo indique. Si los contratos evolucionan, adaptar la biblioteca al padre; no forzar al padre a consumir el formato provisional 0.2.0.

## A.17. Fuera de alcance explícito

- Nuevas UX, tableros independientes, diseño React, clon Trello o renderización conversacional.
- Migración o rescate de UI Lab como frontend productivo.
- Rehacer el brancheado que ya realizan otros agentes.
- Segundo kernel, runtime, bus, grafo, store, RAG, cognición, cola, permisos o persistencia operativa.
- Autorización implícita mediante persona, prompt, manifest o documento importado.
- Automatizar los 180 sprints sin decisión humana; obligar a trabajar en orden o en 50 minutos.
- Generar observación evolutiva ahora, capturar indiscriminadamente actividad o modificar policies automáticamente.
- Inventar escrituras, datos económicos, clientes, alumnos, disponibilidad de agentes, capacidades instaladas o resultados.
- Modificar secretos, despliegues, workflows de deploy, main o ramas ajenas.

## A.18. Criterio final y decisiones pendientes

El resultado perseguido es que el fundador abra sus interfaces normales y encuentre una realidad empresarial útil para trabajar: proyectos y objetivos pertinentes, conocimiento profesional, documentación, actividades seleccionables, recursos y relaciones; que pueda ejecutar su actividad con los agentes actuales; y que el software nativo vaya sustituyendo progresivamente el scaffolding conforme se certifiquen capacidades reales.

Decisiones pendientes: profundidad final de cada actividad, prioridades efectivas de la jornada, modelo nativo de trabajo humano si falta, contrato de instalación/importación definitivo, límites de compartición por tenant, frontera Juan/Antonio, habilitación efectiva de roles y capacidades, y posterior diseño de observación. No se decide aquí un calendario, un despliegue o un esquema nuevo del core.

**Principio rector:** la actividad empresarial real es el motor; el patrimonio empresarial es la esencia; el scaffolding es el vehículo provisional; AgntiaPro es la infraestructura gobernada; las interfaces son la superficie convencional desde la que el fundador vive su empresa.

