import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Fase = "preparacion" | "siembra" | "cosecha_temprana" | "segunda_cosecha";
export type EstadoHito = "confirmado" | "pendiente" | "por_confirmar";

export interface Hito {
    id: string;
    fase: Fase;
    titulo: string;
    descripcion: string | null;
    fecha_inicio: string | null;
    fecha_fin: string | null;
    estado: EstadoHito;
    responsable: string | null;
    orden: number;
    created_at: string;
    updated_at: string;
}

export interface Sesion {
    id: string;
    nombre: string;
    es_admin: boolean;
    permisos: string[];
}

export const FASE_LABELS: Record<Fase, string> = {
    preparacion: "Preparación",
    siembra: "Siembra",
    cosecha_temprana: "Cosecha Temprana",
    segunda_cosecha: "Segunda Cosecha",
};

export const ESTADO_LABELS: Record<EstadoHito, string> = {
    confirmado: "Confirmado",
    pendiente: "Pendiente",
    por_confirmar: "Por confirmar",
};

export const ESTADO_COLORS: Record<EstadoHito, string> = {
    confirmado: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    pendiente: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    por_confirmar: "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
};

export function formatFecha(dateStr: string | null): string {
    if (!dateStr) return "—";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("es-DO", { year: "numeric", month: "short", day: "numeric" });
}

export function getSesion(): Sesion | null {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem("uve_session");
    if (!raw) return null;
    try {
        return JSON.parse(raw) as Sesion;
    } catch {
        return null;
    }
}
