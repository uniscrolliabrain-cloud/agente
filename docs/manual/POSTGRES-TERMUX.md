# PostgreSQL local en Termux

Fuente de conexión: `~/agente/.env`, variable DATABASE_URL. No copiar ni imprimir secretos. El preparador externo inicia el clúster local. No asumir puerto, usuario ni socket: el comando los extrae de la URL. No usar la conexión TCP ni una URL cloud como alternativa.

## Operación
- `agntia`: arranque normal.
- `agntia exit`: parada ordenada.
- `agntia db status`: conexión y configuración efectiva.
- `agntia db agentes`: instancias instaladas, no catálogo de disco.
- `agntia db empresas`: registro de tenants.
- `agntia db inventario`: tipos físicos y recuentos.
- `agntia db`: consola SQL con transacciones de solo lectura por defecto.

Arrancar primero Agntia si PostgreSQL está detenido. No modificar datos mediante la consola de diagnóstico. No usar salida con secretos en informes.

## Contratos comprobados en código
- records, owner=system, kind=persona-instances, id=tenantId:personaId. Fuente: apps/server/src/kernel/personas-bootstrap.ts.
- records, owner=system, kind=tenant-membership: registro empresarial. Fuente: scripts/provision-agntia.ts.
- user-tenants y tenant-membership/default: membresías y empresa predeterminada.
- Los demás tipos deben identificarse con inventario y contrastarse con sus productores; no inferir por nombre.

## Pendientes de certificación
Conexión y consultas en OPPO, inventario real, procedimiento de backup/restauración ya existente en campaña de persistencia. No ejecutar borrados ni migraciones hasta verificar respaldo y dependencias. El comando backup no está implementado en este corte.

## Recuperación explícita del equipo

`agntia equipo --confirmo` reutiliza pmv-agentes publicar con la cuenta personal y tenant agntia. No crea empresa ni usuario. Requiere PostgreSQL iniciado. No cambia activaciones existentes ni reactiva revocaciones. Revisar inventario antes y después; verificar Equipo y selector de chat. Si hay conflictos, detenerse y revisar recibos, no borrar filas. La salida SQL no certifica por sí sola el funcionamiento de la interfaz.

La publicación exige COGNITION_V2_PERSONA_TENANTS=agntia en el .env. Si una primera publicación queda interrumpida, el instalador nativo admite --solo con el identificador de roster, comprueba ausencia de head y rechaza revocaciones. No reactivar automáticamente. Reiniciar backend tras publicación y verificar los siete perfiles en Equipo y chat. La retirada del catálogo genérico ya está documentada en docs/legacy/docs/operaciones/agentes/RETIRADA-LEGACY.md; no repetirla. Las instancias persistidas antiguas requieren inventario real antes de retirar.
