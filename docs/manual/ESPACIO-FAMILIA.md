# Espacio de un hijo del fundador (FAMILIA_V1)

- **Quién lo prepara:** solo el fundador, en Ajustes › Espacio de mi hijo. Escribe nombre, correo y lo que LAIA dirá sobre el cole. Esos datos viven en la base de datos, nunca en este repositorio, que es público.
- **Cómo entra:** enlace de un solo uso atado a su correo, válido siete días. Pone el correo y la contraseña dos veces. Después usa la entrada normal. Si olvida la contraseña, el fundador crea otro enlace.
- **Qué puede ver** (`users.family`, decidido por el fundador y comprobado en cada petición):
  - `completo`: su espacio y la empresa, como `member`. Nunca propietario, administrador ni Agntia Code.
  - `solo`: únicamente `/api/familia`; el resto de la API responde 403.
- **Bienvenida:** SOP `bienvenida-familia` v1 en `packages/domain/src/family-welcome.ts`. Se guarda por qué paso va. La voz sale de ElevenLabs y se guarda en `DATA_DIR/familia`; si falla, habla el navegador y el texto se ve siempre.
- **Conversación en su espacio:** `apps/server/src/family.ts`, separada de los hilos de la empresa. Límites y tono en `family-voice.ts`. Usa OpenRouter con `data_collection: "deny"` y `FAMILY_LLM_MODEL` o, si falta, DeepSeek. No usa el carril Fast de Meta, que permite aprender de lo enviado. Tope de 150 mensajes al día.
- **Dentro de la aplicación completa** habla con los profesionales de la empresa y se aplican los modelos normales, no estos límites.

Pruebas: `tests/family.test.ts`.
