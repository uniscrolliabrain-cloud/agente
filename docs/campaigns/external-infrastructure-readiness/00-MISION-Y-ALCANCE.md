# Preparación de infraestructura externa y conectores

Base revisada `761686a8`. Rama `campaign/external-infrastructure-readiness`. Fecha 2026-12-10.

La campaña verifica la frontera entre AgntiaPro y proveedores externos. La evidencia se registra por operación,
cuenta o entorno y método. Una respuesta de catálogo permite afirmar acceso al catálogo. Un envío, un cobro,
una publicación o una sesión de medios necesitan su propia prueba autorizada y controles del producto.

Slow propone → Kernel autoriza → Runtime ejecuta → Fast comunica. Los adaptadores reciben entradas tipadas
después de la autorización. La propuesta, el binding, las políticas, la idempotencia y el recibo pertenecen al
circuito existente. El tenant sale del contexto autenticado y los recursos del proveedor se resuelven desde
bindings verificados de esa empresa.

Los cinco carriles publicados competen al core. AG1 es autoridad, AG2 cognición, AG3 capacidades, AG4 empresa
y AG5 superficies. Se consultó `plano/reparto-5-agentes` y las puntas de los carriles. Las referencias en esta
campaña usan el código integrado en la base indicada. Los puntos pendientes conservan su propietario A/B.

La evidencia viva combina nombres de Doppler, referencias de código, catálogos, lecturas de metadatos y una
muestra sintética acotada de IA. Los informes nunca incluyen DSN, tokens, configuraciones de OAuth, datos de
cuentas, identificadores privados derivados de secretos ni respuestas completas de proveedores.

El precedente de Supabase quedó integrado en `761686a8` con [CI de main verde][mt02]. Confirmar el rol productivo
y decidir la activación RLS siguen siendo decisiones de infraestructura. Se conservaron los límites del MT-02.

- [Inventario de Doppler](01-INVENTARIO-DOPPLER.md).
- [Datos estructurados](inventario.json).
- [Comunicaciones y Resend](05-COMUNICACIONES.md).
- [Composio y MCP](08-COMPOSIO-MCP.md).
- [Matriz y estados](15-MATRIZ-CERTIFICACION.md).
- [Handoff para agentes](16-HANDOFF-AGENTES.md).
- [Bitácora](BITACORA.md).

[mt02]: https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48654235798
