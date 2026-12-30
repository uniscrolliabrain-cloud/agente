# Encargo para quien la ejecute

Explica cómo; **no autoriza**. Estado: sin empezar, a la espera del «sí» a la ola 0.

| Ola | «Sí» | Estado | PR | Puerta |
|---|---|---|---|---|
| 0 | — | Dos parches probados en una copia; F-03 y F-04 sin escribir | — | — |
| 1 a 6 | — | Sin empezar | — | — |

## Mensaje para pegar

> Lee `AGENTS.md` y `docs/pendientes/campana-ventana-juego/HANDOFF.md`. Haz **solo la ola 0**, en una rama nueva desde `main`. No unas, no publiques y no toques el servidor. Enséñame la tabla de la puerta con lo que ha pasado y lo que no, en español sencillo.

## Orden de lectura

1. `AGENTS.md`.
2. [Diagnóstico](DIAGNOSTICO.md), los hallazgos de tu ola.
3. [Diseño](DISENO.md), tu parte.
4. [Olas](OLAS.md), solo la tuya.
5. Para el juego, el [relevo](../JUEGO-RELEVO.md): cómo abrirlo y sus trampas.

## Aplicar los parches de la ola 0

```bash
git switch -c ventana/ola-0 origin/main
git apply --check docs/pendientes/campana-ventana-juego/parches/*.patch   # si falla, main ha cambiado: párate y compara
git apply docs/pendientes/campana-ventana-juego/parches/*.patch
npx tsx --test apps/server/src/code/estudio.test.ts
npx tsx --test apps/web/tests/teclas-juego.test.ts
```

Están hechos sobre `3385e6ab4`. Repite tú que la prueba falla sin el arreglo; no te fíes de este papel.

## Prohibido

- Unir, publicar, encender interruptores o tocar claves, servidor o producción sin un «sí» para eso.
- Cambiar botones o sitios sin capturas y un «sí».
- Crear otro navegador, otro chat u otro almacén.
- Probar con cuentas, compras o mensajes reales. Usa una web de prueba propia.
- Disfrazar el navegador o saltarse un CAPTCHA.
- Escribir contraseñas, direcciones internas o datos de personas: el repositorio es público.
- Tocar la voz, el teléfono o el vídeo.

## Parte de cada ola

```md
## Ola N
- Base: <commit> · Rama: <nombre> · Commits: <uno por arreglo>
- Arreglos: F-XX — <archivo: qué y por qué>
- Antes: <prueba que fallaba y su salida>
- Puerta: GN.1 PASS | FAIL | NOT_RUN — <evidencia>, una línea por punto
- Capturas: <antes y después, tumbado y de pie>
- Distinto del plan: <qué y por qué>
- Vuelta atrás probada: sí | no
- Hace falta del fundador: <una frase>
```
