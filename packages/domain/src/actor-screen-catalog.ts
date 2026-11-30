// Generated from pinned audit candidates, not an installed ontology or grants.
// Preserve conceptual atomic fields; these are not API fields or polling intervals.
export const actorScreenAuditSource={
  "commit": "298e4ece02cacb0d783e96631856c58f0e7e1dda",
  "blobs": {
    "screen-category-baseline.json": "218599c4e82ddc3f7d77d0277c4063c6f7e40b4d",
    "category-atomic-crosswalk.json": "ef456c2ffb843946b857fc36ffc3125637125fd0",
    "actor-roster-reference.json": "0e14a06471b8dcff5e386afbc005928b09ed6866",
    "synthetic-calendar-90d.json": "8dda9d0cc4f26a0182fd2069118844f8574dc7a0"
  },
  "agntesCommit": "b006e67cc18c9725a712f739524687dd07853482",
  "authority": "none",
  "status": "draft"
} as const;
export const actorScreenIds=["hoy","perfil","inteligencia","programacion","evolucion","universo"] as const;
export type ActorScreenId=typeof actorScreenIds[number];
export const actorScreenCategories=[
  {
    "id": "hoy-01",
    "screen": "hoy",
    "label": "briefing",
    "cadence": "día",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "objetivos",
      "alertas",
      "resumen de resultados"
    ],
    "taxonomyCandidates": [
      18,
      16
    ]
  },
  {
    "id": "hoy-02",
    "screen": "hoy",
    "label": "jornada",
    "cadence": "hora",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "inicio",
      "fin",
      "pausas",
      "progreso derivado"
    ],
    "taxonomyCandidates": [
      10,
      8
    ]
  },
  {
    "id": "hoy-03",
    "screen": "hoy",
    "label": "actividad",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "evento",
      "estado",
      "correlación",
      "fecha efectiva"
    ],
    "taxonomyCandidates": [
      16,
      15
    ]
  },
  {
    "id": "hoy-04",
    "screen": "hoy",
    "label": "tareas",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "identidad",
      "responsable",
      "estado",
      "vencimiento",
      "resultado"
    ],
    "taxonomyCandidates": [
      8,
      15
    ]
  },
  {
    "id": "hoy-05",
    "screen": "hoy",
    "label": "agenda",
    "cadence": "hora",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "inicio",
      "fin",
      "participantes",
      "confirmación"
    ],
    "taxonomyCandidates": [
      10
    ]
  },
  {
    "id": "hoy-06",
    "screen": "hoy",
    "label": "proyectos",
    "cadence": "semana",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "hito",
      "entregable",
      "dependencia",
      "estado"
    ],
    "taxonomyCandidates": [
      8
    ]
  },
  {
    "id": "hoy-07",
    "screen": "hoy",
    "label": "decisiones",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "alternativas",
      "decisión",
      "justificación pública"
    ],
    "taxonomyCandidates": [
      16,
      18
    ]
  },
  {
    "id": "hoy-08",
    "screen": "hoy",
    "label": "aprobaciones",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "propuesta",
      "estado",
      "decisor",
      "caducidad"
    ],
    "taxonomyCandidates": [
      11,
      17
    ]
  },
  {
    "id": "hoy-09",
    "screen": "hoy",
    "label": "especialistas",
    "cadence": "hora",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "asignación",
      "especialidad",
      "estado"
    ],
    "taxonomyCandidates": [
      3,
      10
    ]
  },
  {
    "id": "hoy-10",
    "screen": "hoy",
    "label": "incidencias",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "severidad",
      "impacto",
      "responsable",
      "estado"
    ],
    "taxonomyCandidates": [
      7,
      17
    ]
  },
  {
    "id": "hoy-11",
    "screen": "hoy",
    "label": "resultados",
    "cadence": "día",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "resultado",
      "unidad",
      "periodo",
      "verificación"
    ],
    "taxonomyCandidates": [
      18,
      15
    ]
  },
  {
    "id": "hoy-12",
    "screen": "hoy",
    "label": "evidencias",
    "cadence": "histórico",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "referencia",
      "procedencia",
      "fecha",
      "verificación"
    ],
    "taxonomyCandidates": [
      16
    ]
  },
  {
    "id": "hoy-13",
    "screen": "hoy",
    "label": "acciones rápidas",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "intención",
      "capacidad",
      "disponibilidad"
    ],
    "taxonomyCandidates": [
      12,
      13
    ]
  },
  {
    "id": "perfil-01",
    "screen": "perfil",
    "label": "identidad",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "identidad",
      "alias",
      "revisión"
    ],
    "taxonomyCandidates": [
      4,
      12
    ]
  },
  {
    "id": "perfil-02",
    "screen": "perfil",
    "label": "representación",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "referencia audiovisual",
      "versión",
      "disponibilidad"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "perfil-03",
    "screen": "perfil",
    "label": "profesión",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "puesto",
      "especialidad",
      "unidad"
    ],
    "taxonomyCandidates": [
      3
    ]
  },
  {
    "id": "perfil-04",
    "screen": "perfil",
    "label": "personalidad",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "tono",
      "rasgos",
      "preferencias"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "perfil-05",
    "screen": "perfil",
    "label": "responsabilidades",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "responsabilidad",
      "alcance",
      "límites"
    ],
    "taxonomyCandidates": [
      3
    ]
  },
  {
    "id": "perfil-06",
    "screen": "perfil",
    "label": "objetivos",
    "cadence": "trimestre",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "objetivo",
      "indicador",
      "meta",
      "periodo"
    ],
    "taxonomyCandidates": [
      18
    ]
  },
  {
    "id": "perfil-07",
    "screen": "perfil",
    "label": "organigrama",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "unidad",
      "padre",
      "relación"
    ],
    "taxonomyCandidates": [
      3
    ]
  },
  {
    "id": "perfil-08",
    "screen": "perfil",
    "label": "equipo",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "miembro",
      "tipo",
      "asignación"
    ],
    "taxonomyCandidates": [
      3,
      4
    ]
  },
  {
    "id": "perfil-09",
    "screen": "perfil",
    "label": "relaciones",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "origen",
      "destino",
      "tipo"
    ],
    "taxonomyCandidates": [
      5,
      3
    ]
  },
  {
    "id": "perfil-10",
    "screen": "perfil",
    "label": "workspaces",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "workspace",
      "capacidad",
      "madurez"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "perfil-11",
    "screen": "perfil",
    "label": "indicadores",
    "cadence": "mes",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "indicador",
      "valor",
      "denominador",
      "periodo"
    ],
    "taxonomyCandidates": [
      18
    ]
  },
  {
    "id": "perfil-12",
    "screen": "perfil",
    "label": "canales",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "canal",
      "estado",
      "consentimiento"
    ],
    "taxonomyCandidates": [
      13
    ]
  },
  {
    "id": "perfil-13",
    "screen": "perfil",
    "label": "horario",
    "cadence": "semana",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "zona",
      "turno",
      "pausas"
    ],
    "taxonomyCandidates": [
      10
    ]
  },
  {
    "id": "perfil-14",
    "screen": "perfil",
    "label": "disponibilidad",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "estado",
      "intervalo",
      "fuente"
    ],
    "taxonomyCandidates": [
      10
    ]
  },
  {
    "id": "inteligencia-01",
    "screen": "inteligencia",
    "label": "dominios",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "dominio",
      "alcance",
      "revisión"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "inteligencia-02",
    "screen": "inteligencia",
    "label": "ontologías",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "entidad",
      "relación",
      "versión"
    ],
    "taxonomyCandidates": [
      5
    ]
  },
  {
    "id": "inteligencia-03",
    "screen": "inteligencia",
    "label": "taxonomías",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "familia",
      "término",
      "referencia"
    ],
    "taxonomyCandidates": [
      5
    ]
  },
  {
    "id": "inteligencia-04",
    "screen": "inteligencia",
    "label": "competencias",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "competencia",
      "nivel",
      "evidencia"
    ],
    "taxonomyCandidates": [
      10
    ]
  },
  {
    "id": "inteligencia-05",
    "screen": "inteligencia",
    "label": "capacidades",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "capacidad",
      "versión",
      "madurez",
      "riesgo"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "inteligencia-06",
    "screen": "inteligencia",
    "label": "workspaces",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "workspace",
      "referencia",
      "estado"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "inteligencia-07",
    "screen": "inteligencia",
    "label": "documentación",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "documento",
      "revisión",
      "autor",
      "fuente"
    ],
    "taxonomyCandidates": [
      5
    ]
  },
  {
    "id": "inteligencia-08",
    "screen": "inteligencia",
    "label": "fuentes RAG",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "fuente",
      "fragmento",
      "procedencia",
      "vigencia"
    ],
    "taxonomyCandidates": [
      14
    ]
  },
  {
    "id": "inteligencia-09",
    "screen": "inteligencia",
    "label": "memorias",
    "cadence": "vigencia",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "hecho",
      "fuente",
      "caducidad",
      "alcance"
    ],
    "taxonomyCandidates": [
      14
    ]
  },
  {
    "id": "inteligencia-10",
    "screen": "inteligencia",
    "label": "relaciones de conocimiento",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "sujeto",
      "predicado",
      "objeto"
    ],
    "taxonomyCandidates": [
      5,
      14
    ]
  },
  {
    "id": "inteligencia-11",
    "screen": "inteligencia",
    "label": "grafo",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "nodo",
      "arista",
      "procedencia"
    ],
    "taxonomyCandidates": [
      5,
      16
    ]
  },
  {
    "id": "inteligencia-12",
    "screen": "inteligencia",
    "label": "profundidad K",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "nivel",
      "criterio",
      "evidencia"
    ],
    "taxonomyCandidates": [
      12,
      14
    ]
  },
  {
    "id": "inteligencia-13",
    "screen": "inteligencia",
    "label": "contexto",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "fuentes autorizadas",
      "fecha",
      "alcance"
    ],
    "taxonomyCandidates": [
      14
    ]
  },
  {
    "id": "inteligencia-14",
    "screen": "inteligencia",
    "label": "lagunas",
    "cadence": "semana",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "laguna",
      "impacto",
      "fuente requerida"
    ],
    "taxonomyCandidates": [
      14
    ]
  },
  {
    "id": "programacion-01",
    "screen": "programacion",
    "label": "instrucciones",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "instrucción",
      "revisión",
      "alcance"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "programacion-02",
    "screen": "programacion",
    "label": "objetivos",
    "cadence": "trimestre",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "objetivo",
      "meta",
      "periodo"
    ],
    "taxonomyCandidates": [
      18
    ]
  },
  {
    "id": "programacion-03",
    "screen": "programacion",
    "label": "prioridades",
    "cadence": "día",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "prioridad",
      "criterio",
      "fecha"
    ],
    "taxonomyCandidates": [
      18
    ]
  },
  {
    "id": "programacion-04",
    "screen": "programacion",
    "label": "rutinas",
    "cadence": "semana",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "rutina",
      "recurrencia",
      "excepción"
    ],
    "taxonomyCandidates": [
      11
    ]
  },
  {
    "id": "programacion-05",
    "screen": "programacion",
    "label": "horarios",
    "cadence": "semana",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "turno",
      "zona",
      "intervalo"
    ],
    "taxonomyCandidates": [
      10
    ]
  },
  {
    "id": "programacion-06",
    "screen": "programacion",
    "label": "SOPs",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "procedimiento",
      "versión",
      "estado"
    ],
    "taxonomyCandidates": [
      11
    ]
  },
  {
    "id": "programacion-07",
    "screen": "programacion",
    "label": "skills",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "skill",
      "contrato",
      "versión"
    ],
    "taxonomyCandidates": [
      15
    ]
  },
  {
    "id": "programacion-08",
    "screen": "programacion",
    "label": "pipelines",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "etapa",
      "dependencia",
      "estado"
    ],
    "taxonomyCandidates": [
      15
    ]
  },
  {
    "id": "programacion-09",
    "screen": "programacion",
    "label": "boilerplates",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "plantilla",
      "versión",
      "entrada"
    ],
    "taxonomyCandidates": [
      11
    ]
  },
  {
    "id": "programacion-10",
    "screen": "programacion",
    "label": "automatizaciones",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "regla",
      "estado",
      "condición"
    ],
    "taxonomyCandidates": [
      11
    ]
  },
  {
    "id": "programacion-11",
    "screen": "programacion",
    "label": "triggers",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "disparador",
      "condición",
      "origen"
    ],
    "taxonomyCandidates": [
      11
    ]
  },
  {
    "id": "programacion-12",
    "screen": "programacion",
    "label": "integraciones",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "conector",
      "estado",
      "alcance"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "programacion-13",
    "screen": "programacion",
    "label": "límites",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "restricción",
      "política",
      "vigencia"
    ],
    "taxonomyCandidates": [
      17
    ]
  },
  {
    "id": "programacion-14",
    "screen": "programacion",
    "label": "permisos",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "permiso",
      "principal",
      "alcance"
    ],
    "taxonomyCandidates": [
      17
    ]
  },
  {
    "id": "programacion-15",
    "screen": "programacion",
    "label": "aprobaciones",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "solicitud",
      "decisión",
      "caducidad"
    ],
    "taxonomyCandidates": [
      11,
      17
    ]
  },
  {
    "id": "programacion-16",
    "screen": "programacion",
    "label": "supervisión",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "supervisor",
      "escalado",
      "política"
    ],
    "taxonomyCandidates": [
      12,
      17
    ]
  },
  {
    "id": "programacion-17",
    "screen": "programacion",
    "label": "versiones",
    "cadence": "histórico",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "revisión",
      "fecha",
      "autor"
    ],
    "taxonomyCandidates": [
      16
    ]
  },
  {
    "id": "evolucion-01",
    "screen": "evolucion",
    "label": "competencias nuevas",
    "cadence": "histórico",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "competencia",
      "fecha",
      "evidencia"
    ],
    "taxonomyCandidates": [
      10
    ]
  },
  {
    "id": "evolucion-02",
    "screen": "evolucion",
    "label": "conocimiento incorporado",
    "cadence": "histórico",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "fuente",
      "hecho",
      "revisión"
    ],
    "taxonomyCandidates": [
      14
    ]
  },
  {
    "id": "evolucion-03",
    "screen": "evolucion",
    "label": "procedimientos aprendidos",
    "cadence": "histórico",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "procedimiento",
      "versión",
      "validación"
    ],
    "taxonomyCandidates": [
      11
    ]
  },
  {
    "id": "evolucion-04",
    "screen": "evolucion",
    "label": "patrones",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "patrón",
      "origen",
      "estado"
    ],
    "taxonomyCandidates": [
      11
    ]
  },
  {
    "id": "evolucion-05",
    "screen": "evolucion",
    "label": "actualizaciones",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "actualización",
      "versión",
      "impacto"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "evolucion-06",
    "screen": "evolucion",
    "label": "capacidades",
    "cadence": "versión",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "capacidad",
      "madurez",
      "fecha"
    ],
    "taxonomyCandidates": [
      12
    ]
  },
  {
    "id": "evolucion-07",
    "screen": "evolucion",
    "label": "formación",
    "cadence": "semana",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "actividad",
      "objetivo",
      "evaluación"
    ],
    "taxonomyCandidates": [
      10
    ]
  },
  {
    "id": "evolucion-08",
    "screen": "evolucion",
    "label": "feedback",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "feedback",
      "autor",
      "fecha"
    ],
    "taxonomyCandidates": [
      18
    ]
  },
  {
    "id": "evolucion-09",
    "screen": "evolucion",
    "label": "evaluaciones",
    "cadence": "mes",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "criterio",
      "resultado",
      "muestra"
    ],
    "taxonomyCandidates": [
      18
    ]
  },
  {
    "id": "evolucion-10",
    "screen": "evolucion",
    "label": "resultados",
    "cadence": "mes",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "indicador",
      "periodo",
      "valor"
    ],
    "taxonomyCandidates": [
      18
    ]
  },
  {
    "id": "evolucion-11",
    "screen": "evolucion",
    "label": "errores y mejoras",
    "cadence": "histórico",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "error",
      "corrección",
      "verificación"
    ],
    "taxonomyCandidates": [
      15,
      16
    ]
  },
  {
    "id": "evolucion-12",
    "screen": "evolucion",
    "label": "ROI",
    "cadence": "mes",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "beneficio",
      "coste",
      "periodo",
      "baseline"
    ],
    "taxonomyCandidates": [
      18,
      9
    ]
  },
  {
    "id": "evolucion-13",
    "screen": "evolucion",
    "label": "versiones",
    "cadence": "histórico",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "revisión",
      "cambio",
      "fecha"
    ],
    "taxonomyCandidates": [
      16
    ]
  },
  {
    "id": "evolucion-14",
    "screen": "evolucion",
    "label": "propuestas",
    "cadence": "instante",
    "dataPlane": "business-or-product",
    "atomicFields": [
      "propuesta",
      "impacto",
      "estado"
    ],
    "taxonomyCandidates": [
      18
    ]
  },
  {
    "id": "universo-01",
    "screen": "universo",
    "label": "aspecto",
    "cadence": "versión",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "aspecto",
      "referencia",
      "versión"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-02",
    "screen": "universo",
    "label": "peinado y vestuario",
    "cadence": "día",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "vestuario",
      "peinado",
      "fecha"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-03",
    "screen": "universo",
    "label": "complementos",
    "cadence": "versión",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "accesorio",
      "referencia",
      "versión"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-04",
    "screen": "universo",
    "label": "voz",
    "cadence": "versión",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "voz",
      "proveedor",
      "consentimiento"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-05",
    "screen": "universo",
    "label": "gestos",
    "cadence": "instante",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "gesto",
      "expresión",
      "contexto"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-06",
    "screen": "universo",
    "label": "oficina",
    "cadence": "versión",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "espacio",
      "referencia",
      "versión"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-07",
    "screen": "universo",
    "label": "espacios personales",
    "cadence": "versión",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "espacio",
      "referencia",
      "privacidad"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-08",
    "screen": "universo",
    "label": "biografía",
    "cadence": "versión",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "episodio",
      "fecha narrativa",
      "canon"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-09",
    "screen": "universo",
    "label": "aficiones",
    "cadence": "versión",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "afición",
      "preferencia",
      "canon"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-10",
    "screen": "universo",
    "label": "actividades simuladas",
    "cadence": "hora",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "actividad",
      "inicio",
      "fin"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-11",
    "screen": "universo",
    "label": "escenas",
    "cadence": "hora",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "escena",
      "estado",
      "referencia"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-12",
    "screen": "universo",
    "label": "álbum",
    "cadence": "histórico",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "activo",
      "fecha",
      "procedencia"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-13",
    "screen": "universo",
    "label": "ambientes",
    "cadence": "instante",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "ambiente",
      "contexto",
      "estado"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-14",
    "screen": "universo",
    "label": "preferencias",
    "cadence": "versión",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "preferencia",
      "alcance",
      "versión"
    ],
    "taxonomyCandidates": []
  },
  {
    "id": "universo-15",
    "screen": "universo",
    "label": "activación narrativa",
    "cadence": "versión",
    "dataPlane": "narrative-or-representation",
    "atomicFields": [
      "habilitación",
      "consentimiento",
      "versión"
    ],
    "taxonomyCandidates": []
  }
] as const;
export const actorScreenRosterReference=[
  {
    "identityId": "generic-direccion",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-comercial",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-atencion",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-operaciones",
    "primaryParent": "agntia-marcos",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-compras",
    "primaryParent": "agntia-marcos",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-finanzas",
    "primaryParent": "agntia-antonio",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-legal",
    "primaryParent": "agntia-juan-gestoria",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-administrativo",
    "primaryParent": "agntia-juan-gestoria",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-rrhh",
    "primaryParent": "agntia-ana",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-marketing",
    "primaryParent": "agntia-pedro",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-contenido",
    "primaryParent": "agntia-pedro",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "generic-compliance",
    "primaryParent": "agntia-pedro",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "historical-openmuse",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "agntia-laia",
    "primaryParent": null,
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "historical-lorenzo",
    "primaryParent": "agntia-pedro",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "historical-juan",
    "primaryParent": "agntia-antonio",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "historical-manu",
    "primaryParent": "agntia-marcos",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "historical-marta",
    "primaryParent": "agntia-ana",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "historical-ana",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "agntia-marcos",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "agntia-antonio",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "agntia-juan-gestoria",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "agntia-ana",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "agntia-pedro",
    "primaryParent": "agntia-laia",
    "status": "proposed",
    "simulationEligible": true,
    "activation": false,
    "authority": "none"
  },
  {
    "identityId": "agntia-juan-finanzas",
    "primaryParent": null,
    "status": "quarantined-conflict",
    "simulationEligible": false,
    "activation": false,
    "authority": "none"
  }
] as const;
