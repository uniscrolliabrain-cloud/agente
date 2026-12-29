# Encargo para Freebuff o Codex

**No empieces sin el «sí» de Alfonso a la campaña.** Este documento explica cómo; no autoriza.

## Lee esto, en este orden

1. `AGENTS.md`, en la raíz.
2. [Auditoría](AUDITORIA-ESTADO-REAL.md): los hallazgos H01 a H20.
3. [Campaña](CAMPANA-INTEGRACION.md): solo tu gate y sus dependencias.
4. [Plan de pruebas](PLAN-DE-PRUEBAS.md): la fila de tu gate.

## Prohibido

- Modificar `main` o `Muse`, abrir una petición de unión o fusionar sin un «sí» para ese gate.
- Desplegar, tocar producción, cambiar variables, claves o servicios.
- Cargar procedimientos en producción o encender agentes.
- Migraciones que borren o reescriban. Borrar almacenes, eventos, memorias, rutas antiguas, ramas o datos.
- Cambiar quién autoriza. Dar claves, herramientas o permisos directos a los avatares.
- Cambiar el diseño sin capturas y un «sí». Cambiar la identidad de Elia.
- Gastar en modelos, imágenes, vídeo o mensajes.
- Escribir claves, direcciones internas o datos de personas: el repositorio es público.
- Forzar una rama, aplastar commits, desactivar pruebas o cambiarlas solo para que pasen.
- Decir que funciona porque existe el tipo o la interfaz. Prometer «exactamente una vez».

## Cada gate, paso a paso

1. **Base.** Actualiza `main` y anota su commit. Si ha tocado los archivos de tu gate desde `e32b578a1`, explica la diferencia antes de seguir.
2. **Rama.** `integracion/int-XX-nombre`, desde ese `main` y en una carpeta de trabajo aparte.
3. **Prueba que falla.** Escríbela desde la sonda o la fila del plan y guarda la salida.
4. **Trozos de Freebuff.** Solo los de tu gate, según la [matriz](MATRIZ-COMPATIBILIDAD.md). Cita `569627dc5` en el mensaje. No unas su rama entera.
5. **Cambio mínimo.** Reusa el símbolo nombrado en el gate. Si crees que hace falta otro bus, almacén, memoria o recibo, **para y pregunta**.
6. **Comprueba.** Las pruebas del gate, las 12 de Freebuff que apliquen, tipos, estilo y la batería completa. PostgreSQL si tocas almacén, bus, proyectores o aislamiento.
7. **Entrega.** Sube solo tu rama, con el parte de abajo. Espera.

## Para y pregunta si…

- Una prueba de `main` falla y no sabes por qué.
- Necesitas tocar datos, un contrato compartido o algo fuera de los archivos del gate.
- Encuentras una llamada sin empresa y no sabes de quién es. No pongas un valor por defecto.
- El código no coincide con lo que dice la auditoría. Manda el código: anótalo.

## Parte de entrega

```md
## INT-XX
- Base: <commit de main> · Rama: <nombre> · Commit: <commit>
- Traído de Freebuff: <archivos y trozos>
- Cambiado: <archivo: símbolo — qué y por qué>
- Antes: <prueba que fallaba y su salida>
- Después: PASS n · FAIL n · SKIP n (con el motivo de cada SKIP)
- PostgreSQL: <versión o NO EJECUTADO>
- Datos antiguos: <cómo se ha comprobado que siguen leyéndose>
- Volver atrás: <pasos, y si se han probado>
- HECHO / OBSERVADO / HIPÓTESIS / PENDIENTE: <una lista de cada>
- Necesita de Alfonso: <decisión, en una frase sencilla>
```

## Primer encargo

> INT-1A ya está hecho en `integracion/int-1a-aprobacion-viva`, a falta de unirlo. No lo repitas: el siguiente es INT-1B. Lo de abajo queda como referencia.

### INT-1A

**INT-0 y después INT-1A.** Es el fallo que ya está en la app, es pequeño y no depende de Freebuff.

1. Crea `integracion/int-1a-aprobacion-viva`.
2. Convierte `mantenimiento.test.ts` en `tests/kernel/aprobacion-y-repaso.test.ts`. Tiene que exigir un efecto y las dos cosas en `succeeded`. Debe fallar.
3. Añade: tarea en pausa, tarea fallida, tarea inexistente, reserva incierta, repaso durante la ejecución, y una acción de correo colgada que **sí** debe acabar incierta.
4. Corrige `recoverInterruptedActions` según INT-1A.
5. Repite `tests/persistence.test.ts`, `tests/trans01-dispatch-outbox.test.ts`, `tests/core-03/`, `tests/core-02/records-rls.test.ts` y `tests/kernel/circuit.test.ts`.
6. Entrega y espera.

INT-1B puede hacerlo otro agente a la vez: no comparten archivos.
