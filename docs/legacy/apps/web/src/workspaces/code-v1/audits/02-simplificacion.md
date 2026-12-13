# Auditoría 02 — Decisiones de simplificación

Fuente: funciones Home–Journal en CodeApp.tsx, rama campaign/code-ux-redesign. Propuestas de presentación, no eliminación de capacidades. Datos históricos de fixtures no representan estado actual.

| Workspace | Conservar | Retirar de superficie principal | Nueva composición |
|---|---|---|---|
| estudio | Composer, proyectos recientes, actividad | Cuatro KPIs y segundo composer | Chat nuevo; recientes bajo demanda |
| proyectos | Nombre, estado y metadatos de proyecto | Tarjetas repetidas y tarjeta nueva | Lista amplia; una acción crear simulada |
| chats | Historial y contexto de repo | Panel privado iframe y tarjetas duplicadas | Historial del shell; contexto plegable; sin iframe |
| agente | Sesión y cambios | Acciones sin handler y panel vacío repetido | Estado, actividad cronológica y detalle diff |
| editor | Selector de archivo y contenido | Chrome ornamental | Editor amplio, selector lateral plegable |
| terminal | Consola e historial local; comandos declarados | Tres porcentajes binarios de estado | Consola simulada y comandos bajo demanda |
| repositorios | Inventario, conexión y actividad | Paneles separados de conexión y actividad | Tabla/lista; conexión en cabecera, actividad en detalle |
| ramas | Ramas y ausencia de PR | Tabs sin comportamiento y acciones ficticias | Tabs funcionales locales y estado vacío único |
| revisiones | Cambios y comprobaciones | Progreso 100% fijo y acciones aprobar ficticias | Detalle de revisión; evidencias declaradas |
| despliegues | Historial y proveedores | Paneles vacíos Vercel/Cloudflare | Estado único, historial y proveedores plegables |
| infraestructura | Recursos y almacén declarado | Tarjetas por proveedor repetidas | Inventario agrupado y detalle |
| dominios | Hosts, DNS, certificados | Tabla DNS con fila guion y vacío duplicado | Hosts primero; DNS y certificados en detalle |
| datos | Almacén y repos con persistencia | Acción ejecutar consulta sin backend | Inventario; ejemplo SQL plegable no ejecutable |
| entornos | Nombres de variables, entorno | Buenas prácticas y últimos cambios duplicando nombres | Selector local, tabla nombres, ayuda plegable |
| pruebas | Recuentos declarados y suites | Barras fijas y ejecutar todas sin runner | Tabla evidencia, estado sin runner |
| observabilidad | Flujo sintético de verificación | Gráfico fijo y salud UI Lab irrelevante | Cronología de eventos ejemplo, sin métricas reales |
| academia | Rutas y contenidos | Tarjetas de rutas repetidas | Biblioteca con categorías y detalle |
| bitacora | Entradas, decisiones abiertas | Resumen qué ha cambiado duplicado | Cronología y filtro decisiones |

## Reglas de implementación
- Una cabecera, una superficie principal, acciones secundarias contextuales. No imponer una tarjeta por bloque.
- Mantener navegación a las 18 vistas; escritorio con rail plegable, móvil drawer.
- No inventar métricas, permisos, conexión ni resultados. Acciones de infraestructura deshabilitadas o etiquetadas como simulación; interacciones locales reales (filtro, selección, expandir).
- Preservar el código legacy como referencia; no tocar backend ni otras metaapps.
- Validación visual pendiente: 390, 768, 1440 px; comprobar overflow, foco, contraste y navegación.
