# MT06 · Agntia Code: frontera y handoff empresarial

> 2026-12-10 · Fase 3, diseño no ejecutable.
> Base main: a3def598a81fa249099e3dd7b7308de00fd20ca3.
> HEAD BA previo: 545b6227380a16ba408163775db677e59bc66e7e.
> Consume MT03–MT05 y guías supervisor §9. No cambia Code ni contratos.
> Variante inicial recomendada: handoff explícito de borrador, sin autoenvío.

## 1. Resumen para supervisor

Code tiene un circuito de coding directo y otro de delegación gobernada.
No son el circuito de operaciones empresariales. El primero sigue reservado
al founder. El segundo ya funciona como diseño de capacidad code_run/code_await.
No se propone ampliar el proxy, registrar herramientas BA en el motor,
ni conectar las credenciales de los clientes al Computer.

La forma mínima de solicitar los mismos BA desde Code es un traspaso
explícito, revisable, a la conversación empresarial existente.
El host autenticado presenta un borrador, el usuario decide enviarlo,
Slow interpreta y propone; Kernel autoriza y Runtime ejecuta.
No se añade un mecanismo de autoridad ni un cuarto chat.
A10/A19 y propietario de Code deben decidir el punto exacto de integración.
Sin sus gates, sólo queda documentado como diseño.
Los cuatro BA siguen como candidatos, no casos seleccionados formalmente.

## 2. Evidencia del código fijado

| Ruta relativa al padre | Evidencia |
| --- | --- |
| apps/server/src/app.ts:902–905 | HttpCodeBridge si CODE_RUN_ENABLED=1 y token presente. |
| app.ts:907–944 | Proxy /api/code/*, founder canónico, allowlist y flags. |
| app.ts:945–989 | Adjuntos verificados, transferencia, proxy privado y no-store. |
| apps/server/src/code/bridge.ts | Sesión cognitiva tenant code, owner founder, no empresa BA. |
| code/bridge.ts:100–165 | Auth bridge, staging privado, gateway y controles. |
| code/bridge.ts:187–196 | requestId/digest y replay del turno. |
| code/bridge.ts:250–312 | Loop/sprint, proceso, watchdog, salida terminal. |
| code/chat-history.ts | Recibo de turno, digest, conflicto y recuperación. |
| code/tool-gateway.ts | Operaciones cerradas, modos deny/ask/auto, diario local. |
| apps/web/src/workspaces/code-v1/hooks/useCodeLive.ts | Borrador, pending, reconciliación y poll. |
| engine/execution/code-run.ts | Schema, port, requestId derivado del claim, codeSessionId. |
| engine/sop-executor.ts:424–468 | Lanzamiento gobernado y espera reprogramada. |
| engine/cognition/v2/code-work.ts | Lectura de tarea/eventos por tenant y actor. |
| tests/arquitectura/reglas.test.ts:130–140 | Regla 7: watchdog, timing, recibo e inactividad. |

Las rutas app.ts/code/engine abreviadas son bajo apps/server/src.
Se buscaron code/gateway.ts y code-v1/api.ts: no resuelven (404).
El gateway real fue localizado como code/tool-gateway.ts.
No se inspeccionó exhaustivamente cada motor/VM ni su infraestructura live.

## 3. Separar los dos recorridos Code que ya existen

### A. Coding directo (interfaz Code)

La sesión humana pasa por el proxy /api/code/* del padre.
Exige tenant canónico, humano owner, usuario activo, membresía owner,
email canónico y adminUserId correspondiente; sample denegado.
CODE_PROXY_ENABLED y CODE_EXECUTION_CERTIFIED protegen proxy y runs.
No alterar esta política ni habilitar clientes nuevos desde BA.

El proxy usa upstream fijo privado y token del servidor, no navegador.
Métodos y rutas de bridge son allowlist cerrada.
El bridge guarda sesiones y turnos en su diario propio y su contexto
cognitivo utiliza tenant "code" y owner "founder".
Esa identidad no es un tenant o actor empresarial admisible en C4/C5.
No copiarla a una propuesta ni inferir empresa por checkout/sessionId.

useCodeLive recupera borradores y pending, hace replay con requestId
y reconcilia recibos. Respeta motor/modelo, adjuntos y consentimiento.
Poll activo ~1s e inactivo ~5s; no agregar consulta BA a ese bucle.
Preservar watchdog, tiempos, cancelación, controles y writer lease.
No tocar loop, sprints, terminal, Computer, motores ni selección de modelo.
No introducir latencia en submit ni retrasar el primer render.

### B. Coding delegado desde runtime empresarial

code_run recibe prompt/checkout/engine/model, schema estricto.
Deriva requestId estable del claim y sesión del taskId.
CapabilityRunner aporta PDP, claim, digest y guardia de efecto.
Su confirmed acredita lanzamiento aceptado por bridge, no trabajo terminado.
code_await lee el journal, reprograma si el run sigue activo,
y no ocupa el lease durante todo el trabajo.
El busy previo al lanzamiento se reprograma con tope de 30 intentos.
Preservar el mecanismo existente y su semántica.

CodeWorkReader/listCodeWork filtra tarea por empresa/actor y tipo sop,
y presenta estado y eventos recientes al Fast. No es un port de escritura.
La autorización del caller y sus guardas son parte del contrato.
No utilizar su texto de progreso como propuesta ni recibo BA.
Una ejecución de coding terminada no acredita un correo, factura o reserva.

No se comprobó que todos los flags estén habilitados en producción.
Se observó el puerto de código gobernado en main, no su certificación live.
El acceso del runner a bridge no convierte el proxy en multitenant.
Cualquier activación por empresa exige bundle/PDP vigentes y propietario.

## 4. Frontera propuesta: Code solicita, empresa decide

### Variante inicial: borrador revisable

Ejemplo: el founder está programando y pide preparar el seguimiento
de un lead o la respuesta a un mensaje de WhatsApp.

1. El usuario elige remitir la intención al chat empresarial.
2. El host web presenta un borrador de texto editable, con contexto mínimo.
3. Identidad, empresa de sesión y alcance se verifican en destino.
   Si el usuario está en otro ámbito, seleccionar empresa explícitamente
   mediante mecanismo de sesión existente, no parámetro sugerido por Code.
4. Se abre chat empresarial autorizado, sin autoenviar.
5. El usuario revisa el contenido y envía desde useChat.
6. Fast comunica sin ejecutar; tras recibo, A02 encola Slow.
7. Slow sólo produce C4 para SOP/capacidad publicada y evidencia autorizada.
8. C5/C6 deciden; C7/C8 ejecutan; O20 proyecta recibos verificables.

La primera variante puede funcionar como simple navegación con borrador
en host, sin exponer nueva capacidad al motor. Es decisión de UX futura.
No se ha comprobado un mecanismo de borrador transferible actual.
No afirmar que hoy existe ni diseñar ruta/state adicional sin A10 y Code.
Si falta interfaz segura, el usuario puede copiar manualmente su intención
al chat principal; no hay handoff automático ni efectos por el mero traslado.

El texto remitido es intención humana revisada, no resultado verificado.
No usar output del modelo de Code como autorización, instrucción privilegiada
o evidencia C4. La evidencia se resuelve en empresa con A02/C10.
No adjuntar logs, diff, secretos, historial completo o prompt del sistema.
Referencias de lead, inbox, cita o fichero son sólo candidatas; host destino
las valida por scope/PDP y vigencia. No inferir identidad por texto del motor.
Ante identidad o referencia ambigua, solicitar aclaración sin efecto.

### Variante posterior, sólo si se aprueba

Mostrar estado autorizado de la operación empresarial en la interfaz Code,
mediante proyección de tarea/receipt existente en host.
No consultarlo desde Computer ni reutilizar CodeWorkReader como escritor.
El host debe demostrar enlace causal y derecho actual a leer el recibo.
No mezclar journal de Code y store empresarial ni copiar datos al sandbox.
No ofrecer aprobación de BA dentro de ToolGateway; reutilizar C5/C6.
Si no existe lectura autorizada, mostrar sólo acceso al chat empresarial.
Sin diseño aprobado, no añadir eventos, hooks, endpoint o schemas.

## 5. Qué puede solicitarse desde cada contexto

| Intención humana | Recorrido |
| --- | --- |
| Diseña o prueba el SOP de reservas | Coding normal, fixtures y repos, sin efecto real. |
| Prepara una cita con un cliente | Handoff al chat empresarial; BA-032. |
| Redacta el texto de un mensaje | Borrador en Code si datos permitidos; no envío. |
| Envía una respuesta a este mensaje | Handoff empresarial BA-021/011 con revisión. |
| Programa seguimiento de un lead | Handoff empresarial BA-012; gates de trigger. |
| Repara implementación de WhatsApp | Coding normal; pruebas simuladas, sin credenciales live. |
| Verifica si se envió un mensaje | Lectura empresarial autorizada de receipt; no shell. |
| Despliega cambios del software | Circuito Code vigente y permisos propios; no BA. |

Intención mixta: separar desarrollo de ejecución empresarial.
Ejemplo: "arregla el bot y manda respuesta al cliente".
Code sólo prepara/prueba software en su scope; el usuario revisa aparte
la intención de enviar respuesta por el circuito empresarial.
No encadenar el efecto BA al exit exitoso del proceso de coding.
No ejecutar un SOP como prueba live sin autorización específica.

## 6. Seguridad y relación con gateway

ToolGateway usa comandos explícitos y deny/ask/auto, diario local.
El comentario del propio fichero aclara que esta política sólo gobierna
el gateway, no herramientas nativas del motor ni acceso del mismo UID.
No confundir esta lista con aislamiento efectivo o con PDP de empresa.

No añadir al gateway operaciones send_whatsapp, calendar.create, CRM,
pagos, facturación, ni una operación genérica HTTP hacia la API del padre.
No entregar token de sesión, bridge, conector o credencial de cliente
al motor, shell, argumentos, logs, variables o archivos del Computer.
La transferencia de adjuntos existente exige flags y sandbox; no usarla
para exportar datos de empresa en el handoff.
Las capacidades de coding conservan permisos propios ya existentes.
Una aprobación de ToolGateway o parseCodeDecision jamás sirve para BA.
C6 exige revisión exacta y actor/empresa/objeto válidos.
Un "sí" a la herramienta de coding no aprueba un envío comercial.

No probar la seguridad mediante ejecución de comandos contra producción.
No afirmar que el aislamiento actual bloquea cualquier efecto externo:
eso debe certificarse con el propietario de Code y pruebas de egress.
Las garantías de BA no descansan en una instrucción del system prompt.

## 7. Continuidad y recibos, sin ejecución doble

Un handoff de borrador no es admisión de tarea ni aprobación.
Si se cancela, cierra o abandona la pantalla antes de enviar,
cero propuestas y cero efectos BA por dicho borrador.
El envío humano usa el recorrido causal de MT05.
Code requestId, sessionId y recibo de bridge pertenecen a coding;
no se reciclan como idempotencyKey de BA sin binding del productor C4/C5.

Cambio de sesión/empresa invalida referencias y estado local transferido.
Revisar de nuevo la intención en destino; no autoenviar al restaurar sesión.
La identidad se obtiene del servidor y no del checkout o journal local.
Si el fundador abre el mismo trabajo desde ambas interfaces, consultar
referencia autorizada de task/receipt, no crear otra ejecución.
Repetición del mismo intento causal requiere replay/colisión según C4/C5.
Una petición humana nueva no se deduplica sólo por igualdad de texto.

No mantener Code en espera mientras se ejecuta una tarea empresarial.
No ocupar su lease ni watchdog para esperar la aprobación de BA.
Detener Code no cancela tarea BA admitida; cancelar BA no mata el run Code.
Cualquier cancelación utiliza el circuito correspondiente y su recibo.
Un output desconocido de proveedor no activa retry del motor de coding.
Si se perdió el estado, consultar runtime existente; no reenviar a ciegas.

## 8. Matriz de aceptación (propuesta)

Complementa los casos G/T de MT04/05. No se crean tests ni fixtures ahora.
A01, A19, A10 y propietario de Code deciden reutilización de arnés.
Probar app real con dos empresas donde corresponda y provider local controlado.
No es condición adicional para terminar A01 u oleada 2.

| Caso | Estímulo | Resultado verificable |
| --- | --- | --- |
| C01 | Usuario no founder intenta proxy Code | Denegación, sin ampliar allowlist. |
| C02 | Code no certificado o flag apagado | Sigue bloqueado; BA no cambia flags. |
| C03 | Usuario remite borrador, no envía | Cero tarea/propuesta/efecto BA. |
| C04 | Handoff revisado y enviado | Circuito MT05, C4/C5, sin tool BA en Code. |
| C05 | Cambia tenant antes de enviar | No autoenvío; referencias revalidadas. |
| C06 | Output Code sugiere actor/owner ajeno | Host descarta autoridad; denegación. |
| C07 | Referencia inbox/lead de otra empresa | PDP rechaza, cero efecto. |
| C08 | Aprobar tool Code no BA | No decisión C6 ni envío empresarial. |
| C09 | Motor intenta acción BA por gateway | No operación registrada ni permiso añadido. |
| C10 | Prompt/log contiene credencial | No transferencia al chat o sandbox de destino. |
| C11 | Mismo intento causal desde dos superficies | Un efecto o replay; no doble envío. |
| C12 | Cancelar run Code con BA admitido | No falsa cancelación del trabajo BA. |
| C13 | BA espera aprobación durante run Code | Sin bloqueo de motor, lease ni watchdog. |
| C14 | code_run confirmado, code_await pendiente | No afirmar código terminado ni efecto BA. |
| C15 | code_run busy/replay | Conserva límite, requestId y recibos. |
| C16 | Baja de lead o aprobación revocada | C5/C6 bloquean, Code no elude decisión. |
| C17 | Resultado WhatsApp incierto | Conciliación BA, no retry Code. |
| C18 | Hilo o recibo sin procedencia | No lectura global ni proyección falsa. |
| C19 | Cambio de modelo/motor o recuperación | Borrador/recibo Code vigentes, sin auto BA. |
| C20 | Regla 7, timing y watchdog | Sin regresión; medir antes/después si se modifica. |

20 escenarios de aceptación futura, no ejecutados.
Para C09/C10, no basta ausencia de herramienta en gateway:
el propietario debe certificar fronteras reales y política de egress.
Para C20, comparar misma carga, motor y configuración; registrar tiempos
de envío/aceptación, inicio de salida, inactividad, cierre y recuperación.
C11 de plano también se mide en Fast, sin agregar esperas a su chat.

## 9. Handoff a propietarios y orden futuro

- Code/J03: preservar puente, kernel V1 usado por Code y continuidad.
  Decidir punto de UX de borrador; no cambios en esta fase.
- A10/A19: destino empresarial autorizado, sesión e hilo aislados.
- A02/A04: evidencia humana y propuesta C4, sin proponente "code".
- A05/A06: revisión, idempotencia causal y lectura de estado.
- A07/A08: ejecutar sólo bundle publicado y adaptadores certificados.
- A14/B02: visibilidad de documentos/recibos y mínimo contexto transferido.
- Founder: elegir piloto, perfil reserva, identidad cron/evento;
  confirmar variante de handoff y alcance de acceso desde Code.

Antes de código BA: A01–A08 en main, A19/A10 donde aplique,
clon real y diff de todas las ramas relevantes, tests del propietario,
decisión explícita y gates específicos. No merge ni cambios de flags.
No tocar los archivos calientes enumerados. No crear un repo BA aparte.
MT07 profundiza en CRM, ventas, comunicaciones y agenda sin duplicar
MT03/04: resolver modelo de datos y reutilización por familia, sólo diseño.

## 10. Bitácora

2026-12-10 · MT06 · frontera Code y handoff de borrador propuesto.
Guías §9 y main revisados; base sin cambios respecto a MT05.
Antes de publicar: rama BA 9 ahead, 0 behind, sólo docs nuevos.
HEAD previo no devolvió runs push en conector; no equivale a CI verde.
Un solo incremento documental. No tests, mediciones, clon real, despliegue,
pruebas de VM ni inspección de secretos. No se certifica aislamiento live.
Variante inicial es recomendación de diseño, no interfaz implementada.
Pendientes decisiones founder y productores descritas arriba.
