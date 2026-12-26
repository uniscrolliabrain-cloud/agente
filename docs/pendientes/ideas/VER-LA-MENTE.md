# Ver la mente de los agentes

Borrador. **Prioridad del fundador:** hoy es lo que más le duele. No es todavía un encargo de programación.

## El problema

El entrenamiento de los agentes está en PostgreSQL y el fundador no puede ver qué hay en sus procesos, memorias, fichas y mentes.

## Diagnóstico (código leído en `antesala`, 25-12-2026)

1. **La pantalla de Observabilidad estaba cerrada.** El trabajo ya estaba en `main`, pero la app exigía `VITE_CONNECTION_PILOT`, que la publicación no define: en la web publicada quedaba en `false`. Corregido en la misma rama que este documento; el acceso lo sigue decidiendo el servidor (solo administradores).
2. **Una vez abierta, enseña cifras y no contenido.** Es una decisión de diseño: «nunca mensajes de chat, prompts ni valores de claves» ([diseño](../../legacy/docs/observabilidad/2026-12-24-diseno-ux-observabilidad.md)). Dirá cuántas memorias hay, no qué dicen.
3. **No mira las fichas de los profesionales.** Su apartado «Agentes» lee `agent-roles`; las fichas, historias, planes y recuerdos viven en otros registros.
4. **Hay una parte visible en otro sitio:** Agenda → elegir profesional → **Abrir ficha**. Enseña historia, jornadas, procedimientos, lo que sabe de Mi Empresa, informes y trabajo.
5. **Conocimiento** sigue cerrado por un interruptor parecido. No se ha tocado: necesita su propia revisión.

## Dónde está cada parte

| Parte de la mente | Registro | ¿Se puede leer hoy en la app? |
|---|---|---|
| Quién es: su historia | `professional-stories` | Sí, en la ficha |
| Qué quiere cada jornada | `professional-days` | Sí, en la ficha |
| Plan de sprints | `professional-sprints` | En parte, en la agenda |
| Recuerdos e informes | `professional-memories` | Los del último día, en la ficha |
| Procedimientos | `sops` | Nombre y descripción en la ficha; pasos en Observabilidad |
| Lo que sabe de la empresa | `company-briefs`, `company-notebook-pages` | En parte, en la ficha y en Mi Empresa |
| Ficha final que recibe | `professional-dossiers` | No |
| Notas y memorias de la cognición | tablas `cognition_v2_*` | Títulos y recuentos |
| Lo que vio antes de contestar | `cognition_v2_prompts` (caduca) | Tamaños, no el texto |

## Lo que falta *(propuesta)*

Un espacio **«Mentes»** en Observabilidad: tocas a un profesional y lees, en español normal, **quién es, qué sabe, qué recuerda, cómo trabaja, qué tiene en la cabeza ahora y qué vio antes de contestarte**.

- Cada dato dice de dónde salió, cuándo y si está comprobado o es una suposición.
- **Solo la persona dueña** ve contenido. Lo decide el servidor, siempre dentro de su empresa. Administrar no basta: puede haber conversaciones privadas.
- Es una excepción a la regla de «solo cifras»: queda registrado quién abre qué, y no se copia a informes, métricas, registros ni al repositorio, que es público.
- Primero, **solo lectura**. Corregir, olvidar o validar un recuerdo viene después, como operación con historial.
- Reutiliza las lecturas y permisos que existen. Nada de una base ni una memoria paralelas.

## Cómo se entra: la foto como puerta

**Lo que ha pedido el fundador.** Al abrir la app, el centro de control se parece más a una red social, como Facebook o Instagram, y sale su foto. La foto es un **botón polimórfico**: cambia y se convierte en otra cosa.

- **Tocar su foto** abre su propia ficha.
- **Deslizar sobre la foto** pasa a los agentes: el círculo enseña a cada uno, y tocarlo lleva a ese agente.
- La primera página del agente trae **lo principal**. Deslizando se abren más páginas y se entra **en profundidad**: su mente, el historial de lo que ha pensado, sus recuerdos y sus memorias.
- Dentro de las memorias, **deslizar hacia abajo** recorre la memoria larga.

**Cómo encajarlo** *(propuesta)*:

| Gesto | Qué hace siempre |
|---|---|
| Deslizar en la foto | Cambiar de persona |
| Tocar la foto | Abrir la ficha de quien se ve |
| Deslizar a los lados en la página | Más profundidad: Lo principal → Hoy → Qué sabe → Qué recuerda → Qué ha pensado → Qué vio antes de contestar |
| Deslizar hacia abajo | Ir hacia atrás en el tiempo |

- Un aro en la foto avisa: trabajando, terminado o «te necesito».
- Al cambiar de agente se conserva la página: si miras los recuerdos de Marcos y pasas a Juan, ves los recuerdos de Juan.
- Siempre se ve de quién es la página, y todo lo que se hace deslizando se puede hacer tocando.
- «Lo que ha pensado» son las notas y registros que guarda el sistema, no una lectura del interior del modelo.
- Piezas que ya existen: el gesto de tocar, mantener y deslizar (`apps/web/src/workspaces/world-studio-v1/gestures.ts` y `MorphingToolButton.tsx`) y la ficha (`apps/web/src/workspaces/agenda-v1/ProfessionalSheet.tsx`).

**Se acepta cuando** el fundador abre a un profesional en el móvil, le pregunta algo en el chat y ve en «Mentes» qué ficha y qué recuerdos usó para contestar.
