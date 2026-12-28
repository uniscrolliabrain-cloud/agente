# Gate 12 — Operación y escala

Campaña: cerrar el circuito entero, continuación tras auditoría adversarial 2026-12-28.
Simulado. Regla: no perder nada, solo ganar; intervención grande = diagnóstico cruzado.
Cuándo: antes de la segunda empresa.

## Diagnóstico

- Coste LLM que no topa: dos contadores que no se suman, tarifa estimada única, voz/cara/STT fuera, cuota por owner disfrazada de empresa, fail-open si contar falla; 50 llamadas en paralelo pasan todas.
- Despliegue: compila en el servidor que sirve, reinicio total sin drenaje corta llamadas, salud superficial, rollback sin datos, antesala con claves reales, disco único sin alarma. Backup en caliente sin cifrar, incluye clave de sesiones, a cada arranque. Sin alarma externa.
- Worker: tick espera al lote entero, escaneo O(cola) con N+1, sin reparto por empresa. Cron en zona del navegador del owner; atraso >60 min = SOP no ejecutado sin registro.
- UI último metro: `lowConfidence`/`not_established` no llegan a pantalla; cola de incertidumbre sin superficie ni responsable.
- Reorden dentro de los gates 2-8: núcleo durable del 7 antes de 5 y 6; aprobación por riesgo del 4 después de 5+7; aprendizaje solo desde efectos confirmados. Criterios "cero fallbacks" se reescriben a "inalcanzable demostrado" según regla de no perder. Traducción y circuito se cruzan: Identity con locale, aprobar viendo en la lengua de quien aprueba.

## Contrato

1. Un solo contador de coste con reserva previa por empresa, todo incluido (LLM, voz, cara, STT), fail-closed.
2. Despliegue con drenaje, health-deep, rollback con datos, entornos sin claves reales en antesala.
3. Backup externo cifrado con hashes y restauración ensayada; alarma externa si el servidor muere.
4. Worker con backpressure y reparto justo por empresa; cron en zona de la empresa con registro de atrasos.
5. Superficies de incertidumbre e ignorancia visible con responsable nombrado.

## Puertas que pueden fallar

- Test: 50 llamadas paralelas contra el tope, ninguna pasa sin reserva.
- Test: desplegar durante una llamada sin cortarla; restaurar backup en limpio y el circuito responde.
- Test: matar el servidor y que suene la alarma externa.

## Cierre de la campaña ampliada

Gates 2-8 sincronizan la empresa de Alfonso. Gates 9-12 la convierten en infraestructura para empresas de otros: persona ajena, canal vendido, dinero cobrado, segunda empresa. En ese orden de necesidad, no de comodidad.
