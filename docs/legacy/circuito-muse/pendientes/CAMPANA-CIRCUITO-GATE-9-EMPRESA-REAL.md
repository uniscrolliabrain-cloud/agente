# Gate 9 — Empresa real

Campaña: cerrar el circuito entero, continuación tras auditoría adversarial 2026-12-28.
Simulado, nada construido. Regla: el repo no pierde nada, solo gana; intervención grande = diagnóstico para auditoría cruzada.
Cuándo: antes de meter a la primera persona ajena.

## Diagnóstico

- Clave literal en repo público (`dev.ps1:11`), `auth.ts` la convierte en sesión `local-user`; sin escaneo de secretos. Rotar y purgar historial no es borrar una línea: diagnóstico urgente para auditoría cruzada y acción de Alfonso.
- Auth incompleta: contraseña mínima 8, sin MFA ni reset, sesión Bearer 7 días en `localStorage`, token de signup en claro en URL, error de membresía tragado emitiendo sesión sin empresa. Fundador hardcodeado (`canonical-owner.ts`).
- Aislamiento tenant no probado: RLS solo en `records`; archivos, backup y Stripe fuera. Sin matriz de permisos, baja de empleado, traspaso de owner ni separación para aprobar dinero. Admin de plataforma único.
- Compilar empresa es manual: sin compilador desde lenguaje natural, provisionar es JSON a mano + CLI con admin preexistente, `clientes/_example/` promete siembra que el script no hace, cuaderno hardcodeado a tenant `agntia`. Gate 4 propondría a otra empresa los 104 SOPs de Agntia en español: contaminación entre tenants.
- Aprobador conceptualmente Alfonso, sin política de delegación.

## Contrato

1. Secretos fuera del repo con escaneo en CI; clave rotada; historial purgado según diagnóstico cruzado.
2. Auth de empresa: MFA, reset, sesiones cortas revocables fuera de `localStorage`, signup sin token en claro, membresía que falla cierra, no emite sesión.
3. Tenant probado con dos empresas adversas: datos, archivos, backup y billing aislados; matriz de permisos; baja y traspaso con recibo.
4. Bootstrap: empresa nueva desde conversación hasta primer SOP aprobado por alguien que no sea Alfonso; catálogo por empresa, cero contaminación de contenido.
5. Política de aprobadores delegable por riesgo y área; dinero exige separación de funciones.

## Puertas que pueden fallar

- Test adverso dos tenants: ningún camino cruza datos, archivos ni memoria.
- Test: empleado dado de baja pierde acceso en el acto, su historia queda atribuida.
- Test bootstrap completo con empresa ficticia y aprobador no Alfonso.

Siguiente: Gate 10, canal real.
