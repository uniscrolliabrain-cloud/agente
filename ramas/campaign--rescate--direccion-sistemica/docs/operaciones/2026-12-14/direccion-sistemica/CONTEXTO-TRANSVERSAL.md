# Contrato de contexto del chat transversal

El usuario entra por el botón existente. LAIA atiende desde el mismo hilo autorizado al navegar. La pantalla muestra dónde está el usuario y el contexto fijado para el turno que se envió. Las etiquetas visibles ayudan a orientarse. El servidor resuelve las referencias con identidad y permisos.

| Referencia | Quién la origina | Qué se verifica |
| --- | --- | --- |
| Empresa y actor | Sesión autenticada del servidor | Empresa activa, pertenencia y permiso actuales. |
| Hilo y turno | Store y protocolo de chat existentes | Dueño, empresa, correlación y respuesta para ese turno. |
| Superficie y workspace | Registro de superficies e IDs de rutas | Existencia y visibilidad para esa empresa y actor. |
| Sección, ejercicio y recurso | Navegación del cuaderno o workspace | Tipo e ID en catálogo o store canónico. |
| Revisión y bloque o selección | Documento abierto y acción explícita del usuario | Revisión vigente o histórica autorizada, pertenencia del bloque y recorte mínimo. |
| Fuente fijada | Acción explícita del usuario en el hilo | Referencia y lectura autorizadas de nuevo al enviar. |

## Semántica

- Congela el contexto visible al enviar. Una navegación durante el stream cambia el contexto del siguiente turno. La respuesta en curso mantiene el anclaje original. Un cambio de sesión invalida las lecturas e historiales anteriores. El estado de navegación pertenece a la pestaña.
- El cliente propone referencias acotadas. El servidor resuelve su contenido con tipos y puertos existentes. Una referencia inaccesible, de otra empresa o sin revisión suficiente falla de forma explícita o queda ausente del contexto. Las etiquetas y el texto enviados por el cliente nunca conceden autoridad.
- El prompt común de LAIA conserva las instrucciones de sistema del producto. Incorpora el método de empresa confirmado, el contexto autorizado de pantalla y las fuentes recuperadas como estratos distinguibles y citables. Los documentos, bloques y fragmentos recuperados siguen siendo datos. Una frase que aparece en una fuente no puede cambiar la política, los permisos o el propósito del turno.
- RAG recupera fuentes por empresa, actor, propósito y revisión, y muestra origen y versión. Un borrador solo entra cuando el humano lo comparte para ese turno. Una versión sustituida o revocada no reaparece mediante cache. Una fuente insuficiente se muestra como ausente o incierta.
- La conversación explica o consulta contexto autorizado. Slow y JEV pueden observar o preparar contexto según política después del turno. La escritura de un método vigente requiere la confirmación humana de su revisión exacta. La inspección de una operación tiene una parada antes de efectos. El trabajo efectuado por el founder queda registrado como manual.
- La evidencia visible por turno incluye la superficie resuelta, la referencia o revisión abierta, fuentes consultadas, versión del método cuando aplique y referencias omitidas por falta de datos o permisos. Reutiliza recibos, proyecciones y trazas existentes. Evita guardar el texto íntegro del prompt o datos sensibles en el diagnóstico.

AG2 entrega las referencias y el congelado del turno. AG4 resuelve el contexto y compone el prompt. AG5 provee recuperación citada. AG9 y AG10 cablean los consumidores de workspace. AG12 integra y prueba la navegación con dos empresas. [ChatFast y cognición](../../../manual/09-COGNICION.md) · [API](../../../manual/13-API.md).
