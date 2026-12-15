# Ledger de recepción — DOGFOODING-02

Corte verificable: `a095da02719e60e5703c4af1c2b1d9986bfb1d02`.
REC = archivo de recepción localizado en Git; no equivale a certificación funcional ni productiva. RETRO = reconstrucción documental de convergencia, no recibo original.

| Agente | MT01 | MT02 | MT03 | MT04 | FINAL |
|---|---|---|---|---|---|
| AG01 | [REC](recepcion/AG01/MT01.md) | [REC](recepcion/AG01/MT02.md) | [REC](recepcion/AG01/MT03.md) | [REC](recepcion/AG01/MT04.md) | [REC](recepcion/AG01/FINAL.md) |
| AG02 | [REC](recepcion/AG02/MT01.md) | [REC](recepcion/AG02/MT02.md) | [REC](recepcion/AG02/MT03.md) | [REC](recepcion/AG02/MT04.md) | [REC](recepcion/AG02/FINAL.md) |
| AG03 | [REC](recepcion/AG03/MT01.md) | [REC](recepcion/AG03/MT02.md) | [REC](recepcion/AG03/MT03.md) | [REC](recepcion/AG03/MT04.md) | [REC](recepcion/AG03/FINAL.md) |
| AG04 | [REC](recepcion/AG04/MT01.md) | [REC](recepcion/AG04/MT02.md) | [REC](recepcion/AG04/MT03.md) | [REC](recepcion/AG04/MT04.md) | [REC](recepcion/AG04/FINAL.md) |
| AG05 | [REC](recepcion/AG05/MT01.md) | [REC](recepcion/AG05/MT02.md) | [REC](recepcion/AG05/MT03.md) | [REC](recepcion/AG05/MT04.md) | [REC](recepcion/AG05/FINAL.md) |
| AG06 | [REC](recepcion/AG06/MT01.md) | [REC](recepcion/AG06/MT02.md) | [REC](recepcion/AG06/MT03.md) | [REC](recepcion/AG06/MT04.md) | [REC](recepcion/AG06/FINAL.md) |
| AG07 | [REC](recepcion/AG07/MT01.md) | [REC](recepcion/AG07/MT02.md) | [REC](recepcion/AG07/MT03.md) | [REC](recepcion/AG07/MT04.md) | [REC](recepcion/AG07/FINAL.md) |
| AG08 | [REC](recepcion/AG08/MT01.md) | [REC](recepcion/AG08/MT02.md) | [REC](recepcion/AG08/MT03.md) | [REC](recepcion/AG08/MT04.md) | [REC](recepcion/AG08/FINAL.md) |
| AG09 | [REC](recepcion/AG09/MT01.md) | [REC](recepcion/AG09/MT02.md) | [REC](recepcion/AG09/MT03.md) | [REC](recepcion/AG09/MT04.md) | [REC](recepcion/AG09/FINAL.md) |
| AG10 | [REC](recepcion/AG10/MT01.md) | [REC](recepcion/AG10/MT02.md) | [REC](recepcion/AG10/MT03.md) | [REC](recepcion/AG10/MT04.md) | [REC](recepcion/AG10/FINAL.md) |
| AG11 | [REC](recepcion/AG11/MT01.md) | [REC](recepcion/AG11/MT02.md) | [RETRO](recepcion/AG11/MT03.md) | [RETRO](recepcion/AG11/MT04.md) | [RETRO](recepcion/AG11/FINAL.md) |
| AG12 | [REC](recepcion/AG12/MT01.md) | [REC](recepcion/AG12/MT02.md) | [REC](recepcion/AG12/MT03.md) | [REC](recepcion/AG12/MT04.md) | [REC](recepcion/AG12/FINAL.md) |

**Recepción:** 60/60 documentos presentes: 57 originales y 3 reconstruidos retrospectivamente. AG11 tiene código posterior integrado mediante PR #118, merge `122368bc8fc3d9d0aa9017ae37d835f902a5330b`; los tres documentos RETRO no acreditan certificación individual completa.

## Certificación de convergencia
SHA probado: `3b8d899fba2ca99965d59d92860f1a59926c9b15`.
- [CI general](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49668249270): 1821 pruebas, 1790 pass, 0 fail, 26 skip, 5 TODO; capacidades 108/108, arquitectura 33/33. Web y worker typecheck PASS. Integración externa y release (main only) omitidos.
- [PostgreSQL RLS](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49668249285): 18/18 PASS.
- [Paquetes hijos](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49668249279): PASS, frozen lock, pins, typecheck, capacidades y distribución compilada.
- [MT06](CONVERGENCIA-FINAL/MT06.md) registra el alcance y las limitaciones.

**NO GO producción:** fuentes/puertos de confianza y publicación profesional durable pendientes. PR #120 Resend integrado en `690570acee9162e25c5bf6c3ffed259c8bc84017`: gates [RLS](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49673129576) y [paquetes](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49673129579) PASS; [CI general](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49673129643) en curso al corte. No inferir disponibilidad operativa por recepción de documentos o bytes.
