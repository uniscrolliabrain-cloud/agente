# MT15 · Handoff para agentes

Base `761686a8`. [Rama acumulativa](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/external-infrastructure-readiness).
El [inventario JSON](inventario.json) enlaza 123 integraciones con estado, operación, referencias, ámbitos y
credenciales observadas. [Matriz legible](15-MATRIZ-CERTIFICACION.md). Cada estado se limita a su evidencia.
El acceso actual cubre 75 de 75 nombres visibles en 1 de 5 configuraciones solicitadas.

## Prioridad de continuidad

| Responsable | Evidencia y siguiente punto |
| --- | --- |
| B08/A06/A18 · correo | `RESEND_API_KEY` lee dominios. Reusar `ResendClient`, conseguir `EMAIL_FROM` y probar un destino autorizado. DMARC pendiente. |
| B08 · WhatsApp | Reusar cliente Meta, aprobaciones y webhook actuales. WABA/BUSINESS BLOCKED y número EXPIRED. Confirmar entorno de prueba y binding sin efectuar envío. |
| B06/A08/B08 · Composio/MCP | Sonda v3 preparada; token 401. Confirmar proyecto. Binding por empresa antes de inventariar acciones entregables. |
| A15 · voz | ElevenLabs voz legible, Anam catálogo legible y avatar configurado por corregir/verificar. Vapi tiene catálogo. Reusar `AvatarProviderPort` y `SharedFastVoicePort`. |
| AG2/B02/B09 · IA y Code | Gemini embedding verificado. Seleccionar perfiles confirmados. OpenRouter 401, OpenAI 429, Anthropic 400 en prueba funcional, Groq SSE sin texto final. |
| B08 · Workspace | Lecturas de Gmail, Calendar, Drive, Meet y People verificadas. Usar OAuth por conexión, no el grant de diagnóstico. Conseguir fixtures Docs/Sheets/Slides. |
| B09/B10 · infraestructura | Verificar rollback por proyecto y scopes menores. Supabase necesita rol efectivo y políticas de registros; seguir MT-02. |
| AG4/AG5 · espacios | Elegir integraciones desde el [manifiesto](../../../packages/workspaces/MANIFEST.yaml) y usar A18 para escrituras. |
| Repos hijos · multimedia | Aplicar C8, validar presupuesto y procedencia por archivo con fixture sintético. |

## Trabajo reproducible sin credenciales

- Leer en orden las fichas del proveedor, el código del adaptador, C1/C4/C5/C8 y el enlace oficial.
- Ejecutar `pnpm infra:readiness:test` para comprobar los nombres, selección de cuenta, ausencia de
  efectos y sanitización. Ejecutar `pnpm test:arquitectura` al modificar fronteras.
- Robustecer fixtures de respuestas, campos mínimos, errores, timeout, caché tenant, revocación y
  recepción verificada. Un test local acredita contratos y denegaciones.
- Mantener las variables como nombres declarativos. Pedir al operador un recurso sintético y un entorno
  autorizado para verificar API de lectura o sandbox. Los valores quedan en custodia del entorno.
- Solo para quien tenga sesión autorizada, el diagnóstico permite `--probe --only=anam,composio,resend`.
  La salida contiene estados. Una comprobación posterior registra endpoint, fecha, entorno, scope y resultado.
- No ejecutar escritura, transacción, publicación, sesión de medios ni despliegue bajo la autorización
  de estas lecturas. El paso futuro lleva su propio principal, aprobación, cuota y recibo.

Las operaciones y rutas de conexión se detallan en [Contratos](12-CONTRATOS-DE-CONECTORES.md). El historial
de qué se probó y qué bloqueó queda en [Bitácora](BITACORA.md).
