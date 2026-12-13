# Hoja de ruta: fases, oleadas y aspectos

> Una oleada empieza cuando sus dependencias están en `main` (o en una rama
> integrable revisada). Dentro de una oleada, los aspectos pueden ir en
> paralelo salvo que compartan un fichero caliente (ver
> [05-COORDINACION.md](05-COORDINACION.md)).

## Fase 0 · Founder

- Desplegar `de7378c3` (CI verde `48362542099`) con el workflow certificado.
- Borrar las ramas integradas y crear la etiqueta `v0.3.0-rc.18` del repo tenant.
- ElevenLabs autorizado; certificar compatibilidad con Anam y regiones europeas de los proveedores y Fast.

## Fase 1 · Núcleo del concepto

### Oleada 1 · Red de seguridad y fallos urgentes

| Aspecto | Qué | Depende de |
| --- | --- | --- |
| [A01](aspectos/A01-registro-capacidades.md) | Registro de capacidades con tests | — |
| [A19](aspectos/A19-multiempresa-pendiente.md) | Hilos de chat por empresa (urgente con clientes reales) | — |
| [A20](aspectos/A20-bugs-rapidos.md) | Bugs rápidos | — |
| [A21](aspectos/A21-observer-diagnostico.md) | Observer y diagnóstico de interruptores | — |
| [B01](aspectos/B01-residuales-core-01-10.md) | Residuales de CORE 01–10 | — |

### Oleada 2 · Encender la consciencia

| Aspecto | Qué | Depende de |
| --- | --- | --- |
| [A02](aspectos/A02-encender-slow.md) | Encender Slow (turno → observación) | A01 |
| [A03](aspectos/A03-recibos-a-memoria.md) | Recibos del runtime → memoria | A01 |
| [B02](aspectos/B02-integrar-core-11.md) | Integrar CORE-11 (RAG, atención) | B01 |

### Oleada 3 · Columna vertebral (Slow → Kernel → Runtime)

| Aspecto | Qué | Depende de |
| --- | --- | --- |
| [A04](aspectos/A04-propuesta-operativa-slow.md) | Propuesta operativa de Slow | A02 |
| [A05](aspectos/A05-kernel-authorize.md) | Puerta única de autoridad | A04 |
| [A06](aspectos/A06-actionservice-generico.md) | Aprobaciones genéricas (no solo Google) | A05 |
| [A07](aspectos/A07-sop-paso-capacidad.md) | Paso de SOP = capacidad | A05 |

### Oleada 4 · Capacidades

| Aspecto | Qué | Depende de |
| --- | --- | --- |
| [A08](aspectos/A08-instalacion-capacidades.md) | Instalación desde paquetes (repos hijos) | A07 |
| [B06](aspectos/B06-ejecutar-audit-15.md) | Audit 15 (repos hijos) | B01, A07 |
| [A09](aspectos/A09-skills-vm.md) | Skills de la VM como capacidades | A08 |
| [B08](aspectos/B08-auditar-16.md) | Audit 16 (integraciones, canales, Anam, Composio) | — |

### Oleada 5 · La empresa

| Aspecto | Qué | Depende de |
| --- | --- | --- |
| [A11](aspectos/A11-modelo-procesos.md) | Modelo de procesos (definición de empresa) | — (puede empezar antes: es diseño) |
| [B03](aspectos/B03-integrar-core-12.md) | Integrar CORE-12 (compilador) | B01 |
| [B04](aspectos/B04-integrar-core-13.md) | Integrar CORE-13 (organización) | B02, B03 |
| [A12](aspectos/A12-compilador-empresa.md) | Compilador de empresa en el producto | A11, B03 |
| [A13](aspectos/A13-aprendizaje-a-sop.md) | Aprendizaje → SOP | A07 |
| [A14](aspectos/A14-conocimiento-empresa.md) | Conocimiento de empresa compartido | A02, A03, B02 |
| [B05](aspectos/B05-ejecutar-audit-14.md) | Audit 14 (objetivos, programación, coordinación) | B01, A05 |

### Oleada 6 · Experiencia y canales

| Aspecto | Qué | Depende de |
| --- | --- | --- |
| [A10](aspectos/A10-chat-v2-borrar-v1.md) | Todo el chat por V2 y borrar V1 | A01, A04, A05 |
| [A15](aspectos/A15-voz-v2-avatar.md) | Voz V2 y avatar Anam (latencia protegida) | A02 |
| [A16](aspectos/A16-agenda-empleados.md) | Agenda de los empleados digitales | A07, A11 |
| [A17](aspectos/A17-vistas-por-intencion.md) | Interfaces servidas por intención | A04 |
| [A18](aspectos/A18-escrituras-espacios.md) | Escrituras de los espacios | A05 |
| [B07](aspectos/B07-ejecutar-audit-17.md) | Audit 17 (superficies y workspaces) | B01 |
| [B09](aspectos/B09-auditar-18.md) | Audit 18 (Agntia Code) | — |
| [B10](aspectos/B10-auditar-19.md) | Audit 19 (observer e infraestructura) | A21 |

### Oleada 7 · Cierre de la fase 1

| Aspecto | Qué | Depende de |
| --- | --- | --- |
| [B11](aspectos/B11-auditar-20.md) | Audit 20: convergencia de punta a punta en las tres empresas | todo lo anterior |
| [A22](aspectos/A22-limpieza-muertos.md) | Primera limpieza de muertos confirmados | A01, A10 |

## Fase 2 · Jardinería

Refactor, limpieza profunda, documentación a `legacy/` y documentación nueva:
[jardineria/00-CAMPANA.md](jardineria/00-CAMPANA.md) (J00–J19).

## Fase 3 · La chicha

No tiene aspectos todavía; se planifica al cerrar la fase 2 a partir del
dogfooding:
capacidades reales en los repos hijos; definiciones de las tres empresas;
grafo multicapa unificado; humanización completa (avatar, identidad visual,
proactividad); coordinación entre empleados digitales; conexión del
software de los clientes; autonomía gradual medida (modo sombra);
producto y operación (alta de clientes, facturación real, certificaciones,
coste de LLM).
