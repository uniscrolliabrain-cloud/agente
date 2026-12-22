# Adaptadores VM — corte 4a427ad7fefe019811f4ff0949c9dd43ee58bd71
Fuente apps/server/src/engine/capabilities/vm-skill-package.ts. Ocho contratos version 1.0.0, paquete @agntia/vm-skills. No confundir nueve scripts históricos con ocho adaptadores.
| ID | Entrada Zod | Salida validada | Uso |
|---|---|---|---|
| vm.factura | client, amount, concept?, period? | number, client, amount, vat, total, path | Antonio: borrador HTML; revisar fiscalidad |
| vm.facturacion | hasta 100 filas amount,paid | total,count,unpaid | Antonio: resumen auxiliar; no libro contable |
| vm.propuesta | client,scope | client,path | Marcos: borrador HTML |
| vm.audit-web | url,html max8000,title?,final_url? | url,final_url,https,title,h1_count,img_count,img_without_alt | Pedro/Marcos: inspección offline |
| vm.alta-cliente | name,company,cif,email,need?,budget? | valid true/client/next_steps o false/error | Juan: validar candidato, no alta efectiva |
| vm.gmb-post-prepare | text,photo? | packaged,note | Carla: preparar |
| vm.social-post-prepare | brief | variants text/max_chars/fits | Ana/Carla: adaptar |
| vm.whatsapp-reply-prepare | message,tone formal/cercano | category,draft,note | Marcos/Carla: borrador |
Contrato: resolver confiable acredita sandbox, tenantId/actorId/owner y blob de script; clave idempotente hash, comando acotado, cancelación, recibo succeeded no truncado, JSON validado, path exacto para escrituras. Resultado confirmado del skill no equivale a efecto empresarial. at-most-once, retryable false, reviewRequired true. factura/propuesta escriben sandbox y requieren aprobación; resto sin sideEffects declarados. No publica ni envía. business-intel/kpis.py no figura en defs. Disponibilidad OPPO y pruebas NOT_RUN.
