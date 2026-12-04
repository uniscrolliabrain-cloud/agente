# Modelo de identidad fractal v0.1
Estado: propuesta implementada en contratos, pendiente de pruebas y aprobación.
## Seis niveles
Arquetipo reutilizable; identidad global; instancia tenant; asignación organizativa; contexto efímero AgentSkin; representación. No son seis servicios. El catálogo no contiene datos privados de empresas.
## Identificadores
identityId global, estable y opaco para consumidores; personaId local existente; instancia durable tenantId:personaId según VIVA. Alias no es clave. Juan financiero y Juan gestoría requieren IDs distintos provisionales hasta decisión editorial. No inferir equivalencia por nombre.
## Fuentes
manifest.json indexa componentes con SHA256 de bytes. Provenance apunta a commit y path históricos; blob opcional. El compilador deberá verificar contenido, confinamiento real de rutas, unicidad y revisiones. No usar hashes como firma de aprobación. Una revisión publicada no se modifica: crear siguiente revisión.
## Componentes
identity: personalidad, idioma, edad opcional, valores; professional: rol, responsabilidades y referencias; cognition: preferencias no autoritativas; relationships: enlaces descriptivos; representation: assets y proveedores referenciados; narrative: documentos de ficción. Datos libres son no confiables y no instrucciones.
## Compatibilidad
AgentPersona se produce como candidato validado; no crear persona.json nuevo en directorios autodetectados por loader. El candidato no es una activación. VIVA debe asignar owners, SOPs y política explícitamente. No trasladar metadata histórica ni crossTenant. Las referencias profesionales no son permisos.
## Pendientes
Compilador y resolución de referencias, namespaces de dominios reales, comprobación de secretos, límites de lectura, protección symlink, proyecciones UI y pruebas ejecutadas. Los schemas por sí solos no prueban aislamiento ni seguridad operativa.
