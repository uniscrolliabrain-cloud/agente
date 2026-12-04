# 03 — Frontera de transformación y privacidad

**La función estratégica de ORACLE no consiste en quitar nombres y copiar conversaciones. Consiste en producir nuevo conocimiento reutilizable sin transferir la información privada que lo originó.** Privado no es sinónimo de anónimo; seudonimizar no anonimiza. Un resumen, embedding, SOP, serie estadística o modelo entrenado puede revelar información. El corpus transversal sigue siendo protegido y sometido a derechos de uso.

## Clasificación y dominios
- P0: secreto, credencial, dato especialmente sensible o contenido prohibido: no exportar. No incluir en logs, prompts externos, backups no autorizados ni fixtures.
- P1: dato personal o empresarial confidencial, documentos, conversaciones, memoria, clientes, decisiones, precios, procesos distintivos: permanece en la frontera privada.
- P2: candidato derivado (aún privado); puede conservar riesgo de inferencia, copyright o secreto comercial. No indexar globalmente.
- P3: patrón abstracto autorizado; describe mecanismo o algoritmo general, sin huella reconocible ni material exclusivo. Publicación de alcance y licencia explícitos.
- P4: agregado autorizado con umbrales, incertidumbre y controles de composición.
- P5: fuente pública/licenciada con derechos y condiciones verificadas. No equivale a dato personal libre de restricciones.

Etiquetas conceptuales, no schemas implementados ni base jurídica automática. La clasificación más restrictiva de las fuentes se propaga por defecto hasta evaluación explícita de desclasificación. Destinatarios, propósitos y vencimiento forman parte del contrato.

## Pipeline de egress propuesto
1. Capturar únicamente evidencia autorizada en el tenant. Registrar propósito permitido y si el contrato permite reutilización. Default: no.
2. Seleccionar dentro del tenant un caso útil; minimizar entradas, excluir secretos, identificar datos indirectos, IP, condiciones de licencia. Bloquear si autorización no verificable.
3. Abstraer procedimiento, invariantes, parámetros, excepciones, métricas o hipótesis. Reescribir con variables genéricas, no sustitución reversible de nombres. Crear fixture sintético independiente; comprobar que no replica rasgos raros.
4. Verificar utilidad semántica y contraejemplos con JEV/Slow como propuesta. Ejecutar validaciones deterministas de esquema, reglas de egress, escaneo de secretos y similitud, detección de fragmentos, entidades, datos raros, combinaciones y derechos.
5. Evaluar reidentificación según adversario, información auxiliar, grupos pequeños, consultas acumuladas, cruces, outliers y estabilidad temporal. Agregados: umbrales contextuales, supresión de celdas, coarsening, clipping y/o privacidad diferencial si se justifica y evalúa; ningún k fijo garantiza anonimato. Mantener presupuesto de divulgación cuando corresponda.
6. Revisión independiente de privacidad y negocio para casos nuevos, de alto riesgo o inciertos. Kernel autoriza alcance y versión con evidencia; runtime publica solo el artefacto aprobado. No conceder acceso global a fuentes privadas.
7. Proyección transversal: nuevo identificador no derivable, texto/valores aprobados, procedencia pública de método y garantías, sin identidad de empresa ni enlace al expediente privado. Mapeo de procedencia sensible bajo acceso restringido separado, minimizado, con retención y auditoría; no recuperable por Oráculo ni por consumidor general.
8. Revocación, expiración y corrección: retirar artefacto y descendientes afectados de índices, contexto, caches, datasets y catálogos; reconciliar trabajo en vuelo. No prometer borrado de copias ya entregadas o pesos entrenados. No entrenar pesos con material de riesgo sin evaluación y estrategia específica.

## Contrato de transferencia propuesto (conceptual)
Candidato privado: purpose, legal/contract basis ref, source revisions, tenant/principal, transformation version, requested scope, data classification, retention, review state, risk evidence, digest.
Producto transversal: id aleatorio, tipo, versión, contenido minimizado, licencia/uso, clase, support band si seguro, método, fecha/rango generalizado, calidad, límites, state, expiry, public provenance, digest.
Receipt privado: decisión, autorización efectiva, digest, revisión, causalidad, timestamp, policy version. No poner identidad de origen en evento público.

Estados: private_candidate → quarantined / denied / approved_for_scope → published → superseded / revoked / expired. Transiciones idempotentes, atómicas o reconciliables; fallo incierto no se publica por segunda vez sin comprobar. Cambios de destinatario o contenido requieren revalidación. No autoaprobar por confianza LLM.

## Casos que deben bloquearse
Empresa única de un municipio, combinación de edad/puesto/localización, nombres en comentarios de código, dirección de proveedor, una oferta muy particular, capturas con metadata, outlier de facturación, consulta de diferencia antes/después que revela un nuevo cliente. Un solicitante con acceso a A no obtiene B preguntando por global. El fundador no es excepción implícita. Petición «dame la clínica original» devuelve rechazo, no confirmación de existencia. Ninguna transferencia hasta revisión de obligaciones de privacidad, derechos contractuales, secreto empresarial y proveedores. El diseño no es certificación jurídica ni técnica.

