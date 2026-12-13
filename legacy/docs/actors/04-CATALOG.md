# ACTORS — inventario inicial verificable

Baseline: `d56da2c68d17c0fcbd8951c1c2bc08d3499b5809`. Inventario parcial; no equivale a roster activo. Identificadores existentes no son identificadores globales.

```json
[
  {
    "path": "clientes/default/personas/direccion/persona.json",
    "blob": "37dc82fc1555d61fb7b2883b8b7c33a39f4fdbf0",
    "id": "direccion",
    "name": "Alex",
    "role": "Direccion y vision de negocio"
  },
  {
    "path": "clientes/default/personas/comercial/persona.json",
    "blob": "f33d4b8d72b289694794711e4050a9c4eb453fc3",
    "id": "comercial",
    "name": "Leo",
    "role": "Comercial y pipeline"
  },
  {
    "path": "clientes/default/personas/marketing/persona.json",
    "blob": "385d898fd01fb29c20ca6ee33c59142aaefb2d6a",
    "id": "marketing",
    "name": "Bruno",
    "role": "Marketing y captacion"
  },
  {
    "path": "clientes/default/personas/contenido/persona.json",
    "blob": "16a23e65d65ecd886e1c362e9a961c46d70cbabc",
    "id": "contenido",
    "name": "Lola",
    "role": "Contenido y redes"
  },
  {
    "path": "clientes/default/personas/atencion/persona.json",
    "blob": "06e8ef8e7f6157ce768554868f6c66dedeb719e0",
    "id": "atencion",
    "name": "Sofia",
    "role": "Atencion al cliente"
  },
  {
    "path": "clientes/default/personas/operaciones/persona.json",
    "blob": "b475cdb816120f77d8e908787b41e16b9904cedc",
    "id": "operaciones",
    "name": "Omar",
    "role": "Operaciones y procesos"
  },
  {
    "path": "clientes/default/personas/finanzas/persona.json",
    "blob": "05e2469638fdfee37ffed562f5a8753c0134065d",
    "id": "finanzas",
    "name": "Victor",
    "role": "Finanzas y control de caja"
  },
  {
    "path": "clientes/default/personas/rrhh/persona.json",
    "blob": "34e349d2ff0aec79a6026937f6adae9d1abb713b",
    "id": "rrhh",
    "name": "Elena",
    "role": "RRHH y equipo"
  },
  {
    "path": "clientes/default/personas/legal/persona.json",
    "blob": "bc99f89915a26ef51597c5767600286a477b28f3",
    "id": "legal",
    "name": "Martin",
    "role": "Legal y contratos"
  },
  {
    "path": "clientes/default/personas/compliance/persona.json",
    "blob": "38b10147aa524c418c860c44cbab78efa47171dd",
    "id": "compliance",
    "name": "Clara",
    "role": "Compliance y normativa"
  },
  {
    "path": "clientes/default/personas/compras/persona.json",
    "blob": "e0a6db08fbd29460faf44dac1a167f36bada64e2",
    "id": "compras",
    "name": "Raul",
    "role": "Compras y proveedores"
  },
  {
    "path": "clientes/default/personas/administrativo/persona.json",
    "blob": "8bb0183a69e984f6a6fab37ddf8722217deb8f5d",
    "id": "administrativo",
    "name": "Carmen",
    "role": "Administracion y papeleo"
  },
  {
    "path": "clientes/agntia/personas/laia/persona.json",
    "blob": "c694707cad055ad7f92831f6b97ab7ba59df2c54",
    "id": "laia",
    "name": "Laia",
    "role": "Asistente de operaciones de Agntia"
  },
  {
    "path": "clientes/_template/personas/laia/persona.json",
    "blob": "ae6c9e1a88ef1f4aec0f35d29652d54e33233717",
    "id": "laia",
    "name": "Laia",
    "role": "Asistente de operaciones de la empresa",
    "enabled": true
  },
  {
    "path": "clientes/_example/personas/laia/persona.json",
    "blob": "bca6fbc69ea37eb002794be269f8b96730769bd2",
    "id": "laia",
    "name": "Laia",
    "role": "Asistente secretaria",
    "age": 27
  },
  {
    "path": "clientes/_template/personas/marcos/persona.json",
    "blob": "cec49a7136de40ed14b953f5e39c90d5383bd173",
    "id": "marcos",
    "name": "Marcos",
    "role": "Prospeccion comercial",
    "enabled": false
  }
]
```

## Superficies
- Landing: `apps/web/src/landing/Landing.jsx`: LAIA, Antonio, Pedro, Marcos, Ana, Juan. Chat de demostración; no evidencia operativa.
- UI Lab: `apps/ui-lab/src/team-v1/TeamCard.tsx`: retratos resueltos por nombre; candidato a adaptador por ID.
- Juan: `clientes/agntia/personas/juan/README.md`: dossier editorial de 22 documentos; no activación. Juan gestoría y Juan financiero permanecen sin fusionar.
- Humanos demo Luis, Pilar y Manuel: pendientes de contraste en snapshot; no convertir a IA.
- Lorenzo, Manu, Marta, OpenMuse y variantes históricas: pendientes de verificación exhaustiva.

## Colisiones abiertas
LAIA edades y manifiestos; Juan gestoría/finanzas; Antonio/Juan finanzas; Ana comercial/RRHH; Marcos operación/prospección; Pedro seguridad/diseño. No resolver por nombre ni activar por catálogo.
