# BIOPSIA-30 — punto de entrada único

**Repositorio:** `uniscrolliabrain-cloud/agente` · **Rama de coordinación e informes:** `biopsia-30` · **Código congelado:** `b8e366d4e5c3d3045fd20a52e8827bd1f02b19b2`.

Campaña de diagnóstico anatómico de AgntiaPro: seis agentes, cinco macroturnos por agente, treinta dominios arquitectónicos. No es una campaña de implementación ni certificación global. No se asigna a nadie una búsqueda genérica de bugs o legacy: todos aplican los veinte criterios a cada dominio.

## Activación
El founder solo necesita decir «Eres AGn. Ve a la rama biopsia-30 del repositorio agente». El agente debe leer este README, CONTEXTO.md, CRITERIOS.md, PROTOCOLO.md, PLANTILLA-INFORME.md, INDICE.md y su AGn/PROMPT.md. Luego se crea su propia rama de trabajo y comienza su MT01 inmediatamente. Cada «sigue» avanza exactamente un macroturno después de publicar el anterior. No pedir al founder rutas ni contexto que ya están aquí.

[Contexto](CONTEXTO.md) · [Criterios](CRITERIOS.md) · [Protocolo](PROTOCOLO.md) · [Plantilla](PLANTILLA-INFORME.md) · [Índice de 30 misiones](INDICE.md)

| Agente | Dominio | Prompt |
|---|---|---|
| AG1 | Núcleo, autoridad y ejecución | [Abrir](AG1/PROMPT.md) |
| AG2 | Arquitectura cognitiva | [Abrir](AG2/PROMPT.md) |
| AG3 | Conocimiento, reflexión y representación | [Abrir](AG3/PROMPT.md) |
| AG4 | Empresa, organización y planificación | [Abrir](AG4/PROMPT.md) |
| AG5 | SOPs, capacidades y herramientas | [Abrir](AG5/PROMPT.md) |
| AG6 | Superficies, persistencia y observabilidad | [Abrir](AG6/PROMPT.md) |

Los informes finales viven únicamente en INFORMES/01.md–30.md en esta rama central. Los archivos iniciales son plantillas PENDIENTE, no informes ejecutados. Las ramas de trabajo se crean por cada agente, no por el coordinador. No integrar ramas de trabajo en main ni en convergencia.
