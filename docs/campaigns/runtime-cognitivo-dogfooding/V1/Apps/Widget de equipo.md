# Apps · Widget de equipo

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Lista de personajes y estados fijos.
Fuente: apps/web/src/workspaces/apps-launcher/ (LauncherWidgets.tsx; launcher-catalog.ts). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Marta · Conciliando cobros de octubre / Bruno · Preparando el informe de margen / Nora · Clasificando el correo de entrada.

## 3. Qué mostrará al iniciar AgntiaPro

**Equipo profesional**

| Perfil | Próximo asunto |
|---|---|
| LAIA | Organización del arranque |
| Marcos | Criterios de oportunidad |
| Pedro | Conexiones y marca |
| Antonio | Costes y precios |
| Juan | Documentación empresarial |

Asignaciones de jornada por organizar.

## 4. Cómo evolucionará

Mostrará la disponibilidad y el trabajo efectivamente asignado a cada perfil; no confundirá un perfil visible con actividad en curso.

---

Referencia técnica anterior (fuera de la fase estática):


Resolver actor/asignación y estado de trabajo real; no reutilizar fixture ni indicador vivo ficticio.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.
