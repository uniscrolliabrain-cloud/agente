# Inventario del código — índice

> **Anexo de consulta.** El documento que manda es [el plano](../plano/00-PLANO-CONCEPTO-FINAL.md).
> Varias piezas marcadas aquí como "muertas" están **dormidas** (construidas,
> sin encender) y no se borran: ver plano §5.

> Iniciado 2026-12-09 sobre `main` `de7378c3`. Solo código: la documentación no
> se usa como fuente. Cada afirmación se verifica con el código (lectura,
> `grep` de usos o test). Lo que no se ha leído se dice.

## Método por bloque

1. Ficha automática de cada fichero: exportaciones, métodos y **quién lo
   importa en producción** (índice de imports de todo el monorepo).
2. Lectura de la lógica crítica y de los caminos de ejecución.
3. Para cada pieza: qué hace, quién la usa, estado (vivo, legado, muerto,
   duplicado), qué falta para que funcione en tu concepto y fallos.

Estados: **vivo** (en uso y coherente) · **legado** (en uso, de un producto
anterior o contrario a la arquitectura) · **muerto** (sin uso en producción) ·
**duplicado** (otra pieza hace lo mismo) · **incompleto** (falta wiring).

Niveles de fallo: **B** bug confirmado · **B?** bug probable (falta test) ·
**A** desviación de arquitectura · **D** deuda.

## Bloques

| # | Bloque | Ficheros / líneas | Estado |
| --- | --- | --- | --- |
| 01 | Servidor: núcleo (kernel, autorización, acciones, runtime) | 100 / 17.512 | hecho |
| 02 | Servidor: SOPs, capacidades, eventos, workspaces | 70 / 10.402 | hecho |
| 03 | Servidor: cognición (V2, contexto V1, memoria, RAG) | 62 / 7.673 | hecho |
| 04 | Servidor: rutas, composición, chat V1, Agntia Code, voz, observer, WhatsApp, plataforma | 148 / 22.718 | hecho |
| 05 | Paquetes: domain, workspaces, integrations, backends | 426 / 22.290 | hecho |
| 06 | Web: API, sesión, estructura y espacios (incluye 07) | 407 / 39.206 | hecho |
| 07 | (agrupado en 06) | | — |
| 08 | Scripts, clientes, worker, Computer, ui-lab | ~150 / ~20.500 | hecho |
| 09 | Síntesis: mapa definitivo, conservar/borrar/unir, orden | | pendiente |

## Registro global de fallos

Se mantiene en [FALLOS.md](FALLOS.md).
