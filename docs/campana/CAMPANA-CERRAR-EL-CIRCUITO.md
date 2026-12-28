# Campaña: cerrar el circuito operativo sin perder patrimonio

Fecha de revisión: 2026-12-28. Rama de trabajo: `Muse`. Estado: **documentación de ejecución; no autoriza cambios de código ni despliegue**.

## Objetivo verificable

Cerrar y demostrar el recorrido:

`entrada → identidad → contexto/causa → propuesta (SOP o capability) → decisión del Kernel → ejecución Runtime → receipt de efecto → evento durable → proyección de memoria → recuperación autorizada por otro actor`.

No basta con que cada pieza exista. Debe demostrarse que las piezas están conectadas, que la evidencia conserva su procedencia y que una caída no transforma incertidumbre en éxito ni duplica efectos.

## Hallazgo rector

La auditoría inicial identificó cuatro cortes centrales: identidad fabricada en caminos heredados, catálogo de Slow que excluye SOP, aceptación confundida con efecto y memorias/proyecciones no conectadas. La relectura del código obliga a una precisión adicional: **ya existen mecanismos durables y proyectores cognitivos**. La campaña debe inventariar y reutilizar lo que está montado antes de proponer infraestructura nueva.

## Mapa de gates y dependencias

Los números identifican documentos y no imponen por sí solos el orden de ejecución. Gate 1 es este mapa; Gates 2–8 cierran el circuito propio; Gates 9–12 son endurecimiento/productización y solo se activan cuando el objetivo empresarial lo requiera.

| Gate | Alcance | Dependencia real |
|---|---|---|
| 1 | Mapa, invariantes y orden | — |
| 2 | Identidad fail-closed | 1 |
| 3 | Atribución y causalidad | 2 |
| 4 | Slow propone SOPs sin ejecutar | 2–3 |
| 5 | Receipt de efecto | 2–4 y base durable del 7 |
| 6 | Puente/proyecciones de memoria | 2–5 y 7 |
| 7 | Bus durable: inventario, checkpoint, replay, idempotencia | 2–3; **base antes de 5 y 6** |
| 8 | Pruebas adversariales de circuito y restauración | 2–7 |
| 9 | Empresa real, seguridad y límites de tenant | 8; alcance según modelo operativo |
| 10 | Canales externos (correo/WhatsApp/voz) | 5, 7, 8 y 9 |
| 11 | Dinero, cumplimiento y privacidad | 8–10 según capacidad activada |
| 12 | Operación, coste, despliegue y escala | 5–11 según capacidad activada |

### Orden de ejecución recomendado

1. Gate 2: identidad.
2. Gate 3: causa y atribución.
3. Gate 7A: inventario de consumidores y garantías durables; completar solo los huecos probados. Esta base va antes de receipts y memorias.
4. Gate 4: catálogo/propuesta SOP, manteniendo la política de aprobación actual y conservadora.
5. Gate 5: receipt de efecto enlazado a decisión y evidencia.
6. Gate 7B: conectar publicación/consumo de receipts al mecanismo durable ya existente y cerrar huecos detectados.
7. Gate 6: proyecciones y recuperación autorizada de memorias.
8. Gate 8: pruebas integrales bajo caída.
9. Gates 9–12: solo tras decisión explícita de alcance. No bloquean el circuito interno si no se activa la correspondiente capacidad comercial.

La política de aprobación por riesgo no se adelanta: se estudia después de disponer de evidencia de ejecución y recuperación (Gates 5 y 7). Hasta entonces se conserva el comportamiento humano actual para propuestas Slow; no se relaja autorización.

## Invariantes no negociables

- **Slow propone; Kernel dispone/autoriza; Runtime ejecuta; Fast comunica.** Fast/personas no obtienen credenciales, permisos, escritura de grafo ni ejecución autónoma.
- Identidad, tenant, actor, persona, rol y destinatario son conceptos distintos. Ninguno se inventa para rellenar un hueco.
- Una propuesta no es una decisión; una decisión no es ejecución; aceptación no es efecto; efecto no es consumo; consumo no es memoria.
- Confirmado exige evidencia positiva del ejecutor o proveedor. Sin ella: `unknown`.
- El bus durable existente y los proyectores existentes son primera opción. No duplicar outbox, inbox, cursor, lease ni replay sin demostrar que el mecanismo actual no sirve.
- Memorias privadas, compartidas, empresariales, profesionales, Code, juego y Elia conservan sus límites. No existe permiso implícito por ser “otro agente”.
- No se garantiza “exactly once” para efectos externos no idempotentes. Se diseña entrega al menos una vez + idempotencia/reconciliación para lograr efecto efectivo único donde el proveedor lo permita.
- Agntia Code y Gonzo/juego conservan registros y dominios separados; solo cruces explícitamente autorizados.

## Método obligatorio de cada gate

Cada gate debe entregar antes de tocar código:
1. Estado de rama/commit inspeccionado y fecha.
2. Inventario de rutas, constructores, workers, consumidores, emisores y tests relevantes.
3. Matriz **existente / montado / llamado / probado / hueco**. “Existe” no significa “está conectado”.
4. Evidencia con archivo, símbolo y líneas actuales; no copiar números de línea de auditorías antiguas sin revalidarlos.
5. Cambio mínimo propuesto: terminar, adaptar o recablear. Si implica rediseño, migración destructiva o nueva fuente de verdad, detenerse y elevar diagnóstico.
6. Tests que deben pasar y tests de fallo/caída que deben fallar antes del cambio.
7. Datos, contratos y comportamientos que se preservan.
8. Riesgos, rollback y observabilidad.

## Regla de ejecución

Esta carpeta es especificación. Freebuf ejecuta en una rama de trabajo acordada, un gate cada vez, con pruebas y diff revisable. No tocar `main`, no desplegar, no borrar fallbacks ni datos, no migrar registros ambiguos y no activar políticas nuevas sin aprobación explícita de Alfonso.

**Gate 1 queda actualizado.** El siguiente paso de ejecución es Gate 2, pero el inventario durable del Gate 7 debe prepararse antes de implementar los receipts del Gate 5 y el puente del Gate 6.
