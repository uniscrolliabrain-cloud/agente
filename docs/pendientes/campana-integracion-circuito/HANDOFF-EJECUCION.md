# Encargo para Freebuff o Codex

Reglas para cualquier agente que trabaje en esta campaña. Este documento explica cómo; no autoriza.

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

## Encargo de ahora: la segunda revisión

INT-0 a INT-7B, INT-9 e INT-12 mínimos están en `main`. No los repitas. Falta que alguien que no los hizo intente romperlos. **Solo mirar y probar: no cambies nada.**

1. PostgreSQL 17 desechable, solo en `127.0.0.1`, con `pg_dump` y `pg_restore` de esa versión o mayor.
2. Las doce situaciones, dos veces:

   ```bash
   CIRCUITO_TEST_POSTGRES_URL=postgresql://postgres@127.0.0.1:55432/postgres \
     npx tsx --import ./tests/setup.ts --test --test-timeout=90000 --test-force-exit tests/circuito/doce-situaciones.test.ts
   ```
3. Las de cada puerta, según la tabla del [README](README.md), y las de PostgreSQL del [plan](PLAN-DE-PRUEBAS.md).
4. Intenta romperlo. Por ejemplo:
   - Haz que el recibo diga «confirmado» sin una reserva que lo demuestre.
   - Haz que la empresa B vea, apruebe o ejecute algo de A.
   - Mata el proceso en un punto que las doce no prueben, y busca un segundo envío.
   - Publica, cambia por detrás y retira un procedimiento mientras otro lo aprueba.
   - Olvida todo mientras se releen avisos, y busca una palabra en todas las tablas.
   - Vuelve a dar de alta a alguien que se fue.
5. Entrega el parte de arriba con lo que falle: archivo, línea y pasos para repetirlo. Marca como grave lo que duplique un efecto, cruce empresas, pierda un «sí» o diga «hecho» sin estarlo.

La campaña se cierra si no aparece nada grave.
