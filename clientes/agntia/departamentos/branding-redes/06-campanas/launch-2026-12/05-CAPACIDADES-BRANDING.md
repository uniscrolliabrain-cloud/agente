# Mapa de capacidades del hijo

Referencias observadas en README y árbol de paquetes de agntia-branding; nombres nuevos son candidatos, no grants ni registro activo. Reusar SDK, PEP, FSM, aprobación y empaquetado. Revisar colisiones con @agntia/domain del padre antes de instalar.

| Necesidad | Existente/candidato | Decisión |
|---|---|---|
| Canon de marca | brand.document.update / vertical voice, tokens, brandbook | Reutilizar; revisar DTO exacto y autoridad |
| Brief de campaña | brand.brief.propose | Extender contexto editorial sin duplicar brief |
| Investigación autorizada | brand.research.preview | Reutilizar; datos externos no confiables |
| Perfil de canal y registro | voice / strategy.ts | Extender perfil versionado y composición de instrucciones |
| Plan editorial y adaptación de pieza | No verificado en árbol existente | Candidato nuevo; propuesta LLM + validación determinista |
| Gestión de claims y evidencia | qa.ts / rights.ts | Extender preflight de veracidad, madurez y derechos |
| Manifiesto de imagen | tools/image-pipeline/generate.py (padre) | Adaptador a manifest validado; sin dispatch desde LLM |
| Producción y variantes de medios | design.ts / tokens.ts / delivery.ts | Reutilizar; integrar Pedro/IA Motion; dimensiones y formatos |
| Validación de publicación | qa.ts / approval.ts | Extender preflight, hash, identidad de canal, derechos y estado |
| Paquete manual | delivery.ts / export preview | Extender export, referencias y checklist; founder publica |
| Publicación API/Buffer | No conexión verificada | Adaptador opcional; host autoriza, recibo, reconciliación |
| Registro evidencia y métricas | persistence/outbox; eventos nativos padre | Reutilizar; no segundo ledger ni scheduler |

Gates: contratos Zod, pruebas negativas de tenant y autoridad, idempotencia, cambios invalidan aprobación, ruta manual/API exclusiva, resultado incierto, assets con derechos y hashes, typecheck, npm test, verify:parent, instalación real separada. No asumir proveedores configurados. Hijo no crea Carla canónica ni agenda propia.
