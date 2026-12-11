# Runbook — NO EJECUTADO
## Patrón real
AGENTS.md, docs/agent-context/ESTADO.md, scripts/bootstrap-agency.ts, scripts/pmv-agentes.ts, clientes/agntia-iadev y clientes/agntia-sevende. El bootstrap carga agency.json, team.json, sops.ts y persona.json; requiere al menos una SOP. El PMV usa identidad, profesional y cognición desde blobs Git comprometidos, compila, publica y activa con aprobación. IDs gobernados: maitreya-maitreya, no maitreya operativo. No se requiere bundle manual para bootstrap.
## Owner
Confirmar email OAuth exacto del founder; introducir en entorno privado OWNER_EMAIL. Alternativa: fichero privado agntiapro-tenant/instalacion/humanos/maitreya.json según humansSchema, exactamente un owner; no copiar aquí. No crear usuarios por defecto. No cambiar pertenencias primarias sin revisar el bootstrap vigente.
## Comandos
```bash
pnpm bootstrap:agency --profile=clientes/maitreya/agency.json --admin="$OWNER_EMAIL" --plan
```
Validar primero en entorno local aislado y verificar roster/identidad/tenant. Solo tras aprobación de founder y entorno DB explícitamente verificado:
```bash
pnpm bootstrap:agency --profile=clientes/maitreya/agency.json --admin="$OWNER_EMAIL"
pnpm pmv:agentes publicar --empresa=maitreya --tenant maitreya --email "$OWNER_EMAIL" --confirmo
```
El segundo comando concede activación al owner/admin verificado y usa sopIds vacíos en activación gobernada: no confundir conversación con ejecución de SOP. Confirmar comportamiento con un roster de una persona; los tests PMV históricos pueden asumir cinco. No usar --force. No tocar Fly/Doppler ni secrets desde esta rama. Si procede y tras autorización, añadir maitreya a COGNITION_V2_PERSONA_TENANTS preservando los existentes, no a COGNITION_V2_TENANTS. No ignorar barrera RLS. Verificar login, switch-tenant, chat híbrido, no acceso cruzado, preservación de miembros y SOP inactiva. No publicar ni instalar si falla un gate.
