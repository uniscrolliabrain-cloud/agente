// Stable editorial IDs: order is a preference, not the identity of a page.
const definitions = [
  ["informacion", "Información", ["Fuentes", "Aplicaciones", "Documentos", "Entrevistas", "Vídeos y escaneados", "Historia", "Decisiones y aprendizajes", "Conocimiento pendiente"]],
  ["identidad", "Identidad", ["One pager", "Misión", "Visión", "Valores", "Cultura", "Marca y manual", "Web y presencia digital", "Puesta a punto"]],
  ["objetivos", "Objetivos", ["Ideas y dirección", "Plan de negocio", "Semana", "Mes", "Tres meses y trimestres", "Año", "Cinco años", "Diez años"]],
  ["relaciones", "Relaciones", ["Clientes", "Clientes potenciales y antiguos", "Proveedores", "Socios y accionistas", "Colaboradores y distribuidores", "Competencia", "Instituciones y comunidad", "Historial y compromisos"]],
  ["equipo", "Equipo", ["Personas", "Organigrama", "Puestos", "Responsabilidades", "Agentes", "Incorporación", "Formación en herramientas y SOPs", "Formación en KPIs"]],
  ["procesos", "Procesos", ["Cómo trabajamos", "Captación", "Marketing", "Ventas y scripts", "Atención", "Producción y servicios", "Administración", "SOPs, calidad y seguridad"]],
  ["recursos", "Recursos", ["Productos", "Servicios", "Finanzas", "Inventario y materiales", "Instalaciones", "Tecnología y cuentas", "Legal y contratos", "Presupuesto y mantenimiento"]],
  ["resultados", "Resultados", ["Indicadores", "Ventas", "Marketing", "Finanzas", "Operaciones y calidad", "Clientes", "Equipo", "Revisión y mejora"]],
] as const;
export const companyCategories = definitions.map(([id,label,titles]) => ({
  id, label, exercises: titles.map((title,index) => ({
    id: id + "-" + String(index+1).padStart(2,"0"),
    number: index+1, title,
  })),
}));
export const companyExercise = (id: string) => companyCategories.flatMap((c) => c.exercises.map((e) => ({ ...e, area: c.label }))).find((e) => e.id === id);
