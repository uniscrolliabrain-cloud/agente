> **ARCHIVO HISTÓRICO RETIRADO — NO IMPLEMENTAR.** Contiene formulaciones anteriores incompatibles o superadas. La [misión vigente](../README.md) gobierna el diseño.

> HISTÓRICO: acumulación anterior de instrucciones y propuestas, sustituida por ../README.md. No usar como mandato activo.

# AGNTES — Macrocampaña canónica
Estado: mandato inicial, no certificación. 2026-11-29.

## Mandato del fundador
Desarrollar actores empleados humanos y agénticos, perfiles profesionales, dominios, ontologías taxonomizadas y capacidades empresariales reales respetando el código existente. Prioridad: trabajar con empresas y generar ingresos. No completar por obligación las simulaciones ni los macroturnos históricos.

## Fuentes
- campaign/actors-fractal-consolidation (entrega histórica b4158e9a0bb85325267cbee5363b792944ca0ba8): docs/actors/MASTER-INTEGRATION-HANDOFF.md, docs/actors/fractal/, contratos y compiladores.
- campaign/actor-screen-data-audit: docs/actor-screen-data-audit/00-SUPERVISOR-REVIEW.md y 04-ATOMIC-CROSSWALK.md; conservar categorías y contratos, no exigir expansión de datasets.
- integration/viva-codex: docs/viva/consolidation/, README.md y readme_actual.md de main. Reconciliar HEAD y contratos antes de implementar.
- Conversación del fundador «Auditar agentes del repo», exportada 2026-11-29. Fuente de intención, no prueba de implementación.

## Separación
AGNTES desarrolla el contenido empresarial declarativo y sus bindings; VIVA gobierna compilación, autorización, ejecución, evidencia y representación. Slow propone, kernel valida y autoriza, runtime ejecuta, Fast comunica. No crear motores paralelos. Identidad, profesión, conocimiento, jerarquía y narrativa no conceden autoridad. Separar humanos autenticados de actores sintéticos. Aislar instancias y datos por tenant.

## Orden propuesto
1. Reconciliar contratos y fuentes existentes; matriz de reutilización con rutas, SHA, propietario y estado.
2. Identidades, arquetipos, instancias y asignaciones humanas/agénticas; resolver colisiones por identificador, no nombre.
3. Dominios, taxonomías, ontologías y léxico: conceptos compartidos, referencias explícitas, bindings nativos y revisiones.
4. Inventario de capacidades reales: declarada, implementada, registrada, instalada, autorizada, ejecutada; mapear SOPs, skills, pipelines y middleware existentes. No inventar capacidades.
5. Perfiles profesionales y conocimiento recuperable por Cognition/RAG existente, con procedencia y límites; no confundir K1–K5 con permisos.
6. Contratos informacionales de Hoy, Perfil, Inteligencia, Programación, Evolución y Universo; una entidad empresarial compartida, proyecciones por actor y autorización. No rediseñar UX.
7. Vertical comercial mínima: seleccionar con fundador un servicio vendible, conectar sus actores y dominios, probar turno→propuesta→autorización→SOP→efecto simulado→evidencia→vista. Después piloto real exclusivamente autorizado.
8. Ampliación incremental según necesidades de clientes.

## Fuera de ruta crítica
Calendarios sintéticos de 90 días, miles de registros, biografías exhaustivas, escenas inmersivas, completar 144 composiciones y los macroturnos históricos. Mantener como extensiones opcionales. Fixtures mínimos reproducibles para pruebas, claramente sintéticos.

## Gates
G0 fuentes y compatibilidad; G1 identidad y aislamiento; G2 ontologías y bindings; G3 capacidad ejecutable y autorización; G4 evidencia y representación; G5 aceptación comercial con aprobación del fundador. No declarar PASS sin ejecución. NO_GO operativo hasta certificación. Sin deploy, merge a main, credenciales reales ni efectos externos no autorizados.

## Continuidad
Esta rama parte de integration/viva-codex. No fusionar automáticamente las ramas fuente. Antes de escribir código, completar documentación de contratos, matriz de reutilización, patchsets y ledger. Coordinar superficies compartidas con VIVA. El backlog anterior de simulación no es mandato vigente. Este README es el punto de entrada inicial, no una auditoría exhaustiva ni una campaña terminada.

## Documentación vigente de ejecución
- [Audits](01-AUDIT-MANDATE.md)
- [Arquitectura transversal](02-ARCHITECTURE.md)
- [33 patchsets y siete macrofases](03-PATCHSETS.md)
- [Aceptación beta](04-BETA-ACCEPTANCE.md)

Aclaración posterior del fundador: el objetivo es cerrar la implementación estructural del runtime semideterminista, capaz de nutrirse de actividad real de dogfooding. Los 16 repos especializados se incorporan incrementalmente y sus verticales se construyen on demand. El UX real existente recibe tanto resultados agénticos como datos empresariales convencionales. No es obligatorio completar simulaciones ni instalar todos los repos antes de beta. Audits y patchsets son planes pendientes de ejecución y reconciliación, no certificación.

## Invariante de simplicidad — mandato posterior del fundador (prevalece sobre propuestas anteriores)
La procedencia de datos y capacidades (API, MCP, librería, código interno, repo) es un detalle de implementación, no una razón para crear infraestructura. Identificar entrada, contrato, operación, salida, destino y consumidores; reutilizar persistencia, autorización, bus, grafo, Cognition y UX existentes cuando corresponda. Una función tipada puede ser suficiente. No imponer frameworks de instalación, adaptadores universales, nuevos registros, catálogos de eventos o capas de abstracción sin una brecha concreta demostrada. No exigir que toda lectura o dato atraviese un LLM o genere un evento. Los patchsets P01–P33 son hipótesis revisables: eliminar, fusionar o marcar satisfecho lo que ya resuelva el código. Auditar para reducir trabajo, no para justificar nuevas capas. Prioridad: camino vertical mínimo real y reutilización de patrones nativos. No construir infraestructura anticipando integraciones hipotéticas.

## Cierre transversal — alcance definitivo del fundador
El trabajo histórico de actores descubre indirectamente la superficie funcional empresarial: empleados humanos y agénticos, 16 repos especializados, ontologías de Agntia Demo, taxonomías, cajones de infraestructura de código, 108 workspaces indicados por el fundador, capacidades posibles, SOPs y asignaciones a actores. Completar con APIs, librerías y dependencias cuando hagan falta. La cifra 108 requiere reconciliación con el inventario histórico de 106 superficies nominales; no asumir equivalencia ni inventar dos entradas.
El entregable central es una matriz de coherencia transversal: entidad/concepto → dominio/taxonomía → entrada y contrato nativo → persistencia/servicio → evento cuando corresponda → grafo/memoria/Cognition cuando corresponda → capacidad/SOP → asignación autorizada → destino UX. Registrar rutas y símbolos reales, consumidores, estado y brecha concreta. No crear una tabla de runtime nueva por el mero hecho de documentar la matriz. No exigir todas las combinaciones ni implementar todas las capacidades potenciales. Auditar los cajones existentes y completar únicamente los huecos estructurales que impidan incorporar verticales reales bajo demanda. Una entidad compartida, múltiples consumidores autorizados. La actividad real del dogfooding nutre el sistema; simulación mínima para pruebas. Los 33 patchsets previos se reducen o eliminan según evidencia. El cierre de AGNTES es estructural, no exhaustividad funcional ni certificación automática de producción.

## Límite cognitivo de AGNTES — mandato del fundador
AGNTES no desarrolla exhaustivamente RAG, semántica de cards, learning ni optimización cognitiva. Preservar y comprender infraestructura existente; comprobar únicamente conexiones necesarias para cierre estructural. La utilidad de cards, patrones de recuperación y aprendizaje se descubrirá con actividad empresarial real después de AGNTES. Sí preparar formación profesional inicial de actores: identidad, rol, responsabilidades, objetivos, dominios, taxonomías, conocimiento documental/RAG básico, prompts contextualizados, capacidades y SOPs asignables, relaciones y workspaces. Reutilizar perfiles históricos revisados y mecanismos nativos; no confundir asignación descriptiva con autorización. P21 queda limitado a wiring y conocimiento profesional inicial; mejoras avanzadas pasan a backlog posterior. No crear corpus sintético masivo ni nuevos motores cognitivos.

## Mandato posterior del fundador — representación canónica
UI Lab está muerto como superficie activa. La representación ya está desplegada en apps/web, según el fundador. Usar apps/web como referencia canónica de componentes, navegación, branding y wiring UX. No migrar ni reconstruir desde UI Lab; consultar legacy solo si se solicita expresamente. Verificar el commit y la configuración de despliegue reales antes de afirmar paridad con producción. FRACTAL define alcance funcional, VIVA infraestructura técnica. Este mandato prevalece sobre cualquier referencia anterior a UI Lab como fuente activa.

## Continuidad arquitectónica — mandato del fundador
AGNTES continúa Trans00–07, Cognition V2 y VIVA; no redefine sus invariantes. FRACTAL y auditorías de actores descubren alcance profesional y empresarial, no sustituyen arquitectura transversal. Agntia Demo aporta conceptos de negocio, 16 repos amplían capacidades bajo demanda, apps/web es UX activa. Cada patchset debe reconciliar conjuntamente decisiones Trans, contratos Cognition, implementación VIVA, alcance FRACTAL y consumidores reales. No continuar auditorías aisladas que pierdan esta continuidad. Recuperar Trans07 aún no localizado y comprobar divergencia de ramas antes de cerrar matriz. No repetir infraestructura ni expandir simulación/RAG avanzado. Objetivo: cierre estructural del runtime y camino a dogfooding real.

## Mandato rector posterior — objetivos holísticos de AGNTES
Prevalece sobre los órdenes de auditoría anteriores. Diseñar desde el funcionamiento holístico deseado y los goals de producto hacia el código necesario, no desde inventarios de archivos hacia una arquitectura nueva. Terminar agentes y empleados humanos, organización y relaciones, capacidades humanas y agénticas, seis espacios profesionales, dominios, ontologías taxonomizadas, runtime determinista, capacidades, SOPs, skills, pipelines y boilerplates; definir wiring transversal, verticales necesarios en los 16 repos hijos, RAG profesional inicial y prompts por rol, representación en las cuatro megaapps de 18 workspaces y 34 workspaces empresariales adicionales de apps/web, y compilación empresarial. Trans00–07, Cognition V2 y VIVA son restricciones y recursos técnicos para materializar estos objetivos sin distorsionar ni repetir contratos. FRACTAL y auditorías de actores aportan alcance y material profesional. Auditar únicamente para resolver decisiones concretas de implementación. Entregable siguiente: mapa holístico de objetivos, recorridos, dependencias y patchsets por resultado funcional; contrastar cada uno con código nativo antes de escribir. No exigir simulación masiva, RAG avanzado ni implementar todas las capacidades hipotéticas; verticales bajo demanda y dogfooding real. No considerar la reconciliación documental como cierre del producto.
