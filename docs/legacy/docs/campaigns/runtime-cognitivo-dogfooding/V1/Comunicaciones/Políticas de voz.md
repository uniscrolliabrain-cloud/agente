# Comunicaciones · Políticas de voz

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Interruptores locales de autonomía y reglas.
Fuente: apps/web/src/workspaces/comunicaciones/ (telefono/TelefonoWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
POLÍTICAS SIMULADAS / Autonomía gradual · Reglas de voz / Estos interruptores no modifican SOPs ni políticas reales.

## 3. Qué mostrará al iniciar AgntiaPro

**Reglas de atención telefónica**

Horario: por definir para el canal.

Precios: consultar oferta vigente.

Compromisos: verificar alcance y disponibilidad.

Atención humana: respetar solicitud del interlocutor.

Grabación y transcripción: revisar condiciones antes de utilizar.

## 4. Cómo evolucionará

Se podrán editar criterios de atención, horarios, límites y excepciones conforme se decida el funcionamiento de la telefonía.

---

Referencia técnica anterior (fuera de la fase estática):


Versionar política y SOP, validar aplicabilidad y permisos; edición no equivale a habilitación.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
