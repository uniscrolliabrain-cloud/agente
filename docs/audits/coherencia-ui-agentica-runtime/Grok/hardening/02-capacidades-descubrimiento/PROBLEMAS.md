# 02 — Descubrimiento de capacidades: lo que el planner ve y lo que se pierde

## Hechos observados (de CAP-01, CAP-02, CAP-05)

- El planner recibe solo `id`, `kind` y `description`. No recibe esquemas de entrada/salida ni precondiciones (CAP-01).
- El puente de workspaces descarta `inputs` y `outputs` declarados al construir el contrato del engine (CAP-02).
- El planner filtra por existencia de executor, no por elegibilidad del rol. Puede proponer capacidades que luego se deniegan (CAP-05).
- Varias capacidades nativas se registran con `inputs`/`outputs` vacíos y `description` igual al ID.

## Debilidades

- Un agente puede “ver” una capacidad y no saber cómo invocarla correctamente. El fallo se descubre al ejecutar.
- La UI del chat hereda esa opacidad: el modelo puede afirmar que ha usado una capacidad sin que el sistema tenga una invocación válida correlacionada.
- No hay una proyección clara de “capacidad disponible para este rol / este tenant / este perfil” que la superficie conversacional pueda mostrar.

## Preguntas abiertas

- ¿Qué superficies conversacionales (Fast, Slow, anticipación) usan el mismo planner o un camino distinto?
- ¿Existe alguna proyección de schemas que ya se sirva a algún agente y no se esté reutilizando?
- ¿Cómo se comporta hoy un agente cuando el planner genera inputs inválidos?

## Dirección de hardening (sin implementar)

- Proyección de descubrimiento tipada (inputs, outputs, precondiciones, riesgo, aprobación) a partir del contrato vivo, sin conceder autoridad.
- Preservar schemas en el puente de workspaces.
- Separar `tenantAvailable`, `roleEligible` y `currentlyAuthorized` para el planner.
- Validar el plan antes de despachar y devolver errores estructurados que la UI pueda proyectar.
