# Gate 11 — Dinero, privacidad y cumplimiento aplicable

Campaña: extensión del circuito. Simulación documental en `Muse`; nada construido.
Se activa según operaciones reales: cobrar, facturar, tratar datos de terceros, usar proveedores o prestar servicios. No asumir un lanzamiento comercial ni una jurisdicción fiscal sin verificación.

## Diagnóstico a revalidar

La auditoría señaló Stripe como receptor de webhooks sin ciclo de billing completo, ausencia de conciliación y documentación operativa de privacidad/subencargados, así como conflicto entre olvido y auditoría. Cada punto requiere verificación actual y análisis jurídico/fiscal competente.

## Contrato

1. **Dinero:** si se activa cobro, verificar checkout, portal, entitlements, factura, impuestos aplicables, conciliación, reembolso y receipts. No asumir IGIC/IVA, Verifactu ni régimen concreto sin determinar entidad, territorio y obligación vigente.
2. **Privacidad:** inventario de datos, finalidad, base jurídica, retención, exportación, rectificación, supresión y contratos de encargado/subencargados. Los flujos de olvido y auditoría se diseñan juntos.
3. **Modelos/proveedores:** verificar términos y configuración real de retención/entrenamiento antes de enviar datos. No basarse en etiquetas “free” o “enterprise”.
4. **Auditoría:** proteger integridad y trazabilidad con controles proporcionales; cualquier ancla externa debe minimizar datos personales.
5. **Seguridad:** secretos y claves nunca aparecen en logs, prompts, informes ni documentación. Incidentes siguen procedimiento de respuesta.
6. Las decisiones legales/fiscales requieren revisión profesional; los tests técnicos no sustituyen cumplimiento.

## Puertas

- Si hay cobros, probar ciclo completo con entorno sandbox y conciliación.
- Exportar/suprimir datos de prueba y verificar política de retención/tombstones.
- Confirmar qué datos salen a cada proveedor y bajo qué contrato/configuración.
- Ningún dato personal se conserva en tombstones más allá de lo permitido.
