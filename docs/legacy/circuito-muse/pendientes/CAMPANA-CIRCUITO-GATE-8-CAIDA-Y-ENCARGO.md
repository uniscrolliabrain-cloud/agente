# Gate 8 — Pruebas de caída y encargo final

Campaña: cerrar el circuito entero. Simulado, nada construido. 2026-12-28.
Regla: el repo no pierde nada, solo gana. Terminar y recablear; intervención grande = diagnóstico para auditoría cruzada por varias IA de frontera.

## Diagnóstico

- 762 archivos de test, ~2.850 bloques, suite en verde con los huecos dentro: ningún test de caída commit→consumo, receipt de efecto, memoria cruzada, fallback de tenant en consumidores ni reconciliación de alarma. E2E de nombre.
- Garantías reales ya probadas: replay durable, aislamiento tenant, examen de memoria en un camino, receipt→memoria privada, alarma avisa corte. La base de pruebas existe; falta probar el circuito, no las piezas.
- Backup en el mismo disco, sin hashes ni copia externa: si la máquina muere, muere la empresa y su memoria.

## Las pruebas que cierran la campaña

Cada una mata el proceso en el peor sitio y exige verdad al volver. Si una falla, el gate correspondiente no está cerrado, diga lo que diga su test unitario.

1. **Circuito entero bajo caída.** Conversación → propuesta SOP (Gate 4) → aprobación viendo → ejecución → caída tras el efecto → vuelta: receipt de efecto o unknown en cola (Gate 5), memoria probada o marcada (Gate 6), ningún duplicado (Gate 7).
2. **Identidad.** Cada entrada sin identidad rechaza con error tipado y cero escrituras (Gate 2); grep de CI sin fallbacks.
3. **Delegación.** "Laia pide a Juan que llame mañana": propuesta atribuida con asignado y fecha; Juan despierta con el encargo en su memoria (Gates 3 y 6).
4. **Memoria cruzada.** Juan actualiza una ficha; Laia días después recupera qué, quién y desde qué valor, sin hablar con Juan (Gate 6).
5. **Bus.** 1.000 eventos acumulados, caída, replay completo exactamente una vez; purga con hueco detectado (Gate 7).
6. **Incertidumbre.** Conector que no responde: unknown en cola visible, conversación responde "no lo sé" con causa, cero reintentos a ciegas (Gate 5).
7. **Olvido.** Olvidar a una persona elimina sus hechos de las tres memorias, el puente y el bus deja tombstone (Gates 6 y 7).
8. **Backup.** Copia fuera de la máquina con hashes verificados y restauración ensayada: restaurar en limpio y el circuito responde.

## Diagnósticos para auditoría cruzada

Quedan escritos, no decididos por una sola IA:

- Reconciliador de proveedores para efectos unknown (Gate 5).
- Unificación física de almacenes de memoria (Gate 6).
- Retirada de fallbacks de identidad y aprobación v1 ya inalcanzables (Gates 2 y 4).
- Cambio de almacén o modelo de entrega del bus (Gate 7).
- Migraciones versionadas frente a DDL idempotente sobre `records` jsonb.
- Hojas desde el chat: verificar que sus tools pasan por la puerta del kernel y no escriben directo.

## Encargo final para el agente que construye

Orden obligatorio, un gate cada vez, enseñando resultado antes del siguiente:

1. Gate 2 identidad → 2. Gate 3 atribución → 3. Gate 4 Slow SOPs → 4. Gate 5 receipt de efecto → 5. Gate 6 puente de memorias → 6. Gate 7 bus durable → 7. Gate 8 pruebas de caída y backup externo.

Reglas del encargo:
- Nada se acorta ni se cambia: terminar lo interminado y recablear. El repo solo gana.
- Cada gate cierra con su prueba de caída en verde, no con su test unitario.
- Intervención grande = parar y dejar diagnóstico para auditoría cruzada.
- Agntia Code y Gonzo/juego en su registro; no forzarlos al molde.
- Fast son personalidades que recuerdan; el runtime con pasos de Slow hace el trabajo. Ningún diseño que convierta a Fast en ejecutor autónomo.
- Alfonso aprueba viendo lo externo, el dinero y el borrado; el kernel dispone el resto por riesgo.

## Criterio de cierre de la campaña

El circuito conversación → propuesta → autorización → ejecución → efecto probado → evento consumido → memoria → recuperación por otro actor sobrevive a caídas en cada tramo, con identidad cierta, atribución completa y verdad honesta cuando no se sabe. Entonces, y solo entonces, está cerrado todo.
