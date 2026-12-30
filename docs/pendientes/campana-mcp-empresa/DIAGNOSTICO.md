# Diagnóstico

Leído en `3385e6ab`. «Ensayado» quiere decir que se comprobó ejecutándolo ([ENSAYO](ENSAYO.md)). Lo demás es lectura del código.

## Lo que ya hay y se reutiliza

| Pieza | Dónde | Para qué sirve aquí |
|---|---|---|
| Forma de una herramienta | `apps/server/src/engine/chat-tool.ts` | Nombre, descripción, parámetros y ejecución: pasa a MCP sin traducir. Ensayado |
| Fichas, Drive, agenda, hojas, equipo, libro y «todo de…» | `app.ts:1332`, `companyTools` | Las herramientas del día a día. Ensayado, salvo el equipo |
| Trabajos, proyectos y Google | `engine/reading-tools.ts:163` | Mirar. Ensayado sin Google |
| Aprobaciones pendientes, qué pasó ayer, preparar citas y WhatsApp | `engine/work-tools.ts:147` | Mirar y preparar |
| Correo propio | `mail/agent.ts:72` | Buscar, leer y preparar sin enviar |
| Encargos | `engine/encargo-tools.ts:26` | Poner en marcha un procedimiento |
| Quién es y en qué empresa | `tenant-principal.ts:93`, `resolveTenantPrincipal` | Permiso vigente en cada petición. Ensayado |
| Empresa de la petición | `tenant-scope.ts:28`, `runInTenantScope` | Que no se mezclen empresas |
| Diario y memoria | `lo-hizo.ts:9`, suceso `agent.did` | Lo hecho pasa a la memoria de todos. Ensayado hasta el diario |
| Lo que hace falta saber hoy | `work-tools.ts:165`, `sucesos`; `knowledge.ts:49`, `company` | La base de «ponte al día» |
| Presencia | `engine/user-presence.ts:37`, `mark` | Que los encargos no se queden en cola |

## Lo que no hay

1. Una entrada MCP a la empresa. Las que existen son internas de Agntia Code.
2. Una credencial para un trabajador de fuera. Una sesión de persona abre toda la API, también aprobar.
3. Una firma propia. `NAMES` solo conoce a los ocho profesionales.
4. Un relevo entre un trabajador y el siguiente.
5. Una defensa común contra repetir la misma orden.

## Fallos que hay que corregir

| | Fallo | Prueba | Se corrige en |
|---|---|---|---|
| F1 | **Firma ajena.** Lo que hace Claude queda como «LAIA, para Alfonso», en la ficha y en el diario | Ensayado; el arreglo también | G5 |
| F2 | **Se repite.** Dos órdenes iguales crean dos fichas, dos hojas y dos documentos: usan un número al azar. La agenda sí se defiende | Ensayado | G6 |
| F3 | **Falta correo.** Solo llega a los buzones de LAIA y a los del fundador si LAIA es su asistente. No ve los de Pedro o Ana | Lectura: `mail/agent.ts:76` | G4 |
| F4 | **No puede recordar.** `remember_fact` exige un mensaje de chat, y por MCP no lo hay | Lectura: `recall-tools.ts:62-68` | G8 |
| F5 | **No puede encargar.** Sin mensaje, la herramienta no aparece | Lectura: `encargo-tools.ts:29` | G7 |
| F6 | **Encargo dormido.** La presencia se marca en `/api/*`. Por otra ruta, el trabajo puede quedarse esperando | Lectura: `app.ts:1238` | G7 |
| F7 | **Espacio de juegos.** Su cierre está en `/api/*`. La puerta nueva tiene que negarse por su cuenta | Lectura: `app.ts:1226` | G2 |
| F8 | **Sin tope.** La puerta de prueba no limita peticiones | Ensayado: no lo tiene | G2 |

## Por qué la puerta va en `/mcp` y no en `/api/mcp`

- `/api/*` acepta sesiones de persona. La llave nueva **no debe valer allí**: abriría aprobaciones, ajustes y administración. En el ensayo da 401.
- Con el acceso de Supabase, `/api/*` exige otro tipo de credencial y rechazaría la llave.
- A cambio, `/mcp` tiene que hacer sola lo que allí viene dado: cuenta activa, empresa vigente, juego cerrado, tope y registro. Es G2.
- Dirección final: `https://app.agntiapro.com/mcp`. El dominio `www` rechaza todo lo que no sea su web.

## Qué piden los clientes

Consultado el 30-12-2026 en la documentación oficial.

| Cliente | Cómo entra | Límites |
|---|---|---|
| Claude Code | `claude mcp add --transport http agntia <dirección> --header "Authorization: Bearer …"` | 25.000 tokens por respuesta |
| Claude en web, móvil y escritorio | Conector propio con clave fija en la cabecera | Unos 150.000 caracteres y 240 segundos |
| Claude Code en la nube | Recibe los conectores de la cuenta | Los de Claude Code |
| ChatGPT | Recomienda OAuth. Para investigar pide `search` y `fetch` | No comprobado si admite clave fija |

Fuentes: [Claude Code](https://code.claude.com/docs/en/mcp), [conectores de Claude](https://claude.com/docs/connectors/building/authentication.md), [OpenAI](https://developers.openai.com/api/docs/mcp). La norma MCP no se pudo abrir desde aquí: hay que leerla antes de G10.

## Lo que no se construye

Otro kernel, memoria, buscador, cola, registro de agentes ni sistema de permisos. Tampoco un SDK: se decide después, si un programa propio lo necesita. El arreglo del lanzamiento de Codex y su aislamiento son otra campaña.
