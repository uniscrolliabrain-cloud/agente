# MT10 · Finanzas, inversión y datos externos

| Proveedor | Alcance observado | Conexión futura |
| --- | --- | --- |
| Coinbase | Tipos USD públicos 200. | API de solo lectura y cuenta de prueba para cartera. Confirmar licencia de datos. |
| Binance | Hora HTTP 200 en endpoint oficial de datos públicos. | API read-only y restricción por IP. Región, cartera y sandbox permanecen sin validar. |
| Stripe | Solo adaptador de código y webhook existente. | Clave restringida de test mode y firma de eventos por entorno; certificar lectura y separarla de efectos. |
| eToro | Sin credencial ni permisos privados verificados. | Comprobar acceso oficial con el propietario de cuenta. Usar enlace externo mientras esté pendiente. |
| Sego Finance | Sin API oficial autorizada verificada. | Mantener enlace externo y pedir documentación/permiso al proveedor. |
| Alpha Vantage, FRED y otras fuentes | Candidatos de series bursátiles y económicas. | Comprobar licencia, cuota, costes, retraso y política de redistribución. |

Una consulta pública no prueba cuentas, posiciones, balances privados, permisos de trading, transacciones
ni custodia. El binding de cuenta de lectura se revisa por tenant; una política de acceso conserva trazabilidad
de la orden o consulta. Esta campaña solo llamó endpoints públicos y reutilizó evidencia del adaptador local.

[Coinbase CDP](https://docs.cdp.coinbase.com/) · [Binance Spot API](https://developers.binance.com/docs/binance-spot-api-docs/rest-api) ·
[Stripe test mode](https://docs.stripe.com/test-mode)
