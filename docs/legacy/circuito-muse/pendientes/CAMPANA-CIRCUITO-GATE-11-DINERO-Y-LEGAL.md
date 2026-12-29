# Gate 11 — Dinero y legal

Campaña: cerrar el circuito entero, continuación tras auditoría adversarial 2026-12-28.
Simulado. Regla: no perder nada, solo ganar; intervención grande = diagnóstico cruzado.
Cuándo: antes de cobrar o tratar datos de clientes.

## Diagnóstico

- Billing es buzón de webhooks: Stripe verificado pero el evento solo se guarda; sin checkout, portal, entitlements, series de factura, IGIC/IVA, Verifactu ni conciliación.
- RGPD no operativo: privacidad solo web/correo, sin DPA ni lista de subencargados (LLM, WhatsApp, voz), exportación y borrado de cuenta con cero código; olvido solo chat+memoria en conflicto con auditoría que conserva payload.
- Modelos gratuitos que aprenden de los datos: solo se excluye el correo.
- Auditoría sin ancla externa: quien controla el servidor controla la historia.

## Contrato

1. Dinero entero: checkout, portal, entitlements por empresa, factura fiscal con serie, IGIC/IVA y Verifactu según régimen, conciliación contra Stripe con receipt de efecto.
2. RGPD ejercitable: exportar todo, borrar cuenta con tombstone, DPA y subencargados publicados, retención declarada por tipo de dato; olvido y auditoría reconciliados por diseño, no por conflicto.
3. Datos de clientes solo a modelos que no aprenden de ellos, por contrato y por configuración verificada.
4. Auditoría con ancla externa periódica: hash de la cadena fuera de la máquina.

## Puertas que pueden fallar

- Test: cobrar, facturar, conciliar y reembolsar con recibos enlazados.
- Test: exportar y borrar una empresa ficticia entera, verificando que no queda dato personal y sí tombstone.
- Test: ningún payload de cliente llega a modelo que aprende.

Siguiente: Gate 12, operación y escala.
