# Cliente de ejemplo

Estructura para provisionar un cliente nuevo.

## Uso

    pnpm provision-client _example

## Contenido

- `config.json`: configuracion del cliente (nombre, admin inicial).
- `sops/`: ficheros .json de SOPs. Se POSTean a /api/sops.
- `skills/`: subdirectorios con SKILL.md + main.py. Se copian a apps/computer/workspace-template/skills/.
- `docs/`: documentos que se importan a la carpeta de files del cliente.
- `users.json`: lista de usuarios a crear (opcional, ademas del admin).

## Formato de config.json

Los valores de este ejemplo son **placeholders, no credenciales**: sustituye
`adminPassword` por una clave real antes de provisionar nada.

    {
      "name": "Agencia Ejemplo",
      "adminEmail": "admin@ejemplo.local",
      "adminPassword": "CAMBIAR-ESTA-POR-UNA-CLAVE-REAL",
      "adminName": "Administrador"
    }

## Formato de users.json

Los `password` tambien son placeholders: el provisionador los sube tal cual a
`POST /api/auth/users` y no avisa si alguien se deja la clave de ejemplo puesta.

    [
      { "email": "maria@ejemplo.local", "name": "Maria", "role": "user", "password": "12345678" },
      { "email": "juan@ejemplo.local", "name": "Juan", "role": "user", "password": "12345678" }
    ]

## Provision

Desde la raiz del repo, con el backend corriendo y `ADMIN_EMAIL`/`ADMIN_PASSWORD` en `.env`:

    pnpm provision-client clientes/_example

Esto crea usuario admin (si no existe), carga SOPs, registra skills, siembra memorias,
importa únicamente los roles explícitamente configurados (si los hay) y sube los documentos de `docs/` al RAG del owner.

## Estructura

- `config.json`   — nombre y admin inicial del cliente.
- `users.json`    — cuentas adicionales.
- `memorias.json` — conocimiento base (tono, condiciones, politicas).
- `agentes.json`  — opcional, solo roles explícitamente definidos para ese cliente. No hay catálogo base ni copia automática.
- `sops/`         — procedimientos del cliente (.json).
- `skills/`       — skills Python del cliente.
- `docs/`         — documentos a indexar en RAG.
