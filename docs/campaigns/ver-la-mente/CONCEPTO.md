# Ver la mente de los agentes

Borrador. **Prioridad del fundador:** hoy es lo que más le duele. No es todavía un encargo de programación.

## El problema

El entrenamiento de los agentes está en PostgreSQL y el fundador no puede ver qué hay en sus procesos, memorias, fichas y mentes.

## Diagnóstico (código leído en `antesala`, 25-12-2026)

1. **La pantalla de Observabilidad estaba cerrada.** El trabajo ya estaba en `main`, pero la app exigía `VITE_CONNECTION_PILOT`, que la publicación no define: en la web publicada quedaba en `false`. Corregido en la misma rama que este documento; el acceso lo sigue decidiendo el servidor (solo administradores).
2. **Una vez abierta, enseña cifras y no contenido.** Es una decisión de diseño: «nunca mensajes de chat, prompts ni valores de claves» ([diseño](../../observabilidad/2026-12-24-diseno-ux-observabilidad.md)). Dirá cuántas memorias hay, no qué dicen.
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

**Se acepta cuando** el fundador abre a un profesional en el móvil, le pregunta algo en el chat y ve en «Mentes» qué ficha y qué recuerdos usó para contestar.
