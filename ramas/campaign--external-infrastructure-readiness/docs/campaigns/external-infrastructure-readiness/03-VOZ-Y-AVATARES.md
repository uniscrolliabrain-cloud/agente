# MT03 · Voz y avatares

| Proveedor | Evidencia actual | Pendiente |
| --- | --- | --- |
| ElevenLabs | Catálogo paginado 200 y voz de `ELEVENLABS_VOICE_ID` verificada por GET individual. | Suscripción 401; cuota, coste, región, TTS streaming y transcripción por probar. |
| Anam | Catálogos 200: 10 avatares y 3 personas en las respuestas. | Avatar configurado `ANAM_AVATAR_ID_2` sin coincidencia observada y GET individual 404. |
| Vapi | Lista de asistentes 200 con una entrada. | `VAPI_ASSISTANT_ID`, número saliente y firma de webhook pendientes en la configuración visible. |

Los identificadores custodiados se referencian por nombre de configuración. No se crearon sesiones,
tokens efímeros para clientes, llamadas ni audio facturable. La compatibilidad ElevenLabs ↔ Anam sigue
pendiente. Un catálogo por proveedor no verifica que acepte audio del otro, voz personalizada o el formato
de audio de baja latencia. La región EU, retención y coste se deciden con plan y prueba aislada.

## Contrato de la futura integración

- [AvatarProviderPort](../../../apps/server/src/engine/voice-v2/contracts.ts) crea sesión, devuelve token
  efímero y caducidad, interrumpe por epoch y cierra con `AbortSignal`. El proveedor permanece en el
  estado de no verificado hasta una evidencia real de estas operaciones.
- El coordinador valida consentimiento, sesión, versión, identidad y contexto. La transcripción final
  entra al `SharedFastVoicePort` y Fast entrega texto y recibo. TTS/avatar reproducen la respuesta.
- A15 implementa la prueba con audio sintético, modelo Fast V2 como único cerebro, cancelación, timeout,
  protección de sesión y latencia de primera respuesta. Para integración cruzada confirmar el modo de
  Anam que admite audio externo o una voz ElevenLabs oficialmente soportada, con el proveedor y región exactos.
- Proveedores de transcripción candidatos son ElevenLabs Scribe, OpenAI y Gemini audio. No se ha certificado
  una sesión o stream de transcripción de esos proveedores. El audio de cliente requiere consentimiento
  y política de retención independiente del permiso de una API key.
- El [cliente Vapi](../../../packages/integrations/src/vapi.ts) y sus [rutas](../../../apps/server/src/voice-routes.ts)
  siguen siendo el adaptador de telefonía. A10 y A15 conservan sus propios puntos de montaje y UI.

[Anam API](https://docs.anam.ai/) · [ElevenLabs](https://elevenlabs.io/docs/) · [Vapi](https://docs.vapi.ai/)
