# Dirección sistémica de empresas compiladas

El founder diseña startups y dirige su arquitectura de procesos. Usa Mi Empresa para describir la empresa, probar sus procesos con trabajo manual, enseñar su método a LAIA y consolidar en software lo que haya validado. Los doce agentes de código preparan el producto. El trabajo empresarial, las revisiones vigentes y la publicación quedan en manos del founder.

## Sesión que queremos habilitar

1. Abre cualquiera de los 64 ejercicios y guarda su definición como un documento breve con revisión.
2. Pulsa el **chat transversal**. LAIA recibe dónde está, qué documento abrió y qué versión eligió. Puede explicarle su método citando las fuentes.
3. Corrige el método y conserva una revisión explícitamente. Vuelve a preguntar desde un workspace. Usa el mismo hilo y LAIA recibe el nuevo contexto sin mezclarlo con el turno anterior.
4. Inspecciona una operación del proceso. Ve su capacidad, sus requisitos y los chequeos que realizó el Kernel y la preparación del Runtime. El ensayo se detiene antes de despachar.
5. Hace el trabajo en el workspace y registra el resultado manual con su autor y procedencia. Revisa una vista previa de la empresa compilada y compara los cambios propuestos con el documento de origen.

LAIA es suficiente para toda la sesión. Los departamentos organizan métodos y datos. Elegir otro profesional es opcional y no es gate de esta campaña. Apertura de chat, continuidad de hilo, contexto de navegación, RAG y prompts transversales constituyen el primer corte útil.

## Punto de partida

- `main` certificado en `5c6e9cb0`. La base incorpora `8b1d8aed`, la corrección que valida el hilo recordado contra la lista de la empresa activa. Web typecheck, build y tres escenarios de navegador del arreglo pasaron. Falta comprobar la sesión real del founder. [CI de main](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49289025477) · [Corrección de chat](https://github.com/uniscrolliabrain-cloud/agente/commit/8b1d8aed5457879526d3078f4cc875864daf03d2).
- El cuaderno dispone de 64 ejercicios y guarda por empresa y versión. Su chat lateral usa el hilo general y hoy antepone la sección y el ejercicio al texto del usuario. La misión transversal proporciona referencias verificables usando el botón y el hilo existentes. [Cuaderno](../../../../apps/web/src/workspaces/company-v2/CompanyNotebook.tsx) · [API de chat](../../../../apps/web/src/api/chat.ts).
- Fast, Slow, el grafo, RAG y el runtime tienen contratos existentes. VIVA C10 demuestra un circuito sintético con un efecto interno. CORE12 se conserva como patrimonio de trabajo. Su entrega `2276b39c` tiene PG17 verde y 24 fallos de la suite general. [C10](../../../../tests/viva-c10-positive-slice.test.ts) · [Archivo CORE12](../12-40Z-CORE12/FICHA.md) · [CI de CORE12](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49284619351).
- Claude mantiene la observabilidad y los workflows de auditoría. Esta campaña aprovecha las trazas y representaciones existentes. [Operaciones](../../../manual/14-OPERACIONES.md).

## Arranque de los agentes

Comparte `campaign/direccion-sistemica-contexto`. Cada agente encuentra su identificador de `ag1` a `ag12` en el [índice](AGENTES.md), sigue su misión y trabaja en su rama. Empieza MT01 en cuanto toma el encargo. El último MT entrega todos sus commits y su informe a `campaign/direccion-sistemica-entrega`. Founder y Codex reúnen los cruces funcionales y ejecutan tests, typecheck y CI después de la recepción. [Protocolo](PROTOCOLO.md) · [Ledger](LEDGER.md).

## Aceptación final

La prueba de referencia comienza en Relaciones → Clientes. El founder escribe cómo evalúa una oportunidad, consulta a LAIA, corrige el método y confirma la revisión. Sigue hablando al navegar a un proyecto y regresar. El hilo permanece, el documento no se mezcla con otro y cada turno muestra sus fuentes y el contexto que usó. Puede inspeccionar la operación y registrar manualmente lo que hizo. Una segunda empresa con el mismo actor y referencias coincidentes comprueba el aislamiento. El ensayo de operación deja cero despachos. [Contrato del chat transversal](CONTEXTO-TRANSVERSAL.md).
