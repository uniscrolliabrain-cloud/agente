# MT11 · Multimedia, diseño y conocimiento

| Área | Estado y recorrido |
| --- | --- |
| Imágenes | OpenAI autentica catálogo. Imagen no probada. Evaluar OpenAI o fal.ai con proyecto y presupuesto explícitos. |
| Vídeo | Runway y fal.ai son candidatos. Usar job idempotente, consulta de estado y cancelación. Agntia IAMotion conserva la ejecución/artefactos en su carril. |
| Audio / música | ElevenLabs voz verificada como recurso. Generación y música requieren API oficial y derechos. Vapi tiene catálogo, sin llamada. |
| OCR / documentos | Evaluar Document AI o visión del proveedor con dataset sintético y región. El adaptador PDF local procesa formatos, no certifica OCR remoto. |
| Crawling y scraping | Apify cuenta de lectura 200. Los actores y fuentes requieren autorización y presupuesto; no se ejecutaron actores. |
| Búsqueda web | Candidato Brave Search y fuentes públicas oficiales. Mantener atribución, licencia, cache por empresa y exclusiones de robots/privacidad. |
| RAG | Gemini dio un embedding sintético. Reusar pipeline y ACL existentes. pgvector histórico, extensión efectiva de Supabase pendiente. |
| Diseño / coding | Agntia Webdesign, IAMotion y Code publican capacidades por C8. Cada repo hijo decide SDK/artefacto; la ejecución sigue el runner. |

La prueba documental futura debe fijar retención, PII y procedencia por archivo. Para extracción emplear
inputs declarados por paso, esquema versionado, tamaño acotado y salida como artefacto. El acceso a bloques
RAG conserva ACL y tenant desde la sesión. Las herramientas de crawling y conversión no reciben autorización
automática por aparecer en un entorno o catálogo.

[Adaptador PDF](../../../packages/integrations/src/pdf.ts) ·
[Contrato de render](../../../apps/server/src/engine/capabilities/video-render-result.ts) ·
[Apify](https://docs.apify.com/api/v2) · [Document AI](https://cloud.google.com/document-ai/docs)
