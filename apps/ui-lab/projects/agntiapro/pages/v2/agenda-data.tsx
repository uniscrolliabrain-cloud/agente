import { BarChart3, CalendarDays, CircleCheck, GraduationCap, Leaf, Mail, MessageCircle, Phone, Users } from "lucide-react";
import type { ReactNode } from "react";

export type T = { h: string; t: string; s: string; d: string; ic: ReactNode; c: string; prio?: boolean; done?: boolean; now?: boolean };
export const DIA: T[] = [
  { h: "08", t: "Briefing", s: "Equipo · Revisión del día", d: "30 min", ic: <Users size={19} />, c: "#f08a3c", done: true },
  { h: "09", t: "Llamadas hotel", s: "Cliente · Preparación y seguimiento", d: "1 h", ic: <Phone size={19} />, c: "#4c8df5", prio: true, now: true },
  { h: "10", t: "WhatsApp", s: "Mensajes · Seguimiento clientes", d: "30 min", ic: <MessageCircle size={19} />, c: "#2fbf71" },
  { h: "11", t: "Formación", s: "Curso interno · Coordinación", d: "1 h", ic: <GraduationCap size={19} />, c: "#a77cf5" },
  { h: "12", t: "Descanso vida", s: "Pausa · Bienestar", d: "1 h", ic: <Leaf size={19} />, c: "#3fbf9b" },
  { h: "13", t: "Reservas", s: "Gestión · Confirmaciones", d: "45 min", ic: <CalendarDays size={19} />, c: "#e0b54e" },
  { h: "15", t: "Revisión sprint", s: "Equipo · Avance y próximos pasos", d: "1 h", ic: <BarChart3 size={19} />, c: "#e0569c" },
  { h: "17", t: "Cierre", s: "Resumen · Cierre del día", d: "30 min", ic: <CircleCheck size={19} />, c: "#5b7cf0" },
];
export const MAIL = <Mail size={19} />;
