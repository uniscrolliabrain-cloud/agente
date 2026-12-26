# Mapa de capacidades sin conectar

Qué hay construido y no se usa hoy, para que no se pierda ni se borre por error. **Que algo esté aquí no significa que sobre.** No autoriza a encender, conectar ni borrar nada: decide el responsable.

Revisado el 26-12-2026 sobre `a33b6f0e9` (antesala). Los números salen del código con `pnpm exec tsx scripts/mapa-capacidades.ts`; volver a pasarlo antes de fiarse de ellos. No se ha mirado qué interruptores tiene puestos el servidor.

Los temas, con enlaces a cada línea y cuándo están hechos, están en el [Mapa de Agntia](../../MAPA.md). Al conectar una pieza, quitarla de aquí. Al dejar una a medias, añadirla. Las piezas de servidor sin importar están una a una en [PIEZAS-SUELTAS](PIEZAS-SUELTAS.md).

## 1. Apagado con un interruptor

Construido, y apagado mientras no se ponga la variable.

| Qué hace | Interruptor | Qué falta para encenderlo |
|---|---|---|
| Los profesionales lanzan sus sprints a su hora | `SPRINTS_RUNTIME` | Empezar por uno y leer sus informes. Gonzo aún no tiene plan |
| Pasar la conversación de un profesional a otro, y encargos entre ellos | `TRANSVERSAL_V3` y `TRANSVERSAL_V3_TENANTS` | Decisión |
| LAIA también en Cognition V2 | `COGNITION_V2_TENANTS` | No encender: V2 aún no tiene todas las herramientas del chat clásico |
| JEV clasifica las notas de Slow | `JEV_TENANTS` y `JEV_API_KEY` | Saldo y decisión; sin él clasifican reglas locales |
| Guardar palabras exactas para citarlas | `COGNITION_V2_LONGITUDINAL_ENABLED` | Decisión |
| Slow trabaja sin nadie conectado | `COGNITION_V2_SLOW_ALONE_PER_DAY` | Decisión: gasta modelo |
| Slow manda borradores a revisión | `COGNITION_V2_SLOW_EXECUTORS` | Dar de alta quién puede |
| Preguntar al Observador con un modelo | `OBSERVER_LLM_ENABLED`, `OBSERVER_SEMANTIC_ENABLED` | Necesita V2 completa |
| Ordenador y navegador de los agentes | `COMPUTER_ENABLED`, `BROWSER_WORKER_URL` | Servicio en marcha |
| Llamadas de teléfono salientes | `VOICE_OUTBOUND_ENABLED` | Proveedor y gasto |
| Envío real de WhatsApp | `WHATSAPP_OUTBOUND_ENABLED` | Número y cuenta de Meta |
| Correo propio | `MAIL_DOMAIN` | Dominio y proveedor |
| Alta pública de empresas | `SIGNUP_ENABLED` | Decisión |
| Capacidades aprobadas empresa por empresa | `TENANT_CAPABILITY_BUNDLES`, `VIVA_DOMAIN_PUBLICATION_REQUIRED` | Solo para el modo gobernado |
| Avisos técnicos a Sentry y OpenTelemetry | `AGENTE_SENTRY_ENABLED`, `AGENTE_OTEL_ENABLED` | Cuenta |

`RECORD_HISTORY_ENABLED` no sirve hoy: solo afecta a una función que ninguna escritura usa.

## 2. El servidor lo hace, pero la app no lo llama

148 de 500 rutas no aparecen en la app. Parte es correcto: las que llaman desde fuera (`/api/billing/webhook`, `/api/resend/webhook`, `/api/whatsapp/webhook`, la entrada de correo). Que la app no llame a una ruta no quita que el servidor use por dentro la misma función.

| Capacidad | Rutas | Nota |
|---|---:|---|
| Ver la mente del kernel: turnos, pensamientos, auditoría, grafo | 24 en `/api/kernel` | Base para «ver la mente» |
| Grafo de empresa: entidades, relaciones, máquinas de estado, qué es verdad | 18 en `/api/business` | Las fichas cubren hoy lo cotidiano |
| Manejar el Computer y el navegador en directo | 21 en `/api/computer` y `/api/browsers` | Los agentes los usan por dentro; falta la pantalla |
| Línea de tiempo y resumen de acontecimientos | 7 en `/api/events` | |
| Asignar, reasignar y escalar trabajo | 7 en `/api/assignments` | |
| Suspender y reanudar una empresa, su consumo y su auditoría | 8 en `/api/admin` | Hará falta con clientes de verdad |
| Cobros con Stripe: cliente, enlace de pago, facturas | 3 en `/api/billing` | `stripe-customer-bindings` no lo escribe nadie |
| Publicar en redes y en Google Business | 6 en `/api/social` y `/api/gmb` | Son andamios: nadie guarda la conexión |
| Buscar y aceptar clientes posibles | 2 en `/api/leads` | |
| Convertir en procedimiento lo que se repite | `/api/sops/patterns/compile` | Va con las piezas de abajo |
| Órdenes a los 34 espacios | `/api/workspaces/:id/command` | Ver el punto 4 |

## 3. A medias

| Pieza | Para qué serviría | Qué le falta |
|---|---|---|
| Aprender procedimientos (`execution/pattern-drafts`, `pattern-publication`) | Lo que sale bien varias veces se propone como receta | Al quinto éxito confirmado se crea la propuesta (`procedural-learning`), pero nada la convierte en borrador ni la enseña. `learning-observations` y `learning-confirmed-successes` no sobran: evitan contar dos veces lo mismo |
| Ejemplos para el verificador (`verifier-fewshots`) | Que juzgue mejor con casos pasados | Nadie llama a `rememberFewShot`: ni se guardan ni se usan |
| Reanudar un agente donde se quedó (`runtime-checkpoints`) | No empezar de cero tras un corte | Se guarda y nadie lo lee |
| Recetas para Slow (`procedures`) | Que Slow proponga un procedimiento | Nadie las carga |
| Método confirmado de la empresa (`company-method-heads`, `company-method-revisions`) | Guardar cómo trabaja la empresa | El observatorio lo lee; quien lo escribe (`longitudinal/method-store.ts`) se quedó en `campaign/rescate/core12` |
| Editar un trozo de una respuesta (`response-edit` y acompañantes) | Señalar y pedir el cambio | Conectarlo al chat. Más en `chat-editable` |
| Ronda con varios profesionales (`briefing/round-plan`) | Varios en un mismo turno | Conectarlo |
| Historia de una persona o empresa desde sus documentos (`narrative-extraction`) | Memoria con contexto | Conectarlo |
| Organigrama de actores (`actor-organizations`, `packages/domain/src/actors/*`) | Quién depende de quién en la cognición | Nadie lo publica |
| Formación | 120 lecciones previstas | No hay vídeos; la pantalla lo dice |
| Pantallas de Agntia Code sin montar (`Build`, `Learning`, `Publish`, `Quality`, `Technical`) | Lo decide quien lleva Agntia Code | No tocar |

## 4. Reservado a propósito: los 34 espacios

`packages/workspaces` define 34 espacios con su vocabulario completo (Gmail, Holded, Trello, Notion…). Es la mayor parte de lo que parece muerto:

- 81 de los 85 acontecimientos que nadie emite son suyos.
- 29 de los 41 tipos de dato que se leen y nadie guarda son suyos.
- 30 archivos `entities.ts` que nadie importa son suyos.

Las aplicaciones que se usan hoy son las fichas propias. **Falta una decisión:** conservar los 34 como vocabulario de las conexiones futuras, o retirarlos cuando las fichas cubran lo mismo. Hasta entonces, no se tocan y no cuentan como fallos.

## 5. Falta de verdad

- `verification.executed` y `verification.disagreement` no los emite nadie, así que la estadística de verificaciones de administración sale siempre a cero y el consumidor de desacuerdos no salta nunca.
- `system.error` tiene conservación y auditoría preparadas, pero nadie lo emite.
- `message.edited` está declarado y no lo usa nadie.
- 84 de 297 variables no están en `.env.example` ni en el manual. Más de la mitad son internas de Agntia Code, pruebas o informes.

## 6. Actores

Hay dos clases, `human` y `agent`, y ninguna está suelta: todo agente nace con empresa y con identificador de ejecución.

| Quién | Tiene | No tiene |
|---|---|---|
| LAIA, Marcos, Pedro, Juan, Antonio, Carla, Ana y Gonzo (carpeta `lucas`) | Ficha, cognición y entre 4 y 13 procedimientos cada uno | Documentos propios (`knowledgeRefs`), dominios (`domainRefs`), capacidades (`capabilityRefs`) y skills (`skillRefs`): las cuatro listas están vacías en los ocho |
| Las seis carpetas `historical-*` | Textos de profesionales antiguos | No son actores ni atienden |

Las capacidades les llegan hoy por su rol: el servidor no lee esas listas, solo las comprueba el paquete de actores. Rellenarlas sin conectarlas no cambiaría nada. Lo que se nota es que ninguno tiene documentos propios asignados; está en la [LISTA](LISTA.md), punto 7 de la sección 2.

## 7. Código que vive en ramas

| Qué | Dónde |
|---|---|
| Comprobar y restaurar copias de seguridad | `fix/persistencia-reconciliacion` y `campaign/persistencia-agente/certificacion-mc003-4f52c6e8` |
| App de Android | `android` |
| Panel de privacidad y aviso de IA | `feat/freebuff-compliance-integral`, en el [archivo](https://github.com/uniscrolliabrain-cloud/agente/blob/archivo/INDICE.md) |
| Dirección sistémica: método, cajones y revisión de definiciones | `campaign/direccion-sistemica-entrega`, en el archivo |
| Estudio de avatares | `feat/avatar-engine-install`, en el archivo |
| Rescate del núcleo | `campaign/rescate/core12` |

El README enlaza las demás ramas con valor, y el archivo guarda todas las retiradas.

## 8. Normas para que no vuelva el desorden

| Palabra | Qué es | Al crear uno nuevo |
|---|---|---|
| Tipo de dato (`kind`) | Cajón donde se guarda una clase de cosa | Tiene quien lo guarda y quien lo lee |
| Evento | Aviso de que ha pasado algo | Tiene quien lo manda y quien lo escucha |
| Ruta | Punto donde la app pide algo al servidor | La llama una pantalla o un servicio de fuera conocido |
| Variable | Interruptor o ajuste del servidor | Está en `.env.example` y en [Configuración](../../manual/06-CONFIGURACION.md) el mismo día |
| Capacidad | Lo que un agente sabe hacer | Está en el registro y tiene quien la ejecute |

1. Antes de crear, buscar si ya existe algo parecido y ampliarlo.
2. Lo que se deje a medias se apunta en este mapa: para qué sirve y qué le falta.
3. Nada está terminado hasta que se ha usado en la app; las pruebas en verde no bastan.
4. Antes de entregar, pasar `pnpm exec tsx scripts/mapa-capacidades.ts` y comparar con la base: los sueltos no deben subir sin explicarlo aquí.
