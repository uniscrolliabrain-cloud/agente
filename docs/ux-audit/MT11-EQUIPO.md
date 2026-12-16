# MT11 — Equipo
Base fija: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Auditoría estática. Sin Spatial, cambios funcionales ni nuevas ramas. Granularidad de capacidades, no programas independientes.

## 1. Inventario
apps/web/src/workspaces/team-v1/TeamWorkspace.tsx monta demoTeam, DEMO_AGENT_CATALOG y demoRequest sin bifurcación real propia. MT00 registra espacio no conectado: no retirar guard de App hasta certificar integración. El UX de tarjetas y perfiles existe; no acredita equipo operativo.
| Elemento | Realidad | Brecha |
|---|---|---|
| TeamWorkspace | búsqueda, filtros, orden, lista/cuadrícula, resumen | datos demo y cambios locales |
| TeamCard | retrato, nombre, función, trabajo, porcentaje de carga | porcentaje ficticio, retrato por nombre |
| TeamDrawer | perfil, responsabilidades, trabajo, contacto, procedimientos, memoria, actividad, compañeros | no fuente real en este montaje |
| Abrir chat | navega chat general | no selecciona interlocutor ni transmite contexto |
| Abrir tareas | navega tasks | no filtro de responsable |
| Pausar/reanudar | toggle local active/status | no efecto sobre admisión o ejecuciones |
| AddTeamModal | alta persona y catálogo agente | demo; formulario real incompleto para cuenta nueva |
| AgentCreateModal | formulario reutilizable y API legacy | no acredita publicación/activación gobernada |
| components/team/data.ts | adaptador teamFromOverview | une por nombre y usa estados/atribución incorrectos |

## 2. Fuentes reales recuperables
- api/company.ts y company-routes.ts 223–288: miembros por pertenencia tenant, roles hasta 500 y tareas muestra 500/20 recientes. CompanyMember.active es estado de cuenta global, no presencia ni disponibilidad laboral. canManageMembers solo owner. Mantener separación entre permiso de acceso y función profesional.
- company-routes.ts POST /members: owner autorizado; correo existente añade pertenencia; nuevo usuario requiere nombre y contraseña. AddTeamModal en modo real no pide contraseña y su callback tampoco la tipa; «Enviar invitación» no acredita correo enviado. No improvisar contraseñas ni afirmar invitación. Verificar flujo de alta seguro y recuperación existente, atomicidad de alta+membership y política de cambios de rol. No modificar empresa primaria existente.
- api/agents.ts GET/POST /api/agent/roles; engine/routes.ts 463–481 valida agentRoleSchema, comprueba ID existente, db.put. Alta de configuración legacy no prueba identidad publicada ni disponibilidad del runtime. El cliente no tiene actualización/desactivación en módulo inspeccionado. AgentCreateModal genera ID desde tiempo, introduce SOPs como texto libre y active true; no afirmar permiso efectivo o procedimiento ejecutable.
- engine/agents/personas/routes.ts GET /api/agent-personas devuelve tenant, personaId, displayName, role, avatar, peers, reportsTo, stats y chatSelectable. Este último requiere identidad y canStartWork del registro; runtime vuelve a autorizar. Detalle y actividad existen; activity usa ámbito tenant:owner, 20 por defecto, no toda empresa. No exponer rutas node/all/nodes/attention que contienen thoughts o contexto interno en UX general. No tratar stats/arquetipo como rendimiento empresarial sin inspección de fórmula y fuente.
- engine/agents/personas/screen-reader.ts y cognition-v2-routes.ts GET /actors/:personaId/screens/:screen: proyección de publicación y contexto profesional, verifica scope, activación por actor, publicación, revocaciones, revisiones y autorización reiterada. coverage partial, dataMode published-descriptive, authority none. Campos no vinculados quedan unavailable; asignación SOP no acredita ejecución ni permiso. Reutilizar proyección cuando corresponda, no crear registro paralelo.
- MT05 PersonaSelector y circuito conversacional son destino de comunicación; MT06 tarea y reasignación. MT09 patrimonio de conocimiento. No afirmar integración E2E por código disponible.

## 3. Semántica obligatoria
Marcos = Ventas; LAIA = Manager. No crear dos entidades empresariales para nombre y departamento ni una mente persistente por agente. Persisten identidad profesional, configuración, patrimonio, system prompts versionados, procedimientos, permisos, referencias de conocimiento y hechos de trabajo. Cada invocación autorizada materializa una instancia efímera, potencialmente varias simultáneas. Equipo representa departamentos/funciones digitales y personas humanas, no procesos de IA permanentemente encendidos. Usar bindings existentes para identidad/rol; no fusionar roleId/personaId por nombre ni asumir correspondencia sin contrato. No cambiar arquitectura para adaptar tarjetas.
P0: teamFromOverview usa rolesByName con colisiones, firstTask para humanos compara owner y no assignedTo, toma cualquier status y muestra «Sin trabajo en curso» desde muestra parcial. Para IA usa objetivo como trabajo actual cuando no hay tarea. Corregir por IDs canónicos, asignación explícita, running/estado confirmado y cobertura. No contar disponibilidad humana por active, ni pausa de un departamento por cuenta desactivada.
P0: TeamDrawer imprime memories y SOPs crudos; limitar a patrimonio autorizado y nombres de procedimientos resueltos, sin prompts privados, secretos ni pensamiento interno. Separar configuración declarada de capacidad efectiva. P0: desactivación local no detiene runtime; futura acción debe precisar impedir nuevas admisiones vs cancelar trabajo en curso; no implementar interruptor genérico sin circuito.
P1: retratos hardcodeados LAIA/Antonio/Pedro por nombre: identidad visual publicada por ID y tenant; fallback iniciales. P1: porcentaje de carga demo sin denominador. No imprimir porcentajes hasta tener capacidad/periodo/medida real; para digital mostrar número de trabajos en curso, no ocupación de una mente. P1: título «Disponibles» mezcla personas y agentes; diferenciar acceso habilitado, posibilidad de contacto y trabajo activo. P1: roles owner/admin/member son acceso, no profesión; formulario demo roleLabel se descarta al alta. P1: chat y tareas navegan sin contexto; conservar navegación segura, añadir referencia autorizada según MT05/06.
P2: errores internos y jerga de interfaz; demasiados filtros y botones permanentes; mantener diseño y acciones contextuales.

## 4. Capacidades granulares
| ID | Capacidad | Materialización |
|---|---|---|
| EQ01 | Directorio de personas | pertenencia, nombre, rol de acceso, función si existe; identidad estable y cobertura |
| EQ02 | Directorio digital | publicación profesional y binding de departamento, activación y disponibilidad verificadas; no duplicar registro |
| EQ03 | Perfil profesional | retrato autorizado, responsabilidades, descripción y relaciones declaradas; separar desconocido y no disponible |
| EQ04 | Buscar y organizar | filtros por tipo, función y estado real; orden, lista/cuadrícula y preferencias aisladas |
| EQ05 | Trabajo asignado | tareas por responsable explícito, estado y ámbito; reutilizar TA/ES/CM, no inferir por owner |
| EQ06 | Indicadores de equipo | recuentos con cobertura, trabajos en curso y terminados; carga porcentual solo con denominador legítimo; MT12 |
| EQ07 | Actividad y resultados | hechos registrados y recibos verificables por departamento/persona; no pensamientos ni presencia ficticia |
| EQ08 | Alta de personas | reutilizar membership, distinguir cuenta existente y nueva; autorización owner y confirmación; invitación solo si flujo real |
| EQ09 | Accesos y funciones | separar permisos efectivos, puesto y responsabilidades; cambios de rol/desactivación solo mediante autoridad existente |
| EQ10 | Configuración profesional digital | reutilizar publicación/activación y perfiles; edición versionada de identidad y configuración, no alta legacy como disponibilidad |
| EQ11 | Procedimientos y capacidades | nombres, asignación, disponibilidad y autoridad verificadas por separado; compartir TA09 |
| EQ12 | Patrimonio departamental | conocimiento y configuración persistentes, múltiples system prompts por función/cliente/proyecto; consultar referencias autorizadas, edición mediante SOP/circuito específico; compartir KN13 |
| EQ13 | Comunicación contextual | abrir Chat con destino autorizado y estado de conexión confirmado; compartir CH02, no suplantar autoría |
| EQ14 | Gestión contextual de trabajo | abrir Tareas con filtro de responsable autorizado, asignar por circuito real, actualizar Estudio y Centro de mando |
| EQ15 | Habilitación y supervisión | distinguir habilitar nuevas invocaciones, bloquear admisión, cancelar trabajo y revocar permisos; solo acciones certificadas; sin automatización nueva |

Agrupación preliminar: directorio/perfiles, administración de equipo y configuración profesional, proyección de trabajo/actividad, comunicación y patrimonio compartidos. No 15 programas ni ramas. Lectura inicial, refresh tras cambio confirmado, invalidación por eventos existentes si se certifican.

## 5. Reglas de impresión
| Hecho | Impresión |
|---|---|
| Persona pertenece a empresa | nombre y función conocida, sin afirmar disponibilidad |
| Cuenta activa | «Acceso habilitado», no «Trabajando» |
| Cuenta desactivada | «Acceso deshabilitado» |
| Departamento publicado | nombre profesional y función declarada |
| Configuración sin activación | «Pendiente de habilitar», si comprobado |
| Interlocutor autorizado | acción Hablar con [nombre], no respuesta todavía |
| Conexión iniciada confirmada | «Conectando con Marcos…» en Chat |
| Trabajo running asignado | título y estado «En curso» |
| Varios trabajos | cantidad y lista real, sin fingir instancia única |
| Tarea terminada | trabajo finalizado; resultado externo separado |
| Resultado verificado | enlace a entregable/recibo |
| Sin trabajos con cobertura completa | «No hay trabajos en curso» |
| Muestra parcial | «Trabajos consultados», no cero global |
| Carga sin denominador | ocultar porcentaje |
| Procedimiento asignado | «Procedimiento asignado», no ejecutado |
| Procedimiento disponible | acción solo con autoridad actual |
| Conocimiento autorizado | título y enlace con fuente/version |
| Hipótesis en patrimonio | conservar «Por comprobar» |
| Alta de miembro confirmada | «[Nombre] forma parte del equipo» |
| Invitación efectivamente enviada | «Invitación enviada» solo con recibo |
| Cambio de acceso confirmado | estado actualizado; revalidar sesión/permisos |
| Nueva admisión bloqueada | «No admite nuevos encargos», no afirmar cancelación |
| Trabajo externo incierto | «Resultado pendiente de confirmar» |
| Retrato no disponible | iniciales, no imagen de otro agente |
| Cambio de empresa/revocación | cerrar perfil y retirar información anterior |

Ejemplo: se asigna un trabajo real a Marcos/Ventas. Aparece en su ficha y en el filtro de Tareas; el Estudio y Centro de mando consultan la misma asignación. Si el usuario pide hablar con Marcos, Chat usa el circuito autorizado y el contexto profesional correspondiente. Que termine el trabajo no implica presencia ni memoria de una instancia.

## 6. Lenguaje y controles
TeamWorkspace: retirar «INTERFAZ / ORGANIZACIÓN», «Datos sintéticos» solo de modo real conectado; Humanos → Personas; Agentes IA → Equipo digital cuando semántica lo permita; «Disponibilidad» separar acceso y contacto, no afirmar presencia. TeamCard: «Carga de hoy» retirar si no existe cálculo; trabajo actual no sustituir por objetivo. TeamDrawer: «EQUIPO DEMO» solo laboratorio; «Agente del tenant» → función en la empresa; «Capacidades · SOPs» → Procedimientos y capacidades; «Memoria» → Conocimiento de [departamento], sin exponer texto interno; «Otros miembros del mismo tenant» → Equipo; «Abrir chat general» → «Hablar con [nombre]» únicamente con destino real; «Abrir tareas» → «Ver sus trabajos» únicamente con filtro autorizado. «Pausar/Reanudar» sustituir por acción exacta si disponible.
AddTeamModal: Admin → Administrador; Owner → Titular; distinguir función profesional de acceso; «Enviar invitación» → «Añadir persona» si solo alta; no prometer autorización universal de aprobación por rol. AgentCreateModal: SOPs → Procedimientos; sustituir texto libre por selector de catálogo autorizado; «Activo desde el primer día» no equivale a activación operativa; «Impacto esperado» no imprimir como resultado medido. Mantener un botón Añadir al equipo, filtro contextual y perfil con acciones reales. No introducir Spatial.

## 7. Implementación posterior y aceptación
A. Verificar bindings de roles, persona/publicación y departamento en código activo, permisos de company y persona routes; no fusionar por nombres. B. Adaptar teamFromOverview y TeamWorkspace a datos reales con captura de sesión y cobertura; separar demo; TeamCard/Drawer y lenguaje. C. Alta humana y configuración profesional mediante contratos existentes certificados; resolver brecha de cuenta nueva y activación; no habilitar cambios de acceso sin autoridad. D. Conectar tareas/actividad/indicadores compartidos con MT01/06/12. E. Conectar chat contextual MT05 y patrimonio MT09; respetar selección de prompts y SOPs existentes. F. Activar connected-spaces únicamente tras aceptación.
Pruebas: dos tenants y usuarios, roles homónimos, ID de publicación distinto, perfil revocado/no publicado, actor sin activación, alta de cuenta existente/nueva, fallo parcial de alta, propietario no autorizado, cambio de sesión en vuelo, tarea owner distinto de assignedTo, 501+ tareas, múltiples invocaciones por departamento, resultado incierto, porcentaje sin denominador, SOP asignado no disponible, chat con destino denegado, filtro real de tareas, no exposición de prompts/thoughts, avatar correcto, teclado/móvil, cero fixtures. No pruebas ejecutadas.

## Cierre
15 capacidades y 25 reglas; acumulado 114 capacidades, no programas independientes. Código de miembros, roles, publicaciones profesionales y actividad localizado; permisos E2E, activación efectiva, alta nueva y control de admisión pendientes de certificar. No cambios funcionales ni nuevas ramas. Siguiente MT12 Analítica.
