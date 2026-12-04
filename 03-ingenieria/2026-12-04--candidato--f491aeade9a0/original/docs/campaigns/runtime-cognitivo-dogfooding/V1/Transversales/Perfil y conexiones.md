# Perfil y conexiones

Superficie transversal verificada, no contabilizada como workspace independiente.

## Qué hace actualmente
Edición de nombre, apariencia, contraseña y OAuth Google.
Fuente: apps/web/src/components/ProfileModal.tsx.

## Qué dice ahora
Google Workspace (Gmail, Calendar, Drive) / Conectar (lectura) / Conectar (escritura) / Desconectar.

## Propuesta inicial
Google: mostrar scopes y estado real de conexión; lectura y escritura diferenciadas. Proveedor probado históricamente; verificar sesión actual.

## Runtime futuro
Consultar googleStatus; consentimiento explícito, sin mostrar secretos.
Pendiente de convergencia y validación.
