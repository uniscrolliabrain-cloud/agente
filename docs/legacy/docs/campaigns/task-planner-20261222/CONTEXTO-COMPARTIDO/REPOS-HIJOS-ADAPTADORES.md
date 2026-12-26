# Mapa de composición de verticales — dcd0d7758405d2cd24b2d84a1e95f3bc5ffa615f
Fuentes: apps/server/src/engine/capabilities/ (archivos indicados). Contraste estático del host, no auditoría completa de los repos hijos ni instalación. Complementa MT01-AUDIT.
| Vertical | Contrato/archivo observado | Uso candidato y frontera |
|---|---|---|
| WebStudio | webstudio-package.ts; bindWebstudioCompanySource, createWebstudioInspectionPackage | Pedro/Marcos: inspección HTML de artefacto aprobado, ref+versión+SHA256; límite 32768 caracteres; no equivale a navegador ni despliegue. |
| Ciberseguridad | cyber-package.ts; SECURITY_READ_CAPABILITIES, @agntia/ciberseguridad alpha.2 | Pedro: lectura autorizada, requiere aprobación; no escaneo activo por defecto. Contrastar versión final antes de elegir. |
| IAMotion | iamotion-package.ts; motion.behavior.compile, alpha.0 | Pedro/Ana: compilar comportamiento visual con activos autorizados; no generación audiovisual completa. |
| Vídeo | video-package.ts; video_preview 1.1.0, @agntia/video 0.4.0 | Ana/Carla: preview con identidad y claim, aprobación, at-most-once, no retry automático. |
| Clientes | final-child-packages.ts; agntia-clientes | Marcos/Juan: puerto clientesPg.store/authority obligatorio; comprobar manifiesto antes de seleccionar ID. |
| Branding | branding-package.ts; branding.compile-design-tokens | Ana/Pedro: compilar tokens de marca aprobada; no inventar paleta; variante final exige brandingSnapshot. |
| Marketing | marketing-package.ts; @agntia/sdk 0.1.0; final-child-packages.ts @agntia/marketing-sdk | Ana: snapshot/revisión/permiso, presupuesto salida 512 KiB, revalidación; marketing_segment_audience final 1.1.0 requiere aprobación. No asumir proveedor activo. |
| Redes | redes-package.ts; createRedesCapabilityPackage, createRedesPreparationPackage | Carla: salud local y manifiesto de preparación con payload/rights/policy/slot hashes, assets y approvalId; no publicación por preparar. Variante final requiere redesC8. |
| Ventas | sales-package.ts; sales.quote.calculate 1.0.0 | Marcos/Antonio: requestRef, revision, snapshotDigest, aprobación y revalidación; cálculo no aceptación. |
Los paquetes finales se construyen en final-child-packages.ts, con puertos confiables y verificación vendorizada. Un pin para inspección no acredita disponibilidad; no instalar por prompt. No mezclar versiones legacy/final. Composio sigue sin contraste directo. Los dossiers deben recuperar IDs y schemas exactos pertinentes, no inventarlos.
