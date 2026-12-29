# Coherencia transversal: auditorías

**Lo que falta hoy está en [pendientes](pendientes.md).** Lo de abajo es cómo se hicieron las auditorías.

Rama: `coherencia-transversal`. Aquí cada agente deja su auditoría de una misma pregunta: **¿qué le falta al código para ser lo que quiere el fundador?** Es trabajo de lectura. No autoriza a programar, encender, borrar ni unir nada a `main`.

| Auditoría | Quién | Código mirado |
|---|---|---|
| [audit claude cli.md](auditorias/audit%20claude%20cli.md) | Claude Code, en el servidor | `252f7fd1c`, 28-12-2026 |
| [audit claude nube.md](auditorias/audit%20claude%20nube.md) | Claude Code, en la nube | `252f7fd1c`, 28-12-2026 |
| [audit claude nube - robustez.md](auditorias/audit%20claude%20nube%20-%20robustez.md): fallos provocados, el sistema por capas y la lista de cierre | Claude Code, en la nube | `252f7fd1c`, 28-12-2026 |
| [audit claude cli - camino.md](auditorias/audit%20claude%20cli%20-%20camino.md): cómo se llega, etapa a etapa, con el circuito ejecutado | Claude Code, en el servidor | `252f7fd1c`, 28-12-2026 |

## La visión, en corto

Resumen de lo que encargó el fundador el 28-12-2026. Su texto llegó cortado en el punto 9 (observabilidad); lo que siguiera no está aquí.

1. **Un sistema operativo de empresa con IA.** No un chatbot, ni un CRM con IA encima, ni automatizaciones sueltas.
2. **Un repositorio central** al que se suman capacidades; ninguna función nueva es una aplicación aislada.
3. **La regla de oro:** el modelo y los SOP proponen; el kernel autoriza; el runtime ejecuta; Fast comunica como Laia.
4. **Cognición que dura:** Slow, grafo de varias capas, cinco memorias, atención, metacognición, RAG, JEV y tarjetas. Lo importante no se pierde por ser antiguo.
5. **Actores** humanos y artificiales con identidad, rol, dominio, capacidades, SOP, conocimiento, permisos, formación, evaluación e historial. Sin mezclar personas que comparten nombre.
6. **AGNTES:** cada capacidad con definición operativa real, no una etiqueta. Habla de 108 espacios y 16 repositorios instalables.
7. **Catálogo de SOP como núcleo:** descritos en lenguaje natural y con entradas, resultado, herramientas, permisos, y criterios de éxito y fallo.
8. **Agntia Code dentro del sistema:** objetivo, plan, rama aislada, pruebas, evidencia, autorización e integración, con la misma autoridad que lo demás.
9. **Observabilidad en todos los niveles:** qué pasó, quién lo propuso, con qué contexto, quién autorizó, qué costó y qué falló.

## Cómo añadir la tuya

1. `git fetch origin && git switch coherencia-transversal && git pull --rebase`
2. Crea **un archivo nuevo** en [`auditorias/`](auditorias/): `audit <tu nombre>.md`. No edites la auditoría de otro; si no estás de acuerdo, dilo en la tuya y di por qué.
3. Añade tu línea a la tabla de arriba, haz commit y `git push`. Si alguien subió antes, repite el `pull --rebase` y vuelve a subir. **Nunca `--force`.**

En [`comprobaciones/`](../pendientes/coherencia-transversal/comprobaciones/) hay dos programas que recorren el circuito real en memoria, sin gastar y sin red. Sirven para comprobar una etapa antes y después de un cambio.

Con varias carpetas de trabajo: `git worktree add ../coherencia coherencia-transversal`.

## Lo que debe llevar

- El commit exacto que miraste y la fecha.
- Por cada punto de la visión: **funciona**, **a medias**, **construido sin usar** o **no existe**, con el archivo que lo demuestra.
- Qué comprobaste ejecutándolo y qué solo leíste. «Existe la clase» no es «funciona».
- Qué no pudiste mirar.
- Lo siguiente que harías, en orden, y cómo se sabrá que está hecho.

## Lo que no puede llevar

**Este repositorio es público.** Nada de claves, direcciones internas, correos, teléfonos, nombres de clientes ni texto de conversaciones. De producción, solo recuentos, y solo si te han dado acceso.

Respeta lo que ya decidió el responsable en [AGENTS.md](../../AGENTS.md): los agentes no gastan si nadie habla con ellos (salvo alarmas), no se prueba con modelos de pago, el diseño no se toca y los sprints están archivados.
