# Instalación — pendiente de ejecución
Clon de Agntia con cinco profesionales y tres humanos. Crear en repositorio privado agntiapro-tenant/instalacion/humanos/maitreya.json un array de tres entradas según humansSchema: email, name, role (owner, admin, admin), responsibility opcional. Confirmar los tres correos antes de ampliar el equipo; inicialmente solo el owner; no versionar contraseñas. El bootstrap --create-users usa contraseña aleatoria inutilizable y presupone OAuth: no sirve por sí solo para el acceso solicitado. Verificar proveedor de autenticación real y procedimiento nativo de creación/cambio de contraseña antes de alta. No cambiar el proveedor global para resolver un solo tenant.

```bash
pnpm bootstrap:agency --profile=clientes/maitreya/agency.json --humans=../agntiapro-tenant/instalacion/humanos/maitreya.json --plan
```
Una vez creadas o resueltas las tres identidades con acceso válido, y con autorización y DB verificada:
```bash
pnpm bootstrap:agency --profile=clientes/maitreya/agency.json --humans=../agntiapro-tenant/instalacion/humanos/maitreya.json
pnpm pmv:agentes publicar --empresa=maitreya --tenant maitreya --email "$OWNER_EMAIL,$ADMIN1_EMAIL,$ADMIN2_EMAIL" --confirmo
```
No usar --force. Verificar que las SOPs clonadas permanecen inactivas y que no se alteran membresías primarias de otras empresas. Añadir maitreya a COGNITION_V2_PERSONA_TENANTS solo si procede y con autorización; no COGNITION_V2_TENANTS. No ignorar barrera RLS. Comprobar login, cambio de contraseña, switch-tenant, chat híbrido y aislamiento. Perfiles clonados pendientes de adaptación; no abrir atención pública todavía.

## PMV de alta privada (código en apps/server/src/maitreya-signup.ts)
Configurar en el entorno autorizado MAITREYA_OWNER_EMAIL y MAITREYA_RECOVERY_EMAIL (no se versionan), RESEND_API_KEY y EMAIL_FROM verificado. Solo AUTH_PROVIDER=session. Abrir /api/auth/maitreya/signup en el origen del API; contraseña nueva de 8 caracteres o más (recomendado 12 o más), repetir, confirmar en correo de recuperación y luego login normal. Solo crea un humano con rol de plataforma user y membership owner. Cinco personas operativas clonadas sin SOPs habilitadas; publicación gobernada posterior con pmv:agentes. No concede permisos globales. Pendiente tests, verificación de correo real y despliegue. No introducir contraseñas en commits.
