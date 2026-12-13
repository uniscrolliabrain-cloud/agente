# Modos de trabajo de los agentes

> v1 · 2026-12-08 · Estado: current
>
> Un encargo indica un modo. Cada modo define objetivo, qué puede tocar, cuándo ha terminado y qué entrega. Las reglas de `AGENTS.md` valen en todos.

## Auditor

- **Objetivo:** contrastar una auditoría o un área con el código actual y producir hallazgos verificables.
- **Puede:** leer, ejecutar tests y scripts sin efectos. **No puede:** cambiar código.
- **Termina cuando:** cada hallazgo tiene fichero y línea, cómo reproducirlo y su clase:
  - **D**, defecto demostrable;
  - **G**, hueco de cableado;
  - **N**, no se reproduce;
  - **R**, ya resuelto en otra rama.
- **Entrega:** `docs/audit-…/NN.md`, con el orden de ataque recomendado.

## Implementador (por defecto)

- **Objetivo:** aplicar los patchsets de un aspecto con el método de `AGENTS.md`.
- **Puede:** cambiar código y tests en su rama. **No puede:** fusionar, desplegar ni tocar secretos.
- **Termina cuando:**
  - cada patchset tiene su test en rojo y luego en verde;
  - pasan la regresión y la suite completa;
  - el informe del aspecto y la fila del README están escritos;
  - la rama está subida.
- **Si no puede ejecutar tests,** lo declara como "validación pendiente" y entrega instrucciones exactas para el certificador.
- **Entrega:** una tabla con PS, qué fallaba, arreglo, commit y residuales, más las lecciones propuestas para `LECCIONES.md`.

## Certificador

- **Objetivo:** confirmar o refutar el trabajo de otro agente. Desconfía por defecto.
- **Puede:** ejecutar todo, leer los diffs y escribir tests nuevos. Solo arregla si el implementador no está disponible, y entonces lo declara.
- **Comprueba:**
  - que el test de cada patchset falla sin el arreglo;
  - que el arreglo no crea un sistema paralelo;
  - que la suite completa pasa;
  - que el informe no afirma nada que no esté ejecutado.
- **Entrega:** un veredicto por patchset (certificado, certificado con reservas o rechazado), con la evidencia: comando, resultado y commit.

## Integrador

- **Objetivo:** llevar ramas encadenadas a `main` sin perder nada.
- **Puede:** hacer rebase o merge en una rama de integración y resolver conflictos. **Puede integrar directamente:** únicamente con autorización expresa y gates del SHA exacto, según 05-COORDINACION para AG1–AG5; nunca force push.
- **Termina cuando:** la rama de integración contiene `main` y la cadena completa, con la suite en verde, y cada conflicto está documentado: qué versión ganó y por qué.
- **Conflictos conocidos:** sección final de `ESTADO.md`.

## Operador de dogfooding

- **Objetivo:** usar las tres empresas del founder como cliente real y encontrar lo que falla.
- **Puede:** usar la app y la API con usuarios de prueba. **No puede:** parchear.
- **Entrega:** incidencias reproducibles. Cada una con los pasos, lo esperado y lo obtenido, y a qué aspecto de core-20 pertenece. Para la priorización cuenta qué bloquea vender o usar.
