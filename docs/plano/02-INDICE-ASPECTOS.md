# Índice de aspectos del plano

> Cada aspecto es un encargo autónomo para un agente. Todos exigen leer antes
> [01-CONTEXTO-TRANSVERSAL.md](01-CONTEXTO-TRANSVERSAL.md) y el
> [plano](00-PLANO-CONCEPTO-FINAL.md).

| Aspecto | Título | Capa | Depende de |
| --- | --- | --- | --- |
| [A01](aspectos/A01-registro-capacidades.md) | Registro de capacidades con tests | todas | — |
| [A02](aspectos/A02-encender-slow.md) | Encender Slow: turno → observación | 4 | A01 |
| [A03](aspectos/A03-recibos-a-memoria.md) | Recibos del runtime → memoria episódica/procedimental | 4 | A01 |
| [A04](aspectos/A04-propuesta-operativa-slow.md) | Contrato de propuesta operativa de Slow | 3 | A02 |
| [A05](aspectos/A05-kernel-authorize.md) | Fachada única de autoridad: Kernel.authorize | 3 | A04 |
| [A06](aspectos/A06-actionservice-generico.md) | ActionService genérico (no solo Google) | 3 | A05 |
| [A07](aspectos/A07-sop-paso-capacidad.md) | Paso de SOP = capacidad del bundle | 2-3 | A05 |
| [A08](aspectos/A08-instalacion-capacidades.md) | Instalación de capacidades desde paquete (repos hijos) | 2 | A07 |
| [A09](aspectos/A09-skills-vm.md) | Skills de la VM como capacidades | 2 | A08 |
| [A10](aspectos/A10-chat-v2-borrar-v1.md) | Todo el chat por V2 y borrado de V1 | 3-5 | A01, A04, A05 |
| [A11](aspectos/A11-modelo-procesos.md) | Modelo de procesos de la empresa (definición) | 1 | — |
| [A12](aspectos/A12-compilador-empresa.md) | Compilador de empresa en el producto | 1 | A11 |
| [A13](aspectos/A13-aprendizaje-a-sop.md) | Aprendizaje → SOP | 4 | A07 |
| [A14](aspectos/A14-conocimiento-empresa.md) | Conocimiento de empresa compartido | 4 | A02, A03 |
| [A15](aspectos/A15-voz-v2-avatar.md) | Montar voz V2 y avatar | 5 | A02 |
| [A16](aspectos/A16-agenda-empleados.md) | Agenda y horario de los empleados digitales | 5 | A07, A11 |
| [A17](aspectos/A17-vistas-por-intencion.md) | Interfaces servidas por intención | 5 | A04 |
| [A18](aspectos/A18-escrituras-espacios.md) | Escrituras de los espacios por el circuito | 5 | A05 |
| [A19](aspectos/A19-multiempresa-pendiente.md) | Multiempresa pendiente | 7 | — |
| [A20](aspectos/A20-bugs-rapidos.md) | Bugs rápidos | — | — |
| [A21](aspectos/A21-observer-diagnostico.md) | Observer encendido y diagnóstico de interruptores | 6 | — |
| [A22](aspectos/A22-limpieza-muertos.md) | Limpieza de código muerto confirmado | — | A01, A10 |

## Carriles que pueden ir en paralelo

- **Carril núcleo** (en orden): A01 → A02 → A04 → A05 → A06/A07 → A10.
- **Carril capacidades**: A07 → A08 → A09.
- **Carril consciencia**: A03 y A14 (tras A02), A13 (tras A07).
- **Carril empresa**: A11 → A12, y A16 (tras A07 y A11).
- **Carril experiencia**: A15 (tras A02), A17 (tras A04), A18 (tras A05).
- **Independientes, cuando quieras**: A19, A20, A21. A22 siempre al final.

## Reglas de coordinación

- Un agente por aspecto y rama. No toques la rama de otro.
- Si necesitas algo de otro aspecto, escríbelo en tu informe; no amplíes alcance.
- Ningún merge a `main` ni despliegue sin el founder.

## Grupo B · Audits pendientes integrados en el plano

> Estado de los 20 audits de producto (copias en [audits/](audits/)): 01–10 ejecutados y en `main` con residuales; 11–13 ejecutados en ramas sin integrar; 14, 15 y 17 auditados sin ejecutar; 16, 18, 19 y 20 sin auditar. **El plano manda sobre los audits.**

| Aspecto | Título | Depende de |
| --- | --- | --- |
| [B01](aspectos/B01-residuales-core-01-10.md) | Cerrar los residuales de CORE 01–10 | — |
| [B02](aspectos/B02-integrar-core-11.md) | Integrar CORE-11 (RAG, atención, contexto) | B01 |
| [B03](aspectos/B03-integrar-core-12.md) | Integrar CORE-12 (compilador empresarial) | B01 |
| [B04](aspectos/B04-integrar-core-13.md) | Integrar CORE-13 (organización fractal, profesionales, humanos) | B01 |
| [B05](aspectos/B05-ejecutar-audit-14.md) | Ejecutar el audit 14 (objetivos, programación, coordinación, evolución) | B01 |
| [B06](aspectos/B06-ejecutar-audit-15.md) | Ejecutar el audit 15 (repos hijos y capacidades verticales) | B01, A07 |
| [B07](aspectos/B07-ejecutar-audit-17.md) | Ejecutar el audit 17 (megaapps, workspaces, representación profesional) | B01 |
| [B08](aspectos/B08-auditar-16.md) | Auditar y ejecutar el 16 (integraciones, canales, proveedores) | — |
| [B09](aspectos/B09-auditar-18.md) | Auditar y ejecutar el 18 (Agntia Code) | — |
| [B10](aspectos/B10-auditar-19.md) | Auditar y ejecutar el 19 (observer, observabilidad, infraestructura, resiliencia) | — |
| [B11](aspectos/B11-auditar-20.md) | Auditar el 20 (convergencia integral, dogfooding y terminación) | A01–A22, B01–B10 |

Encaje con los carriles: B01 pronto (en paralelo con A01–A02); B02–B04 antes de A12/A14/A16; B05–B07 junto a A16/A08/A18; B08–B10 cuando quieras (independientes); B11 al final, justo antes de la jardinería.
