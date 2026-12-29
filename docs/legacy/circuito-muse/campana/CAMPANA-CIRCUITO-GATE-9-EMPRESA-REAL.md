# Gate 9 — Empresa real: seguridad operativa antes de exposición externa

Campaña: extensión de cierre del circuito. Simulación documental en `Muse`; nada construido.
Alcance: proteger el entorno real de AgntiaPro y a sus usuarios autorizados. No presupone comercialización multi-tenant.

## Diagnóstico a revalidar

La auditoría anterior reportó secreto literal en repo, autenticación/sesiones mejorables, membresía fail-open, permisos incompletos y ausencia de matriz de baja/traspaso. Son hallazgos de alta prioridad si siguen presentes; Freebuf debe confirmar estado, exposición, alcance y mitigación sin publicar secretos ni reproducirlos en logs.

## Contrato

1. Escaneo de secretos en historia y árbol; rotación de cualquier credencial expuesta con plan aprobado. No copiar el valor a documentación ni a issues.
2. Autenticación: recuperación de cuenta, sesiones revocables, almacenamiento seguro, expiración y MFA según exposición. La membresía/tenant no resuelta falla cerrado.
3. Autorización: matriz explícita de roles y acciones; separar identidad de persona/personaje; baja revoca acceso sin borrar atribución histórica.
4. Aislamiento: probar los límites que realmente existan (tenant, usuario, archivos, backups, conectores, memoria). Si hoy es instalación propia, demostrar aislamiento entre usuarios/roles y no crear un sistema multiempresa nuevo por anticipación.
5. Bootstrap: datos y SOPs de AgntiaPro no se propagan a otro entorno por defecto. Plantillas reutilizables deben separar estructura de contenido privado.
6. Aprobaciones sensibles: dinero, exportación, borrado, envío externo y cambios de permisos requieren autoridad explícita y auditada.

## Puertas

- No se exponen credenciales en artefactos, logs o prompts.
- Membresía y autorización no resueltas fallan cerrado.
- Baja revoca sesiones y accesos; la historia operativa permanece atribuida según retención.
- Dos usuarios/roles adversariales no cruzan datos privados.
- Backup/restauración y exportación respetan permisos y cifrado.

## No hacer

No ejecutar rotación o purga de historia sin autorización de Alfonso; no publicar hallazgos secretos; no implantar multi-tenancy comercial como consecuencia automática de este gate.
