# Experimento antesala — Dos Fast bifurcados

Estado: diseño para probar, no código construido. Fecha: 2026-12-31.
Rama prevista: `experimento-antesala`, creada desde `main` para experimentar sobre el código actual.
`main` sigue normal: este experimento no se fusiona a `main` sin decisión expresa de Alfonso tras probarlo en la antesala.

## 1. Qué queremos hacer

[Alfonso] Usar la antesala para este experimento, con una rama y un worktree propios, mientras `main` sigue normal. Primero este documento; después diseñar y probar el experimento en la antesala.

La idea: bifurcar la salida de Fast en dos Fast sincronizados que reciben el mismo contexto aprobado y ven lo mismo.

- **Fast hablante**: habla con Alfonso por voz y texto. Narra lo que se está haciendo, responde, pregunta y mantiene la conversación.
- **Fast presentador / actuador**: mueve interfaces, presenta pantallas, hace llamadas autorizadas, clasifica información y actúa en la superficie visible.

No son dos verdades. Es una sola verdad aprobada con dos presentaciones sincronizadas: una mano habla, la otra pone el plato delante.

## 2. Arquitectura de partida

Circuito esencial ya establecido:

```text
Slow propone -> Kernel valida/autoriza -> Runtime ejecuta -> Fast comunica
```

Y en la formulación de Alfonso para este experimento:

- **Fast Presenter / Presenter** prepara el contexto desde el runtime a partir de lo que ha entendido **Slow** y de lo que ha macheado **JEV** viendo el grafo, el bus y el estado.
- **Kernel aprueba** qué contexto y qué acciones pueden salir.
- **Presenter sirve ese contexto** a los dos Fast.
- Los dos Fast reciben la misma prompt base y el mismo paquete de contexto aprobado; cambia solo su rol de salida.

Piezas existentes localizadas en `main` el 2026-12-31, para anclar el experimento sin inventar desde cero:

- `apps/server/src/kernel/observers/presenter.ts`
- `apps/server/src/kernel/observers/presenter-sse.ts`
- `apps/server/src/engine/cognition/v2/live-presenter.ts`
- `apps/server/src/kernel/authors/fast-author.ts`
- `apps/server/src/engine/voice-v2/fast-adapter.ts`
- `apps/server/src/engine/cognition/v2/jev-classifier.ts`
- `apps/server/src/engine/cognition/v2/jev-composition.ts`
- `apps/server/src/engine/cognition/v2/jev-egress.ts`
- `docs/pendientes/ideas/PRESENTER-INTERFAZ.md`
- Antesala existente: `apps/server/src/antesala.ts`, `infra/servidor/antesala/`, `scripts/antesala/`

Esto no afirma que la bifurcación exista. Afirma dónde mirar primero.

## 3. Contrato de contexto bifurcado

Cada turno o evento relevante produce un paquete único, versionado e identificable. Propuesta de campos, a cerrar al diseñar:

- `turnId` / `eventId`: identidad común para sincronizar voz, pantalla y registro.
- `contextoAprobado`: resumen y referencias que Kernel autorizó servir.
- `fuentes`: nodos del grafo, eventos del bus, archivos, fichas o pantallas que respaldan el contexto.
- `accionesPermitidas`: qué puede presentar, abrir, clasificar o llamar el Fast actuador.
- `accionesProhibidas`: lo que ningún Fast puede hacer aunque lo sugiera el modelo.
- `superficie`: chat normal, juego, pantalla espacial, llamada, clasificación u otra.
- `sincronia`: marcas para que lo hablado y lo mostrado ocurran en el mismo momento lógico.
- `recibo`: qué se presentó, qué se dijo, qué efecto real ocurrió y qué quedó pendiente.

Reglas:

1. Personalidad no es permiso. Ningún Fast autoriza.
2. El Fast actuador no inventa acciones fuera de `accionesPermitidas`.
3. El Fast hablante no narra como hecho algo que solo fue propuesto o presentado.
4. Si los dos Fast divergen, manda el recibo del runtime, no la narración.
5. Toda acción con efecto real pasa por Kernel y Runtime, con recibo de efecto, no solo de aceptación.

## 4. Chat normal: primer banco de pruebas

En el chat normal, el experimento se prueba antes que en el juego:

- Alfonso pide algo hablando o escribiendo.
- Slow entiende y propone; JEV machea contexto en grafo/bus; Kernel aprueba; Presenter sirve el paquete.
- Fast hablante responde y narra: «te abro la ficha, clasifico esto y preparo la llamada».
- Fast presentador mueve la interfaz al mismo tiempo: abre la ficha, presenta la pantalla, clasifica la información, prepara o hace la llamada autorizada.
- Alfonso ve qué se toca mientras escucha qué se está haciendo.

Valor buscado: acabar con el agente que habla bonito pero no se ve qué hace.

## 5. Juego y pantallas espaciales: segunda superficie

La misma bifurcación en el juego:

- El agente está dentro del juego hablando con Alfonso.
- Cuando habla de la estructura del repo, el Fast presentador abre esa estructura como pantalla espacial u holograma: ciudad-grafo, carpeta, archivo, PR, workflow o pantalla web existente.
- Las interfaces web de Alfonso y las nuevas se pintan como pantallas espaciales con animaciones de holograma y apariencia VR.
- Botones pequeños, gruesos y redondeados, como ya le gustan a Alfonso; superficies planas y «cutres» se vuelven cristal flotante translúcido con profundidad y luz.
- Interfaz usable plana y de frente dentro del holograma: nada de ángulos bonitos que no se pueden tocar.
- Cortinas transparentes curvas izquierda/derecha, frame central en móvil landscape, y WebXR en Meta Quest cuando toque. WebXR no se da por construido.

Sincronía clave: si el Fast hablante nombra un archivo, el Fast presentador lo muestra en ese instante; si Alfonso toca el holograma, ese gesto entra como evento al mismo turno.

## 6. Antesala, rama y worktree

Objetivo: probar sin tocar producción ni `main`.

- Rama: `experimento-antesala`.
- Base propuesta: `main` actual, porque la rama `antesala` observada el 2026-12-31 estaba en un commit anterior y el experimento debe probar el Fast/Presenter de hoy.
- Worktree en el servidor de Alfonso, separado del checkout de producción. Ejemplo a adaptar a sus rutas reales:

```bash
git fetch origin
git worktree add ../agente-experimento-antesala experimento-antesala
cd ../agente-experimento-antesala
```

- La antesala apunta a ese worktree según su infraestructura existente (`infra/servidor/antesala/`), con su puerto, su origen y una **copia** de la base, nunca la base real compartida: dos versiones compartirían la cola de tareas.
- Secretos fuera del repo, en el entorno del servidor, como ya manda la antesala.
- Interruptor de antesala y publicación existentes se respetan; este experimento no cambia ese mecanismo.
- Rollback: apagar el experimento en la antesala y volver al worktree/rama anterior. `main` no se ha tocado.

## 7. Plan de experimento por puertas

Una puerta cada vez, enseñando resultado antes de la siguiente. Sin acortar ni cambiar código existente en campaña: terminar y recablear, el repo solo gana.

### Puerta 0 — Este documento
Diseño escrito, rama creada, worktree preparado. Sin código de experimento todavía.
Pasa si: Alfonso reconoce la idea y el alcance.

### Puerta 1 — Paquete de contexto único
Presenter emite un paquete identificable por turno con fuentes y acciones permitidas, servido igual a dos consumidores de prueba.
Pasa si: ambos consumidores reciben byte a byte el mismo contexto aprobado y queda recibo.

### Puerta 2 — Chat normal bifurcado, solo presentar
Fast hablante narra y Fast presentador solo abre/presenta interfaces ya existentes. Sin llamadas ni efectos reales.
Pasa si: lo dicho y lo mostrado coinciden por `turnId`, sin divergencias en una serie de pedidos reales de Alfonso.

### Puerta 3 — Clasificar y actuar con recibo
Fast presentador clasifica información y ejecuta solo acciones permitidas por Kernel, con recibo de efecto.
Pasa si: ninguna acción fuera de lista, ningún efecto narrado sin recibo, y Alfonso puede deshacer o corregir.

### Puerta 4 — Llamadas
Preparar y, solo con autorización, hacer llamadas mientras el Fast hablante narra estado.
Pasa si: consentimiento, registro y corte funcionan; ninguna llamada nace de una sugerencia del modelo sin Kernel.

### Puerta 5 — Juego: repo como holograma
En el juego, hablar de la estructura del repo abre la pantalla espacial correspondiente, sincronizada con la voz.
Pasa si: Alfonso puede seguir la explicación mirando el holograma y tocarlo para cambiar de archivo o zona.

### Puerta 6 — Decisión
Con datos de las puertas anteriores: seguir en antesala, llevar a `main` por el camino normal de revisión, o cerrar el experimento.
Nada pasa a `main` por inercia.

## 8. Métricas y riesgos

Medir:

- Divergencias entre lo hablado y lo mostrado/ejecutado.
- Latencia añadida por bifurcar y coste por turno de dos Fast.
- Cuántas veces Alfonso entiende mejor qué se hizo viendo la interfaz moverse.
- Acciones bloqueadas por Kernel y falsos bloqueos.
- Recibos completos frente a efectos sin recibo.

Riesgos:

- Dos Fast, doble coste y doble superficie de error.
- Narración que promete más que el efecto real.
- Presentador que mueve la interfaz demasiado, mareando o robando atención.
- Contexto servido a ambos que filtre datos que una superficie no debía ver.
- Sincronía rota: la pantalla llega tarde y la voz ya va por otro tema.

Mitigación: mismo paquete aprobado, roles de salida cerrados, recibo manda, superficies con permisos propios y apagado rápido en antesala.

## 9. Lo no decidido

- Nombres finales de los dos Fast y si comparten modelo o usan modelos distintos por coste/latencia.
- Formato exacto del paquete de contexto y del recibo.
- Qué interfaces entran en la puerta 2 y cuáles esperan.
- Si el Fast presentador clasifica en silencio o muestra cada clasificación.
- Cuándo WebXR real frente a espacial en móvil.
- Criterio numérico de éxito para llevarlo a `main`.

## 10. Resumen en una frase

Slow entiende, JEV machea, Kernel aprueba, Presenter sirve el mismo contexto a dos Fast: uno habla con Alfonso y el otro mueve el mundo visible, primero en chat normal y después en el juego como hologramas, todo probado en la antesala sin tocar `main`.
