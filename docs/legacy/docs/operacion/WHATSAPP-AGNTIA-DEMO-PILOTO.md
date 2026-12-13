# WhatsApp real — Agntia-demo

1. Desplegar backend por el gate normal; no saltar fallo de replay concurrente.
2. Entrar de nuevo con GitHub, verificar owner y tenant agntia-demo.
3. Ejecutar prepareCanonicalWhatsAppPilot (engine/whatsapp-pilot-provision.js compilado) con Store del entorno Fly, primero apply=false. Validar plan y repetir con apply=true.
4. Instalar WHATSAPP_WEBHOOK_BINDINGS con el binding devuelto sin pisar canales existentes. No activar WHATSAPP_OUTBOUND_ENABLED.
5. Configurar Meta callback https://agntiapro-api.fly.dev/api/whatsapp/webhook y token de verificación existente. Suscribir messages tras provisionar.
6. Enviar mensaje de prueba autorizado desde el WhatsApp personal. Verificar inbox persistida, tarea de revisión humana, tenant correcto, deduplicación y visualización en Comunicaciones.
7. Salida con aprobación y allowlist requiere gate independiente.

La SOP solo autoriza ask_user. No crea contactos, no llama a un LLM ni envía respuestas. La demo no usa el canal real. No migrar registros ACME a datos reales.
