# Campañas de AgntiaPro — índice

Rama documental: `Muse`. Documentos de diseño y ejecución; no implican cambios de código ni autorización de despliegue.

## Circuito operativo
- `CAMPANA-CERRAR-EL-CIRCUITO.md`: mapa, invariantes y orden real de dependencias.
- `CAMPANA-CIRCUITO-REGLA-NO-PERDER.md`: política de preservación y clasificación de cambios.
- `CAMPANA-CIRCUITO-GATE-2-IDENTIDAD.md`
- `CAMPANA-CIRCUITO-GATE-3-ATRIBUCION.md`
- `CAMPANA-CIRCUITO-GATE-4-SLOW-SOPS.md`
- `CAMPANA-CIRCUITO-GATE-5-RECEIPT-EFECTO.md`
- `CAMPANA-CIRCUITO-GATE-6-PUENTE-MEMORIAS.md`
- `CAMPANA-CIRCUITO-GATE-7-BUS-DURABLE.md`
- `CAMPANA-CIRCUITO-GATE-8-CAIDA-Y-ENCARGO.md`
- `CAMPANA-CIRCUITO-GATE-9-EMPRESA-REAL.md`
- `CAMPANA-CIRCUITO-GATE-10-CANAL-REAL.md`
- `CAMPANA-CIRCUITO-GATE-11-DINERO-Y-LEGAL.md`
- `CAMPANA-CIRCUITO-GATE-12-OPERACION-Y-ESCALA.md`
- `HANDOFF-FREEBUF-EJECUCION-CIRCUITO.md`: encargo operativo completo.

Orden de implementación: identidad → atribución → Gate 7A (base durable) → propuesta SOP → receipt de efecto → Gate 7B → puente de memorias → pruebas integrales. Los números de gate no sustituyen las dependencias.

## Internacionalización
- `TRADUCCION-AGNtiAPRO-PLAN-MUSE.md`: arquitectura y alcance corregidos.
- `TRADUCCION-CAMPANA-MACROTURNOS-MUSE.md`: macroturnos y puertas.
- `TRADUCCION-ENCARGO-PARA-CLAUDE-MUSE.md`: handoff de internacionalización.
- `TRADUCCION-MACROTURNO-2-WEB-MUSE.md` a `TRADUCCION-MACROTURNO-6-CADENA-LENGUAS-MUSE.md`: auditorías por zona.

## Reglas comunes
- Muse documenta; Freebuf ejecuta solo tras decisión de Alfonso.
- No tocar `main`, no desplegar, no borrar ni migrar datos sin autorización.
- Todo hallazgo debe revalidarse contra el commit de ejecución.
- Separar código existente, wiring, montaje en runtime y pruebas.
