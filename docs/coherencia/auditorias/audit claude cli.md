# Auditoría de coherencia transversal · Claude Code

**Fecha:** 28-12-2026 · **Código:** `main` en `252f7fd1c` · **Encargo y visión:** [README](../README.md)

## 1. Respuesta corta

**No falta inventar el sistema: falta cerrarle el circuito.** Casi todas las piezas de la visión existen en el código. Lo que no ocurre todavía es el recorrido completo:

> petición → SOP → permiso → ejecución → prueba → memoria → aprendizaje

En producción ese recorrido se corta en el segundo paso. **Hay 99 SOP escritos y ninguno cargado.** Tampoco hay ninguna tarea guardada. Sin SOP que se ejecuten no hay pasos completados; sin ellos no nace memoria de procedimientos, no se aprende, Slow no tiene qué proponer y el kernel no tiene qué autorizar. Una sola ausencia deja paradas cinco piezas.

Hoy AgntiaPro **conversa, recuerda y tiene buenas aplicaciones**. Todavía **no opera** una empresa.

Lo más importante, en orden:

1. Hacer que **un solo SOP** recorra el circuito entero, con prueba de éxito.
2. Que las aplicaciones y Agntia Code pasen por el mismo registro y la misma autoridad.
3. Convertir el grafo en conocimiento, porque hoy guarda procedencia y poco más.

## 2. Cómo se ha mirado

- **Leído:** kernel, runtime, cognición, SOP, actores, capacidades, Agntia Code, observabilidad y documentación vigente. No se han leído una a una las ~170.000 líneas.
- **Ejecutado:** las 12 pruebas de arquitectura y las auditorías `contracts`, `coherence`, `layers`, `bridges` y `anchors`: todas pasan. También `scripts/mapa-capacidades.ts` y un recuento del catálogo de SOP.
- **Producción:** solo recuentos, en modo lectura. No se ha leído ninguna conversación.
- **No comprobado:** no se ha hablado con los agentes ni se ha lanzado un SOP, para no gastar modelo. La comprobación de tipos no se pudo completar en esta carpeta porque le faltan dependencias; ese mismo commit pasó la CI antes de publicarse.
- Los recuentos son de unos siete días de uso real y de una sola empresa. Dicen qué se ha usado, no cuánto aguantaría.

Estados: 🟢 funciona · 🟡 a medias · 🟠 construido sin usar · 🔴 no existe

## 3. Visión contra realidad

| Punto de la visión | Estado | Lo que hay | Lo que falta |
|---|---|---|---|
| Laia como cara y entrada | 🟢 | Conversa, cambia de interlocutor y conserva continuidad. 134 turnos suyos completados con registro cognitivo | Que lo que promete acabe en trabajo ejecutado |
| Regla de oro: propone / autoriza / ejecuta | 🟡 | Separación bien diseñada y probada: `AuthorityGate`, `OperationExecutor`, `CapabilityRunner` | Uso real. Varias aplicaciones no pasan por ahí (§4.2) |
| Catálogo de SOP | 🟠 | 99 SOP con descripción en lenguaje natural, 97 con entradas declaradas, todos con dueño | Cargarlos. Criterio de éxito y de fallo (§4.1) |
| Slow, Fast y JEV | 🟢 | De 161 trabajos de Slow, 123 terminaron limpios, 21 con saturación o espera agotada y 17 fallaron. Uno se rechazó por citar evidencia inventada: la defensa actúa | Bajar los 38 que no salen limpios |
| Cinco memorias | 🟡 | Semántica: 209 activas. Episódica: 6 | Procedimental: 0. No aparece ninguna autobiográfica ni de trabajo |
| Grafo multicapa | 🟡 | 938 relaciones | 937 son «derivado de» y 1 «contradice». No une clientes, procesos, personas ni conceptos |
| Atención | 🟡 | El contexto se elige bien: contenido y relevancia primero; la fecha solo desempata | El «espacio global de atención» solo se usa desde una ruta; su tabla está vacía |
| Anclas que no caducan | 🟡 | La persona puede fijar una nota | Nada marca solo lo estructural ni lo revisa cada cierto tiempo |
| Metacognición y aprendizaje | 🟠 | `LearningObserver`, propuestas de recetas, verificador | Nunca han tenido un éxito que observar |
| Actores con perfil completo | 🟡 | 8 profesionales con identidad, rol y SOP | Dominios, capacidades y habilidades vacíos en los ocho (§4.4) |
| Misma arquitectura para humanos | 🟡 | El contrato distingue `human` y `agent` | Las personas no tienen rol operativo, SOP ni formación equivalentes |
| 16 repositorios instalables | 🟠 | 17 en la lista; 13 instaladores en el código | Ninguno instalado (§4.3) |
| 108 espacios de trabajo | 🔴 | 34 vocabularios de aplicaciones conocidas y, aparte, las apps propias | Decidir si el número sigue siendo un objetivo |
| Agntia Code | 🟡 | Sesiones, ramas aisladas, terminal, vídeo y Estudio | Está al lado del sistema, no dentro (§4.5) |
| Vistas propuestas por la IA | 🟡 | Catálogo cerrado de cinco vistas; el agente elige y nunca escribe las cifras | Más vistas, y que nazcan de SOP y resultados |
| Observabilidad | 🟡 | Turnos, pensamientos, consumo por carril, auditoría encadenada, informes diarios | Seguir una operación de punta a punta (§4.6) |
| Autonomía | ⏸️ | Alarmas puestas por una persona | Parado por decisión del fundador, no por falta de código (§6) |

## 4. Los seis huecos que importan

### 4.1 Los SOP: escritos, sin cargar y sin criterio de éxito

- El catálogo está en `clientes/agntia/sops/`: 99 SOP y 401 pasos. En producción el almacén de SOP está **vacío**. El cargador existe: `scripts/seed-sops-agency.ts`, con modo `--ensayo`.
- **El contrato no sabe decir «salió bien».** [`sopSchema`](../../../packages/domain/src/sop.ts) tiene entradas, pasos, herramientas y asignación, pero no resultado esperado, criterio de éxito, criterio de fallo, dominio ni permisos necesarios. Solo dos descripciones lo cuentan de algún modo en el texto. Los trabajos de código que terminan se marcan con honestidad como `not_verified`: acabar no es estar bien.
- **33 de los 99 solo recuerdan, redactan y guardan.** Son buenos borradores, no operaciones.
- **41 usan capacidades de los repositorios hijos** (43 distintas), que no están instaladas. Todos esos pasos son opcionales: el ejecutor se los salta y lo deja anotado, pero el SOP sigue. Sin las capacidades, un SOP puede terminar sin su cálculo principal.
- **Hay dos formatos.** El ejecutor usa `sops` (v1); la puerta del kernel busca `procedures` ([v2](../../../packages/domain/src/kernel-contracts.ts), en [`adapters.ts`](../../../apps/server/src/engine/authority/adapters.ts)). El manual dice que nadie carga `procedures`. **Cargar los 99 SOP no hará por sí solo que Slow pueda proponerlos.**
- El [catálogo que ve el chat](../../../apps/server/src/chat-sop-catalog-routes.ts) corta en 50. Con 99, la mitad no se vería.
- Los 99 tienen disparador `api`: ninguno arranca por correo, fecha o acontecimiento.

### 4.2 La mayoría de las aplicaciones viven fuera del bus

> **Corregido el 28-12-2026.** La primera versión decía que fichas y correo tampoco avisaban. Era falso: ambos avisan desde [`app.ts`](../../../apps/server/src/app.ts) (`ficha.changed`, `email.received`, `email.sent`), y una ficha ganada ya genera una propuesta.

Hojas, Drive, agenda, Elia, Modelos IA, Estudio y Agntia Code no emiten acontecimientos en sus archivos principales. Consecuencias:

- Lo que se hace en ellas no es un acontecimiento para el sistema. Y lo de fichas y correo avisa, pero **no deja recuerdo** (ver [el camino](audit%20claude%20cli%20-%20camino.md)).
- La cognición lee parte de esos datos porque alguien fue a buscarlos, no porque se enterara.
- Correo tiene su propia aprobación, y Agntia Code la suya. Son prudentes, pero son **varias autoridades en vez de una**.

La gestoría es el ejemplo más claro: las fichas la llaman [por un camino propio](../../../apps/server/src/gestoria-fichas.ts), sin pasar por `CapabilityRunner`. Funciona, pero el kernel no lo ve.

### 4.3 Las capacidades hijas no pueden instalarse hoy

Fijar los paquetes con `CAPABILITY_PACKAGE_PINS` **impide que la aplicación arranque**: [`app.ts`](../../../apps/server/src/app.ts) lanza `CHILD_TENANT_CAPABILITY_SCOPE_REQUIRED` si el modo es `legacy`, que es el de producción. Se comprobó el 28-12-2026 con la gestoría y se deshizo.

El modo gobernado (`TENANT_CAPABILITY_BUNDLES=required`) exige además aprobación por empresa, y no sé qué más cambia al encenderlo. **Es el paso con más riesgo de esta lista:** primero en una instalación de prueba.

### 4.4 Los actores tienen alma, pero no puesto

En `clientes/agntia/personas/*/actor/professional.json`, los ocho tienen responsabilidades y SOP, y las tres listas `domainRefs`, `capabilityRefs` y `skillRefs` **vacías**. El sistema sabe cómo habla Marcos, pero no qué está capacitado para hacer.

Además, la visión y el código **no nombran los mismos puestos**:

| Actor | En la visión | En el código |
|---|---|---|
| Marcos | Operario | Ventas |
| Ana | Recursos humanos | Publicidad y lanzamientos |
| Pedro | Ciberseguridad, web y diseño | Tecnología e implantación |
| Antonio | Finanzas, gestoría y banca | Finanzas |
| Juan | Gestoría o finanzas; también dossier como director financiero y gerente de tienda | Administración, gestoría y legal |
| Carla y Gonzo | No aparecen | Redes; videojuegos |

No lo he corregido: decide el fundador. Juan es la colisión delicada. Los perfiles internos (Lola, Omar, Sofía…) solo asoman en los [datos de referencia](../../manual/resources/agntes/), no como actores activos. Falta también **evaluación** por actor: nada mide si uno lo hace mejor este mes que el anterior.

### 4.5 Agntia Code está al lado, no dentro

Tiene casi todo el flujo de la visión por piezas, pero su estado, su historial y sus permisos son propios ([`tool-gateway.ts`](../../../apps/server/src/code/tool-gateway.ts)). Existe el puente bueno, los pasos `code_run` y `code_await`, que sí pasan por el kernel, pero en producción no hay tareas que los usen.

Lo que falta es unirlo: **objetivo → tarea del kernel → sesión → pruebas → PR → tu sí → resultado de vuelta a la memoria**. La lista de operaciones aún nombra Fly y Vercel, que ya no se usan.

### 4.6 Se registra mucho y se sigue poco

- El 69 % de los acontecimientos guardados son de mantenimiento (4.755 de 6.885). El ruido tapa la señal.
- Quitando el mantenimiento, el 84 % de los acontecimientos (1.782 de 2.130) lleva identificador de correlación: **la base para seguir una operación ya está**. No he comprobado si alguna pantalla la enseña entera, de la petición al coste.
- Sentry y OpenTelemetry están programados y **sin encender** (`AGENTE_SENTRY_ENABLED`, `AGENTE_OTEL_ENABLED`).
- Los eventos de verificación y la revisión de aprendizajes también tienen el interruptor sin poner.
- **Lo que está bien:** entre el 20 y el 25 de diciembre fallaron 116 ejecuciones de agentes por superar cinco minutos. Desde el 26 no ha fallado ninguna de las 18 registradas.

## 5. Incoherencias entre documentos y realidad

Quien se guíe solo por los documentos se equivocará en esto:

- El [mapa de capacidades](../../pendientes/MAPA-CAPACIDADES.md) pone como apagados `TRANSVERSAL_V3`, `JEV_TENANTS` y la memoria longitudinal. **Los tres están encendidos.**
- Dice que Laia está fuera de Cognition V2. Hoy entra por la conversación transversal: V2 registra el turno y le da contexto, aunque **sigue hablando el chat clásico**. Conviven dos caminos.
- `AGENTS.md` sigue hablando de congelar el repositorio sin frentes nuevos, y desde entonces han entrado Estudio, Modelos IA, Elia y Hojas. Hay que decidir qué fase es esta.

## 6. Decisiones que solo puede tomar el fundador

1. **Autonomía contra gasto.** La visión pide que la empresa trabaje aunque nadie dé instrucciones. La norma vigente es que los agentes no gasten si no estás. Ambas caben si lo que corre a solas es **código sin modelo** (cálculos, avisos, comprobaciones) y el modelo espera a que vuelvas.
2. **Los puestos** de Marcos, Ana, Pedro y Juan (§4.4).
3. **108 espacios y 16 repositorios:** ¿objetivo o cifra antigua? Propongo contar capacidades que funcionan, no espacios.
4. **¿Cerrar o seguir construyendo?** Hoy el repositorio dice las dos cosas.

## 7. Qué haría, y en qué orden

Cada paso se apoya en el anterior. No abriría ninguna aplicación nueva hasta pasar el 3.

| # | Paso | Hecho cuando | Riesgo |
|---|---|---|---|
| 1 | **Contrato de SOP con prueba.** Añadir resultado esperado, éxito, fallo, dominio y permisos, sin romper los 99 | Un SOP sin criterio de éxito no se puede publicar | Bajo |
| 2 | **Un SOP de punta a punta**, sin modelo: por ejemplo, vencimiento de una factura con `calculate` | Se ve quién lo pidió, quién autorizó, qué salió y si pasó la prueba; y nace su primera memoria procedimental | Bajo |
| 3 | **Cargar el catálogo** por tandas, primero con `--ensayo`. Arreglar el corte de 50 y unir v1 con `procedures` | Laia encuentra el SOP adecuado, y Slow puede proponerlo | Medio: escribe en producción, necesita tu sí |
| 4 | **Un registro para todas las apps.** Un acontecimiento con correlación al crear, cambiar, enviar o fallar | Crear un documento o cambiar una ficha lo ven el bus, la memoria y la observabilidad | Medio |
| 5 | **Capacidades hijas en modo gobernado**, solo en la prueba y empezando por la gestoría | La gestoría se usa desde un SOP y pasa por el kernel | **Alto** |
| 6 | **Puestos de verdad:** dominios, capacidades y evaluación de cada actor | Un actor no puede hacer lo que no figura en su puesto | Medio |
| 7 | **Grafo con significado:** cliente, proyecto, persona, SOP y resultado enlazados por código, sin modelo | «¿Qué sabemos de este cliente?» se contesta recorriendo relaciones | Medio |
| 8 | **Agntia Code como un SOP más** | Un cambio de código deja la misma huella que una factura | Medio |
| 9 | **Aprender:** cinco éxitos confirmados proponen una receta, y tú la apruebas | Existe una receta que nadie escribió a mano | Bajo |

Los pasos 1 y 2 se pueden desarrollar y probar **sin gastar en modelos**.

**La señal de que vamos bien no es tener más piezas.** Es poder señalar una operación real y contestar, sin preguntar a nadie, a las preguntas del punto 9 de la visión: qué pasó, quién lo propuso, quién lo autorizó, cuánto costó y qué se aprendió.
