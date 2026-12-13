# B32-AG05 — Authority Gate

Implementación parcial, no certificación. Base asignada 25d5cf5673161941278c7a62c391652e1790cdd2.

- e897fe900f85ed53ad58e69836b9e7f0ddf12854: gate.ts, CAS c99122b231e88b79f4941017ca297ae5d907e69c -> 1908c38e0def3c88ed52f752e6c96175037fd19c.
- 67d76bc42e5da42ececaec34c5b9cacdf9d4b1f8: policy.ts, CAS 98f448a9f50d7433492dfa5fb74fdbb7e759f7e8 -> 0a89d09666d2839e52b06c6290a674a34a873f02.

Tenant antes del almacenamiento, binding de proponente humano/Slow, replay con principal y membresía, conflicto de propuesta persistida, digest ligado a solicitud y principal, revalidación de objetivo completo, input, rol, trigger, hash y expiración. Rechazo condicionado a CAS de review y release condicionado a CAS de decisión. Política deniega riesgo desconocido y reglas ajenas. Defaults conservados.

Solo API: tests y typecheck no ejecutados. Leídos README y AG5 B32, README/ADDENDUM/ARQUEOLOGIA/PROPIEDAD y misión AG3 MT01/02 B31; informes BIO individuales no contrastados. Validar compatibilidad del contexto Slow y replay system (puede denegar si actor no es principal); revisiones antiguas requieren nueva propuesta. Carrera de admisión directa antes de persistir decisión y recuperación tras crash entre CAS/release pendientes; requieren coordinación AG4/AG6, transacción o reconciliación durable. Runtime debe revalidar autoridad, generación de conexión y consentimiento antes del efecto externo; wiring reservado, no se modifica contrato compartido. No merge ni despliegue.
