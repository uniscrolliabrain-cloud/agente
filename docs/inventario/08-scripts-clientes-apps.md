# 08 · Scripts, clientes, worker, Computer, ui-lab

> 2026-12-09 · `main` `de7378c3` · scripts 70 ficheros / 11.195 l; clientes
> 1.261 l (+ personas); apps/worker 1.157 l; apps/computer 625 l (+ skills
> Python); apps/ui-lab 6.299 l.
> Profundidad: cabeceras de todos los scripts de alta/compilación; estructura
> de `clientes/`; inventario de skills de Computer y scripts de ui-lab.
> **No leído línea a línea**: el cuerpo de los scripts, el worker de
> navegador, las skills Python.

## 1. El compilador de empresas que existe hoy (scripts)

No hay compilador en el producto. Lo que hace de compilador son scripts que
se ejecutan a mano contra un servidor arrancado:

| Script | Lee | Escribe | Papel |
| --- | --- | --- | --- |
| `bootstrap-agency.ts` + `lib/agency-bootstrap.ts` (469 l) | `clientes/<slug>/agency.json`, `sops.ts`, `team.json`, `personas/` | Tenant, owner, memorias V1 de la empresa (quién es, qué vende, precios, tono, límites), esquema de negocio, SOPs | **alta principal de las tres empresas** |
| `pmv-agentes.ts` (450 l) | personas de `clientes/` | Publica y activa los 5 profesionales digitales; chat por terminal | publicación de personas (V2) |
| `provision-agntia.ts` | entorno | Primer tenant y owner sin admin previo | arranque |
| `provision-client.ts` | `clientes/<x>/` formato `_example` | Cliente nuevo por API (plan sin escrituras si está bloqueado) | formato alternativo |
| `provision-vertical-slice.ts`, `provision-acme-tenant.ts`, `seed-acme.ts`, `seed-demo.ts` | plantillas / ACME | Datos de demo y del vertical slice | demo |
| `seed-business-schema.ts`, `seed-sops-agency.ts`, `seed-agency.ts` | `clientes/agntia/*` | Esquema y SOPs por API | sembrado |
| `lib/viva-domain-plan.ts`, `viva-domain-publication.ts` | definiciones de la empresa | Plan de dominio (ontología, entidades, relaciones, léxico, bundle de capacidades) y su publicación | compilación de dominio (offline) |
| `lib/viva-actor-publication.ts`, `viva-actor-activation.ts` | personas | Publicación/activación de actores | personas |
| `viva-reconcile*.ts`, `lib/viva-reconciliation.ts`, `viva-representation-inventory.ts` | catálogos | Reconciliación descriptiva | sin autoridad |
| `provision-whatsapp.ts`, `connections.ts` | credenciales | Conexiones | operación |

Otros: migraciones (`migrate-*`, `backfill-*`, `drop-tenant-id-column`),
copias (`backup*`, `restore`, `rollback`), release y gates (`release-*`,
`gate-*`, `smoke-deploy`, `verify-*`, `secrets-check`), diagnóstico,
`fix-mojibake.mjs` (existe un arreglador de codificación, ver B-01-05),
auditorías (`audits/`, `ci/`).

## 2. `clientes/`: tres formatos de definición de empresa

| Formato | Ficheros | Script | Empresas |
| --- | --- | --- | --- |
| Agencia | `agency.json` (oferta, ICP, precios, tono, límites, pipeline), `team.json` (persona → SOPs), `sops.ts`, `personas/`, `communication-cards.json` | `bootstrap-agency` | `agntia`, `agntia-iadev`, `agntia-sevende` |
| Cliente | `config.json`, `agentes.json`, `memorias.json`, `users.json`, `skills/`, `sops/`, `docs/` | `provision-client` | `_example` |
| Vertical slice | `vertical-slice.example.json` | `provision-vertical-slice` | `_template` |

Más `_base/` (agentes y SOPs pendientes), `_academia/sops-academia.ts`
(SOPs compartidos de las academias) y `default/ontology.json`.

Lo que **ningún formato** recoge: procesos (quién/qué/cuándo/disparador),
reglas evento → SOP, permisos por rol, eventos propios de la empresa.

En Fly, `clientes/` no va en la imagen: `AGENTE_CLIENTS_DIR=/data/clientes`
(volumen) — lo que está en el repo y lo que está desplegado pueden diferir.

## 3. Apps auxiliares

| App | Qué es | Estado |
| --- | --- | --- |
| `apps/worker` | Navegador Playwright aislado (proxy, descargas, red) para monitores y lectura web | vivo; `demo-entry.ts` para demo |
| `apps/computer` | Imágenes del sandbox Computer y del servicio de Code (`Dockerfile*`), sandbox, sondas | Code: vivo; Computer: apagado en Fly |
| `apps/computer/workspace-template/skills/*` | 8 skills Python: facturación, factura, propuesta, auditoría web, alta de cliente, borradores para GMB, redes y WhatsApp | **capacidades de negocio reales escritas en Python**, inaccesibles: Computer apagado y SOPs con `skillId` rechazados en modo gobernado |
| `apps/ui-lab` | Prototipos, demo completa en GitHub Pages, scripts de QA (incluida la QA canónica de Vercel) | vivo (QA en CI) |
| `apps/site` | Sitio comercial (147 l) | vivo |

## 4. Fallos y desviaciones

| ID | Nivel | Dónde | Qué pasa | Arreglo propuesto |
| --- | --- | --- | --- | --- |
| A-08-01 | A | `scripts/*` | La compilación de empresas son scripts manuales contra un servidor arrancado; no hay compilador en el producto ni pipeline reproducible | Un compilador único (definición → plan revisable → publicación aprobada) dentro del producto, reutilizando `viva-domain-*` y `agency-bootstrap` |
| D-08-02 | D | `clientes/` | Tres formatos de definición de empresa | Uno solo, el de la definición de empresa |
| A-08-03 | A | `lib/agency-bootstrap.ts` | La identidad de la empresa se guarda como memorias V1 | Llevarla a la definición publicada y al contexto V2 |
| A-08-04 | A | `apps/computer/workspace-template/skills/*` | 8 capacidades de negocio en Python sin camino de ejecución en producción | Convertirlas en capacidades del registro (o moverlas a repos hijos) con adaptador gobernado |
| D-08-05 | D | `fly.toml` (`AGENTE_CLIENTS_DIR`) | `clientes/` desplegado vive en el volumen y puede no coincidir con el repo | La definición de empresa publicada en base de datos, versionada |
