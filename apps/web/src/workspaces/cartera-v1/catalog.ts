import { local, txt } from "../../i18n";
export type Kind="Cliente"|"Proyecto"|"Lead"|"Campaña"|"Propuesta"|"Factura"|"Contrato"|"Soporte";
export type Entry={id:string;kind:Kind;title:string;client:string;amount:number;progress:number;status:string;cover:string;description:string};
export const covers=[["web",txt("Software y web")],["sales",txt("Ventas")],["money",txt("Finanzas")],["meeting",txt("Consultoría")],["campaign",txt("Marketing")],["work",txt("Operaciones")],["legal",txt("Contratos")],["shop",txt("Comercio")]] as const;
export const coverUrl=(key:string)=>key.startsWith("data:image/")?key:import.meta.env.BASE_URL+"cartera/"+key+".webp";
export const money=(n:number)=>n.toLocaleString(local(),{style:"currency",currency:"EUR",maximumFractionDigits:0});
export const entries:Entry[]=[
{id:"acme",kind:"Proyecto",title:txt("Lanzamiento web ACME"),client:"ACME",amount:42000,progress:78,status:"Pendiente",cover:"web",description:txt("La nueva web está preparada para la revisión de lanzamiento.")},
{id:"sales",kind:"Proyecto",title:txt("Automatización de ventas"),client:"Nortia Group",amount:58000,progress:64,status:"Activo",cover:"sales",description:txt("Automatización del seguimiento comercial y cualificación.")},
{id:"audit",kind:"Proyecto",title:txt("Auditoría de operaciones"),client:"Clínica Sol",amount:9500,progress:91,status:"Activo",cover:"work",description:txt("Revisión de procesos y oportunidades de mejora.")},
{id:"client",kind:"Cliente",title:"ACME",client:"ACME",amount:0,progress:0,status:"Activo",cover:"meeting",description:txt("Relación empresarial y proyectos de transformación digital.")},
{id:"proposal",kind:"Propuesta",title:"Consultoría Norte",client:"Consultoría Norte",amount:12500,progress:0,status:"Pendiente",cover:"meeting",description:txt("Propuesta preparada para revisión.")},
{id:"campaign",kind:"Campaña",title:txt("Campaña Q1"),client:"Restaurante Mar",amount:18000,progress:82,status:"En riesgo",cover:"campaign",description:txt("Creatividades preparadas; pendiente de respuesta.")},
{id:"invoice",kind:"Factura",title:txt("Factura Laura Méndez"),client:"Laura Méndez",amount:4800,progress:0,status:"Vencida",cover:"money",description:txt("Cobro pendiente de seguimiento.")},
{id:"invoice2",kind:"Factura",title:"Factura ACME",client:"ACME",amount:12000,progress:0,status:"Pendiente",cover:"money",description:txt("Factura pendiente de cobro.")},
{id:"lead",kind:"Lead",title:"Restaurante Mar",client:"Restaurante Mar",amount:8000,progress:0,status:"Nuevo",cover:"shop",description:txt("Oportunidad de digitalización comercial.")},
{id:"lead2",kind:"Lead",title:"Tienda Luna",client:"Tienda Luna",amount:6500,progress:0,status:"Nuevo",cover:"shop",description:txt("Explorar presencia digital y ventas.")},
{id:"legal",kind:"Contrato",title:txt("Expediente Juan Gestoría"),client:"Juan Gestoría",amount:0,progress:0,status:"En riesgo",cover:"legal",description:txt("Documentación pendiente de revisión.")}];
export const sections=[[txt("Seguir trabajando"),["Proyecto","Campaña"]],[txt("Pendiente de ti"),["Pendiente"]],[txt("A punto de cobrar"),["Factura"]],[txt("Nuevos leads"),["Lead"]],[txt("En riesgo"),["En riesgo","Vencida"]]] as const;
