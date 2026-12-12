# AG3 — Empresa, organización, objetivos y agenda

Rama exclusiva: plano/ag3-cierre-final-empresa. Lee ../../README.md, ../../00-CONTEXTO.md, ../../01-PROMPT-COMUN.md, ../../02-PROPIEDAD.md, ../../03-CONVERGENCIA.md, ../../04-INFORMES.md y ../../05-TRAZABILIDAD.md.

Misión: C9, A11/A12/A16, B03/B04/B05, A20 PS3, dogfooding de definiciones, proyecciones y persistencia empresarial.
Fuentes: lo_que_falta.md §§5,6,12,16,17; AG4-MT07-HANDOFF, DEFINICION-EMPRESA, B05, audits/14.md, MT-02.
Propiedad: packages/domain/src/company-*, business/company-schema-store.ts, engine/agents/personas/* salvo screen-reader y port voz acordado, scripts/lib/viva-* y agency-bootstrap, build-applier, business/graph, form-builder, workspace/generator y clientes/<tenant> definiciones. assignments/service.ts, service.ts, scheduler y db-tenant: solicitar reserva; autoridad/políticas Claude.

## Secuencia obligatoria
- [MT01](MT01.md): Esquema empresarial y legado
- [MT02](MT02.md): C9 y definición de tres empresas
- [MT03](MT03.md): Compilador y materialización revisada
- [MT04](MT04.md): Organización FRACTAL/AGNTES
- [MT05](MT05.md): Objetivos e hitos B05
- [MT06](MT06.md): Agenda, programación y evolución
- [MT07](MT07.md): Materialización y certificación empresarial

Lee ../../UPDATE-KERNEL.md, ledger y commits. Continúa MT en curso o siguiente pendiente; no reinicies entregas. En cada «sigue» ejecuta el siguiente. Mantén LEDGER.md. No repitas auditorías ni hagas merge main. Dependencia no resuelta: anota, prueba por puerto y sigue. MT07 entrega a AG1 para integración.

## Actualización vinculante del kernel (12 diciembre)
- MT01: Preservar seis commits AG3 hasta 2d32f24a, normalización y consumidores; completar MT01 y pruebas sobre base actual, no reiniciar ni migrar datos.
- MT02: Consumir procedureSchema, triggerSchema, authorityRuleSchema existentes; C9 con pins reales. Tres empresas objetivo; Maitreya nuevo tenant en main, prueba no regresión sin reescribir signup.
- MT03: Publicar procedimientos/reglas por revisión existente, scope y CAS. createGatePorts lee procedures en partición kernel y bundle; acordar storage con Claude, no escritura atajo. v2 con aprobación por paso denegado.
- MT04: Conservar perfiles y pins Maitreya; executorRoleId refiere rol activo y herramientas autorizadas, no persona inferida.
- MT05: C4 v2 con target y versión/digest y rol resuelto; accepted no es achieved. Probar plan vacío, omitidos, pausa, replay y recibo terminal; no createTask directo para efectos.
- MT06: triggerSchema y system ya existen; proyecciones y propuestas por puerta solo con F2 autorizado. Sin principal se deniega; no activar cron/webhooks ni crear scheduler.
- MT07: Certificar tres empresas y regresión Maitreya; C9→bundle→C4→operation/SOP→recibo. No absorción de nuevo tenant como campaña.
