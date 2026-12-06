# Repetición del piloto con GitHub Actions

El piloto lanzó pruebas nuevas, sin reutilizar los resultados del CI anterior. El workflow vive solo en la rama `algoritmos-bots-crawlers`; el código comprobado se leyó de `main`.

- [Run #47669789295](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/47669789295), disparado por push del commit de workflow `acd88688fda5431c96ca28cfac9f99d19fefd478`.
- SHA comprobado: `72c69b5aa3924d26cb5ee7178c80ab293d9eb583`.
- 6 de diciembre de 2026, 15:54:44–15:56:19 UTC/Canarias. Tiempo transcurrido en el registro del run: 1 min 35 s; un job, una instalación. Minutos facturables y tokens de ChatGPT no verificados.
- [Resumen y artefacto con logs](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/47669789295#artifacts). Retención del artefacto: 7 días.

| Bloque | Resultado | Tiempo del comando |
|---|---|---:|
| Instalación congelada | PASS | 6 s |
| 01 Kernel | 16 pasan | 5 s |
| 02 Runtime | 16 pasan | 3 s |
| 03 Cognición | 66 pasan, 9 omitidas | 43 s |
| 04 Campañas (muestra) | 7 pasan | 2 s |
| 05a Typecheck | FAIL, salida 2 | 2 s |
| 05b Build del servidor | FAIL, salida 2 | 10 s |

Total de las suites ejecutadas: 114 pruebas registradas, 105 pasan, 9 omitidas y 0 fallos de test. Las dos comprobaciones de compilación fallan con `TS1005: ',' expected` en [`apps/server/src/code/chat-history.ts:87`](https://github.com/uniscrolliabrain-cloud/agente/blob/72c69b5aa3924d26cb5ee7178c80ab293d9eb583/apps/server/src/code/chat-history.ts#L87). El resultado global de Actions es rojo. Esto es un piloto focal, no una certificación completa.

Para otra pasada desde una automatización autorizada, una sola escritura en `informes/piloto-solicitud.md` en `algoritmos-bots-crawlers` dispara el workflow por push. Correlacionar el nuevo run con el SHA exacto de esa escritura; no dispararlo cinco veces. Los commits de informes ordinarios no lo disparan. Esta repetición no cambió las cinco automatizaciones diarias ni `main`.
