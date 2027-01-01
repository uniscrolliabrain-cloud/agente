// Public-safe synthetic repository inventory. No live GitHub data or credentials.
import { datosDe, txtDato } from "../../i18n";
export type RepoState =
  | "PLATAFORMA"
  | "DOCS_ONLY"
  | "SCAFFOLD"
  | "IMPLEMENTATION"
  | "PRODUCT_LOCAL"
  | "SIN_CLASIFICAR";

export type Repo = {
  name: string;
  project: string;
  visibility: "Público" | "Privado";
  state: RepoState;
  stateLabel: string;
  language: string;
  sizeKb: number;
  files?: number;
  sha: string;
  commitTitle: string;
  license: string;
  issues: number;
  tests: number | null;
  testsLabel: string;
  commands: string[];
  env: string[];
  docs: string[];
  storage: string;
  branches: { name: string; note: string }[];
  summary: string;
  done: string[];
  pending: string[];
  deploy: string;
};

export const ORG = "interfaz-demo";
export const READ_DATE = txtDato("Escenario sintético");
const INVENTARIO: Repo[] = [
  {
    "name": "agente",
    "project": "Plataforma",
    "visibility": "Público",
    "state": "PLATAFORMA",
    "stateLabel": "Plataforma de ejemplo",
    "language": "TypeScript",
    "sizeKb": 320,
    "files": 12,
    "sha": "abc10000",
    "commitTitle": "docs: escenario sintético de plataforma",
    "license": "Ejemplo",
    "issues": 0,
    "tests": 12,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Plataforma.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "acme-demo",
    "project": "Empresa ACME",
    "visibility": "Público",
    "state": "DOCS_ONLY",
    "stateLabel": "Solo documentación",
    "language": "Documentación",
    "sizeKb": 493,
    "files": 21,
    "sha": "abc10025",
    "commitTitle": "docs: escenario sintético de empresa acme",
    "license": "Ejemplo",
    "issues": 1,
    "tests": 0,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Empresa ACME.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "ventas-demo",
    "project": "Ventas",
    "visibility": "Público",
    "state": "SCAFFOLD",
    "stateLabel": "Esqueleto de ejemplo",
    "language": "TypeScript",
    "sizeKb": 666,
    "files": 30,
    "sha": "abc1004a",
    "commitTitle": "docs: escenario sintético de ventas",
    "license": "Ejemplo",
    "issues": 2,
    "tests": 18,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Ventas.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "conocimiento-demo",
    "project": "Conocimiento",
    "visibility": "Público",
    "state": "SIN_CLASIFICAR",
    "stateLabel": "Sin clasificar",
    "language": "TypeScript",
    "sizeKb": 839,
    "files": 39,
    "sha": "abc1006f",
    "commitTitle": "docs: escenario sintético de conocimiento",
    "license": "Ejemplo",
    "issues": 3,
    "tests": 21,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Conocimiento.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "marca-demo",
    "project": "Marca",
    "visibility": "Público",
    "state": "SCAFFOLD",
    "stateLabel": "Esqueleto de ejemplo",
    "language": "TypeScript",
    "sizeKb": 1012,
    "files": 48,
    "sha": "abc10094",
    "commitTitle": "docs: escenario sintético de marca",
    "license": "Ejemplo",
    "issues": 0,
    "tests": 24,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Marca.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "finanzas-demo",
    "project": "Finanzas",
    "visibility": "Público",
    "state": "SCAFFOLD",
    "stateLabel": "Esqueleto de ejemplo",
    "language": "TypeScript",
    "sizeKb": 1185,
    "files": 57,
    "sha": "abc100b9",
    "commitTitle": "docs: escenario sintético de finanzas",
    "license": "Ejemplo",
    "issues": 1,
    "tests": 27,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Finanzas.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "redes-demo",
    "project": "Redes",
    "visibility": "Público",
    "state": "SCAFFOLD",
    "stateLabel": "Esqueleto de ejemplo",
    "language": "TypeScript",
    "sizeKb": 1358,
    "files": 66,
    "sha": "abc100de",
    "commitTitle": "docs: escenario sintético de redes",
    "license": "Ejemplo",
    "issues": 2,
    "tests": 30,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Redes.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "marketing-demo",
    "project": "Marketing",
    "visibility": "Público",
    "state": "IMPLEMENTATION",
    "stateLabel": "Implementación simulada",
    "language": "TypeScript",
    "sizeKb": 1531,
    "files": 75,
    "sha": "abc10103",
    "commitTitle": "docs: escenario sintético de marketing",
    "license": "Ejemplo",
    "issues": 3,
    "tests": 33,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Marketing.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "legal-demo",
    "project": "Legal",
    "visibility": "Público",
    "state": "IMPLEMENTATION",
    "stateLabel": "Implementación simulada",
    "language": "TypeScript",
    "sizeKb": 1704,
    "files": 84,
    "sha": "abc10128",
    "commitTitle": "docs: escenario sintético de legal",
    "license": "Ejemplo",
    "issues": 0,
    "tests": 36,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Legal.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "seguros-demo",
    "project": "Seguros",
    "visibility": "Público",
    "state": "DOCS_ONLY",
    "stateLabel": "Solo documentación",
    "language": "Documentación",
    "sizeKb": 1877,
    "files": 93,
    "sha": "abc1014d",
    "commitTitle": "docs: escenario sintético de seguros",
    "license": "Ejemplo",
    "issues": 1,
    "tests": 0,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Seguros.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "clientes-demo",
    "project": "Clientes",
    "visibility": "Público",
    "state": "SCAFFOLD",
    "stateLabel": "Esqueleto de ejemplo",
    "language": "TypeScript",
    "sizeKb": 2050,
    "files": 102,
    "sha": "abc10172",
    "commitTitle": "docs: escenario sintético de clientes",
    "license": "Ejemplo",
    "issues": 2,
    "tests": 42,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Clientes.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "seguridad-demo",
    "project": "Ciberseguridad",
    "visibility": "Público",
    "state": "IMPLEMENTATION",
    "stateLabel": "Implementación simulada",
    "language": "TypeScript",
    "sizeKb": 2223,
    "files": 111,
    "sha": "abc10197",
    "commitTitle": "docs: escenario sintético de ciberseguridad",
    "license": "Ejemplo",
    "issues": 3,
    "tests": 45,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Ciberseguridad.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "formacion-demo",
    "project": "Formación",
    "visibility": "Público",
    "state": "DOCS_ONLY",
    "stateLabel": "Solo documentación",
    "language": "Documentación",
    "sizeKb": 2396,
    "files": 120,
    "sha": "abc101bc",
    "commitTitle": "docs: escenario sintético de formación",
    "license": "Ejemplo",
    "issues": 0,
    "tests": 0,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Formación.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "gestoria-demo",
    "project": "Gestoría",
    "visibility": "Público",
    "state": "PRODUCT_LOCAL",
    "stateLabel": "Producto local de ejemplo",
    "language": "TypeScript",
    "sizeKb": 2569,
    "files": 129,
    "sha": "abc101e1",
    "commitTitle": "docs: escenario sintético de gestoría",
    "license": "Ejemplo",
    "issues": 1,
    "tests": 51,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Gestoría.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "video-demo",
    "project": "Vídeo",
    "visibility": "Público",
    "state": "PRODUCT_LOCAL",
    "stateLabel": "Producto local de ejemplo",
    "language": "TypeScript",
    "sizeKb": 2742,
    "files": 138,
    "sha": "abc10206",
    "commitTitle": "docs: escenario sintético de vídeo",
    "license": "Ejemplo",
    "issues": 2,
    "tests": 54,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Vídeo.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "comunicacion-demo",
    "project": "Comunicación",
    "visibility": "Privado",
    "state": "DOCS_ONLY",
    "stateLabel": "Solo documentación",
    "language": "Documentación",
    "sizeKb": 2915,
    "files": 147,
    "sha": "abc1022b",
    "commitTitle": "docs: escenario sintético de comunicación",
    "license": "Ejemplo",
    "issues": 3,
    "tests": 0,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Comunicación.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  },
  {
    "name": "diseno-demo",
    "project": "Diseño",
    "visibility": "Privado",
    "state": "DOCS_ONLY",
    "stateLabel": "Solo documentación",
    "language": "Documentación",
    "sizeKb": 3088,
    "files": 156,
    "sha": "abc10250",
    "commitTitle": "docs: escenario sintético de diseño",
    "license": "Ejemplo",
    "issues": 0,
    "tests": 0,
    "testsLabel": "recuento sintético",
    "commands": [
      "pnpm install",
      "pnpm test"
    ],
    "env": [
      "APP_MODE",
      "PORT"
    ],
    "docs": [
      "README.md",
      "docs/overview.md"
    ],
    "storage": "Almacenamiento simulado",
    "branches": [
      {
        "name": "main",
        "note": "Base de ejemplo"
      },
      {
        "name": "demo/next",
        "note": "Trabajo simulado"
      }
    ],
    "summary": "Repositorio ficticio para ilustrar el espacio Diseño.",
    "done": [
      "Inventario de ejemplo"
    ],
    "pending": [
      "Validación simulada"
    ],
    "deploy": "Sin despliegue real"
  }
];
/** Lo que se ve, en el idioma elegido. Las cuentas se hacen con el original. */
export const REPOS: Repo[] = datosDe(INVENTARIO);
export const TOTAL_TESTS = REPOS.reduce((sum, r) => sum + (r.tests ?? 0), 0);
export const TOTAL_ISSUES = REPOS.reduce((sum, r) => sum + r.issues, 0);
export const PUBLIC_COUNT = INVENTARIO.filter((r) => r.visibility === "Público").length;

export const STATE_TONE: Record<RepoState, "ok" | "warn" | "off" | "info"> = {
  PLATAFORMA: "info",
  DOCS_ONLY: "off",
  SCAFFOLD: "warn",
  IMPLEMENTATION: "ok",
  PRODUCT_LOCAL: "ok",
  SIN_CLASIFICAR: "warn",
};

export const ACTIVITY = datosDe([["Inventario de ejemplo","push simulado · main","Hoy"],["Revisión del espacio","docs · ejemplo","Hoy"],["18 workspaces de ejemplo","docs · simulación","Hoy"],["Interfaz móvil revisada","fix · simulación","Hoy"]]);
export const SESSIONS = datosDe([["Auditoría de ejemplo","agente","Leída","Hoy"],["Fichas de ejemplo","agente","Con cambios","Hoy"],["18 workspaces de Agntia Code","agente","Con cambios","Hoy"],["Revisión móvil","agente","Con cambios","Hoy"]]);
export const JOURNAL = datosDe([["Hoy","Inventario de ejemplo","Entrega","ok"],["Hoy","Revisión simulada","Hallazgo","warn"],["Hoy","Escenario de ejemplo","Decisión","info"],["Hoy","Datos sintéticos","Decisión","ok"]]);
