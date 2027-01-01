# 03 — Admisión vs ejecución: puertas que no coinciden

## Hechos observados (de CAP-03, CAP-04, CAP-07)

- Los comandos de WorkspaceDispatcher están cerrados a propósito (mapa vacío, adaptador pendiente). Es un cierre de seguridad, no un bypass (CAP-03).
- El ciclo de patrones aprendidos llega a borrador aprobado, pero no se ha localizado el wiring productivo de staging/activación (CAP-04).
- La admisión de SOP (`createTask` / `sopCapabilityFence`) no exige ruta gobernada. El ejecutor sí la comprueba. Un SOP puede entrar en cola y fallar después con `SOP_GOVERNED_ADAPTER_REQUIRED` (CAP-07).
- El compilador de patrones sí rechaza antes cuando no hay ruta gobernada.

## Debilidades

- Fallos tardíos: el sistema admite algo que luego no puede ejecutar. El usuario (y el modelo) reciben un fallo opaco en lugar de una denegación temprana explicable.
- Circuitos de administración incompletos (patrones, comandos de workspace) hacen que capacidades o recetas queden en estados intermedios invisibles.
- La UI no tiene un motivo tipado que pueda mostrar cuando la admisión y la ejecución discrepan.

## Preguntas abiertas

- ¿Cuántos SOPs existentes en el tenant actual pasarían la admisión y fallarían en el ejecutor?
- ¿El fallo `SOP_GOVERNED_ADAPTER_REQUIRED` llega de alguna forma estructurada al chat o se colapsa en el error genérico?
- ¿Existe alguna superficie de administración que ya muestre el estado de patrones o comandos de workspace?

## Dirección de hardening (sin implementar)

- Compartir la validación de ruta gobernada entre compilador, admisión y ejecutor. Rechazar antes de encolar.
- Completar o exponer explícitamente los circuitos de administración incompletos (patrones, comandos de workspace) con estados tipados.
- Devolver motivos estructurados que la presentación del chat pueda proyectar.
