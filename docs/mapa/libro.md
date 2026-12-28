# El libro de Agntia: su mapa

El índice completo de un libro interactivo dentro de la app que explica todo el software, a tres niveles, y al que se le puede preguntar con LAIA. Tema [18 del mapa](MAPA.md#18-el-libro-de-agntia).

**Estado, 28 de diciembre de 2026:** sin construir. El encargo para hacerlo está en [LIBRO-PROMPT-FREEBUFF](../pendientes/LIBRO-PROMPT-FREEBUFF.md). Son 106 páginas en siete partes.

## Los tres niveles

| Nivel | Para quién | Qué lleva |
|---|---|---|
| Fácil | Cualquiera | Qué es y para qué sirve, en menos de 90 palabras y sin tecnicismos |
| Usuario | Quien trabaja con ello | Pasos, qué decir, trucos y qué hacer si falla |
| Por dentro | El fundador y los técnicos | Piezas, archivos y cómo se unen |

Todas las páginas tienen los dos primeros. «Por dentro» es optativo fuera de la parte 7, que solo tiene ese nivel y uno fácil. El servidor entrega «Por dentro» solo al fundador, para que el libro sea claro; no es un secreto, porque el repositorio es público.

## Reglas

- **Una página, un archivo.** Si cambia una aplicación, cambia su página en el mismo PR.
- **El código manda.** Lo que una pantalla no hace no se cuenta como hecho: se dice «En preparación» o no se pone.
- **La columna «De dónde sale» es por dónde empezar a leer**, no la única fuente. Los manuales pueden ir por detrás del código.
- Nunca lleva claves, direcciones internas ni datos de personas o clientes.
- Toda aplicación del [catálogo](../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) tiene su página, y una prueba lo comprueba.

## 1. Empieza aquí

5 páginas.

| Página | Título | De dónde sale |
|---|---|---|
| `empieza/que-es` | Qué es Agntia | [01-VISION](../manual/01-VISION.md) · [02-PRODUCTO](../manual/02-PRODUCTO.md) |
| `empieza/diez-minutos` | Tus primeros diez minutos | [APLICACIONES](../manual/APLICACIONES.md) · [02-PRODUCTO](../manual/02-PRODUCTO.md) |
| `empieza/instalar` | Ponerla en el móvil | [APLICACION-ANDROID](../manual/APLICACION-ANDROID.md) |
| `empieza/moverse` | Moverse: barra, escritorio y buscador | [APLICACIONES](../manual/APLICACIONES.md) · [BUSCADOR](../manual/BUSCADOR.md) |
| `empieza/hablar` | Hablar: escribir, dictar y llamar | [chat-y-llamadas](chat-y-llamadas.md) · [VOZ-PROPIA](../manual/VOZ-PROPIA.md) |

## 2. Tus agentes

11 páginas.

| Página | Título | De dónde sale |
|---|---|---|
| `agentes/como-son` | Una sola inteligencia, varias caras | [agentes](agentes.md) · [COHERENCIA-TRANSVERSAL](../pendientes/COHERENCIA-TRANSVERSAL.md) |
| `agentes/laia` | LAIA: qué pedirle | [professional-brief.ts](../../apps/server/src/engine/agents/personas/professional-brief.ts) · [agentes](agentes.md) |
| `agentes/marcos` | Marcos: qué pedirle | [professional-brief.ts](../../apps/server/src/engine/agents/personas/professional-brief.ts) · [agentes](agentes.md) |
| `agentes/carla` | Carla: qué pedirle | [professional-brief.ts](../../apps/server/src/engine/agents/personas/professional-brief.ts) · [agentes](agentes.md) |
| `agentes/ana` | Ana: qué pedirle | [professional-brief.ts](../../apps/server/src/engine/agents/personas/professional-brief.ts) · [agentes](agentes.md) |
| `agentes/pedro` | Pedro: qué pedirle | [professional-brief.ts](../../apps/server/src/engine/agents/personas/professional-brief.ts) · [agentes](agentes.md) |
| `agentes/antonio` | Antonio: qué pedirle | [professional-brief.ts](../../apps/server/src/engine/agents/personas/professional-brief.ts) · [agentes](agentes.md) |
| `agentes/juan` | Juan: qué pedirle | [professional-brief.ts](../../apps/server/src/engine/agents/personas/professional-brief.ts) · [agentes](agentes.md) |
| `agentes/gonzo` | Gonzo: qué pedirle | [professional-brief.ts](../../apps/server/src/engine/agents/personas/professional-brief.ts) · [agentes](agentes.md) |
| `agentes/que-no-hacen` | Lo que un agente no hace sin tu sí | [07-KERNEL](../manual/07-KERNEL.md) · [trabajo-y-permisos](trabajo-y-permisos.md) |
| `agentes/encargos` | Encargar un trabajo a otro agente | [encargo-tools.ts](../../apps/server/src/engine/encargo-tools.ts) |

## 3. Las aplicaciones

45 páginas.

| Página | Título | De dónde sale |
|---|---|---|
| `apps/agenda` | Agenda | [agenda-v1](../../apps/web/src/workspaces/agenda-v1) · [alarmas](../manual/MODELOS.md#alarmas) · [agenda-tools.ts](../../apps/server/src/agenda-tools.ts) |
| `apps/correo` | Correo | [CORREO](../manual/CORREO.md) · [correo-v1](../../apps/web/src/workspaces/correo-v1) |
| `apps/mensajes` | Mensajes | [12-INTEGRACIONES](../manual/12-INTEGRACIONES.md) · [comunicaciones](../../apps/web/src/workspaces/comunicaciones) |
| `apps/tareas` | Tareas | [08-RUNTIME](../manual/08-RUNTIME.md) · [tasks-automations-v1](../../apps/web/src/workspaces/tasks-automations-v1) |
| `apps/clientes` | Clientes | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/proyectos` | Proyectos | [cartera-v1](../../apps/web/src/workspaces/cartera-v1) |
| `apps/documentos` | Documentos | [ESPACIO](../manual/ESPACIO.md) · [drive-v1](../../apps/web/src/workspaces/drive-v1) |
| `apps/hojas` | Hojas | [HOJAS](../manual/HOJAS.md) · [hojas-v1](../../apps/web/src/workspaces/hojas-v1) · [hojas-tools.ts](../../apps/server/src/hojas-tools.ts) |
| `apps/drive` | Drive | [ESPACIO](../manual/ESPACIO.md) · [drive-v1](../../apps/web/src/workspaces/drive-v1) |
| `apps/pdf` | PDF | [ESPACIO](../manual/ESPACIO.md) · [drive-v1](../../apps/web/src/workspaces/drive-v1) |
| `apps/equipo` | Equipo | [team-v1](../../apps/web/src/workspaces/team-v1) · [10-EMPRESA](../manual/10-EMPRESA.md) |
| `apps/centro-de-mando` | Mando | [02-PRODUCTO](../manual/02-PRODUCTO.md) · [command-center-editorial](../../apps/web/src/workspaces/command-center-editorial) |
| `apps/compras` | Compras | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/gastos` | Gastos | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/inventario` | Inventario | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/contratos` | Contratos | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/personal` | Personal | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/analitica` | Analítica | [analytics-v1](../../apps/web/src/workspaces/analytics-v1) |
| `apps/archivos` | Archivos | [documents-explorer](../../apps/web/src/workspaces/documents-explorer) |
| `apps/formacion` | Formación | [formation-v4](../../apps/web/src/workspaces/formation-v4) · [tema 12 del mapa](MAPA.md#12-formación) |
| `apps/gaming` | Gaming | [gaming](gaming.md) · [world-studio-v1](../../apps/web/src/workspaces/world-studio-v1) |
| `apps/elia` | Elia | [ELIA](../manual/ELIA.md) · [elia-v1](../../apps/web/src/workspaces/elia-v1) |
| `apps/perfil` | Perfil | [ESPACIO](../manual/ESPACIO.md) · [perfil-v1](../../apps/web/src/workspaces/perfil-v1) |
| `apps/estudio` | Estudio | [ESTUDIO](../manual/ESTUDIO.md) · [business-command-studio](../../apps/web/src/workspaces/business-command-studio) |
| `apps/empresa` | Mi empresa | [10-EMPRESA](../manual/10-EMPRESA.md) · [company-v2](../../apps/web/src/workspaces/company-v2) · [knowledge-v1](../../apps/web/src/workspaces/knowledge-v1) |
| `apps/codigo` | Código | [agntia-code](agntia-code.md) · [code-v1](../../apps/web/src/workspaces/code-v1) |
| `apps/observabilidad` | Observar | [OBSERVABILIDAD](../manual/OBSERVABILIDAD.md) · [observability-v1](../../apps/web/src/workspaces/observability-v1) |
| `apps/ajustes` | Ajustes | [02-PRODUCTO](../manual/02-PRODUCTO.md) · [VOZ-PROPIA](../manual/VOZ-PROPIA.md) |
| `apps/facturas` | Facturas | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/tesoreria` | Tesorería | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/cobros` | Cobros | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/tienda` | Tienda | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/atencion` | Atención | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/posventa` | Posventa | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/portal` | Portal | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/diseno` | Diseño | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/redes` | Redes | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/objetivos` | Objetivos | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/seleccion` | Selección | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/automatizaciones` | Automático | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/procedimientos` | Procesos | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/mantenimiento` | Mantener | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/produccion` | Producción | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/cumplimiento` | Normas | [FICHAS](../manual/FICHAS.md) · [fichas.ts](../../packages/domain/src/fichas.ts) |
| `apps/modelos` | Las apps de modelos de IA | [MODELOS-CHAT](../manual/MODELOS-CHAT.md) · [modelos-v1](../../apps/web/src/workspaces/modelos-v1) |

## 4. Recetas

14 páginas.

| Página | Título | De dónde sale |
|---|---|---|
| `recetas/como-funcionan` | Qué es una receta y quién la aprueba | [08-RUNTIME](../manual/08-RUNTIME.md) · [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/guion-video-corto` | Guion de vídeo corto (Carla) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/preparar-reunion` | Preparar reunión (Marcos) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/resumir-reunion` | Resumir reunión (Marcos) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/follow-up-3-dias` | Oportunidades paradas (Marcos) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/agendar-discovery-call` | Agendar una primera llamada (LAIA) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/informe-de-avance` | Informe de avance (Pedro) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/revisar-gastos` | Revisar gastos (Antonio) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/calcular-presupuesto` | Calcular presupuesto (Antonio) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/preparar-factura` | Preparar factura (Antonio) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/recordar-pago-vencido` | Recordar un pago pendiente (Antonio) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/briefing-del-dia` | El resumen del día (LAIA) | [cargar-recetas.ts](../../scripts/cargar-recetas.ts) |
| `recetas/hoja-desde-el-chat` | Hacer una hoja hablando | [HOJAS](../manual/HOJAS.md) |
| `recetas/alarma` | Poner una alarma a un agente | [MODELOS](../manual/MODELOS.md#alarmas) |

## 5. El juego

9 páginas.

| Página | Título | De dónde sale |
|---|---|---|
| `juego/empezar` | Entrar y moverse | [GranMundo.tsx](../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx) |
| `juego/mapa` | El mapa y el teletransporte | [viaje.ts](../../apps/web/src/workspaces/world-studio-v1/live/viaje.ts) · [MapaCampus.tsx](../../apps/web/src/workspaces/world-studio-v1/live/campus/MapaCampus.tsx) |
| `juego/construir` | Construir tu mundo | [build-catalog.ts](../../apps/web/src/workspaces/world-studio-v1/live/build-catalog.ts) |
| `juego/campus` | El campus | [plano.ts](../../apps/web/src/workspaces/world-studio-v1/live/campus/plano.ts) |
| `juego/bosque` | El bosque de las dos orillas | [bosque](../pendientes/agntia-world-bosque.md) |
| `juego/criaturas` | Criaturas: montar y llamar | [criaturas-datos.ts](../../apps/web/src/workspaces/world-studio-v1/live/campus/criaturas-datos.ts) |
| `juego/rodaje` | Rodar una película | [RodajePanel.tsx](../../apps/web/src/workspaces/world-studio-v1/live/RodajePanel.tsx) |
| `juego/juntos` | Jugar dos móviles | [coop.ts](../../apps/web/src/workspaces/world-studio-v1/live/coop.ts) |
| `juego/nacar` | Nácar y Aérea | [nacar-aerea](../../juego/nacar-aerea) |

## 6. Tus datos

8 páginas.

| Página | Título | De dónde sale |
|---|---|---|
| `datos/donde-viven` | Dónde viven tus datos | [cuentas-y-empresas](cuentas-y-empresas.md) · [14-OPERACIONES](../manual/14-OPERACIONES.md) |
| `datos/quien-ve-que` | Quién ve qué | [cuentas-y-empresas](cuentas-y-empresas.md) |
| `datos/borrar-y-olvidar` | Borrar y olvidar | [olvido.ts](../../apps/server/src/olvido.ts) |
| `datos/memoria` | Qué recuerda un agente y cómo se corrige | [memoria-y-mente](memoria-y-mente.md) |
| `datos/aprobar` | Nada sale sin tu sí | [tema 3 del mapa](MAPA.md#3-nada-sale-sin-aprobación) |
| `datos/gasto` | Qué gasta y qué no | [MODELOS](../manual/MODELOS.md) |
| `datos/copias` | Copias de seguridad | [14-OPERACIONES](../manual/14-OPERACIONES.md) |
| `datos/ayuda` | Si algo falla | [14-OPERACIONES](../manual/14-OPERACIONES.md) |

## 7. Por dentro

14 páginas.

| Página | Título | De dónde sale |
|---|---|---|
| `dentro/en-un-dibujo` | Agntia en un dibujo | [03-ARQUITECTURA](../manual/03-ARQUITECTURA.md) |
| `dentro/kernel` | El kernel: quién da permiso | [07-KERNEL](../manual/07-KERNEL.md) |
| `dentro/runtime` | El runtime: quién lo hace | [08-RUNTIME](../manual/08-RUNTIME.md) |
| `dentro/cognicion` | Cognición: hablar y pensar | [09-COGNICION](../manual/09-COGNICION.md) |
| `dentro/bus` | El diario de lo que pasa | [bus-y-vigilancia](codigo/bus-y-vigilancia.md) |
| `dentro/grafo` | El grafo y la memoria | [memoria](codigo/memoria.md) |
| `dentro/capacidades` | Capacidades y paquetes | [11-CAPACIDADES](../manual/11-CAPACIDADES.md) |
| `dentro/conexiones` | Conexiones de fuera | [12-INTEGRACIONES](../manual/12-INTEGRACIONES.md) · [conexiones-de-fuera](conexiones-de-fuera.md) |
| `dentro/api` | La API | [13-API](../manual/13-API.md) |
| `dentro/repositorio` | El repositorio, carpeta a carpeta | [04-REPOSITORIO](../manual/04-REPOSITORIO.md) · [CODIGO](CODIGO.md) |
| `dentro/interruptores` | Interruptores | [06-CONFIGURACION](../manual/06-CONFIGURACION.md) |
| `dentro/publicar` | Del cambio a la app publicada | [14-OPERACIONES](../manual/14-OPERACIONES.md) |
| `dentro/pruebas` | Cómo se prueba | [pruebas](codigo/pruebas.md) |
| `dentro/que-falta` | Qué falta | [TERMINAR](../pendientes/TERMINAR.md) |
