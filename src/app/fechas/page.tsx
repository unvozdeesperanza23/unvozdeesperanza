"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
    supabase,
    getSesion,
    Hito,
    Fase,
    EstadoHito,
    FASE_LABELS,
    ESTADO_LABELS,
    ESTADO_COLORS,
    formatFecha,
    Sesion,
} from "@/lib/supabase";

const FASES: Fase[] = ["preparacion", "siembra", "cosecha_temprana", "segunda_cosecha"];
const ESTADOS: EstadoHito[] = ["confirmado", "pendiente", "por_confirmar"];

export default function FechasPage() {
    const router = useRouter();
    const [sesion, setSesion] = useState<Sesion | null>(null);
    const [hitos, setHitos] = useState<Hito[]>([]);
    const [loading, setLoading] = useState(true);
    const [editando, setEditando] = useState<string | null>(null);
    const [creando, setCreando] = useState<Fase | null>(null);

    useEffect(() => {
        const s = getSesion();
        if (!s) {
            router.push("/login");
            return;
        }
        setSesion(s);
        cargarHitos();
    }, []);

    async function cargarHitos() {
        setLoading(true);
        const { data, error } = await supabase.from("hitos").select("*").order("orden");
        if (error) toast.error("No se pudieron cargar los hitos");
        setHitos(data ?? []);
        setLoading(false);
    }

    function cerrarSesion() {
        localStorage.removeItem("uve_session");
        router.push("/login");
    }

    async function cambiarEstado(hito: Hito, estado: EstadoHito) {
        const { error } = await supabase
            .from("hitos")
            .update({ estado, updated_at: new Date().toISOString() })
            .eq("id", hito.id);
        if (error) {
            toast.error("Error al actualizar estado");
            return;
        }
        setHitos((prev) => prev.map((h) => (h.id === hito.id ? { ...h, estado } : h)));
        toast.success("Estado actualizado");
    }

    async function guardarEdicion(hito: Hito, cambios: Partial<Hito>) {
        const { error } = await supabase
            .from("hitos")
            .update({ ...cambios, updated_at: new Date().toISOString() })
            .eq("id", hito.id);
        if (error) {
            toast.error("Error al guardar");
            return;
        }
        setHitos((prev) => prev.map((h) => (h.id === hito.id ? { ...h, ...cambios } : h)));
        setEditando(null);
        toast.success("Hito actualizado");
    }

    async function eliminarHito(hito: Hito) {
        if (!confirm(`¿Eliminar "${hito.titulo}"?`)) return;
        const { error } = await supabase.from("hitos").delete().eq("id", hito.id);
        if (error) {
            toast.error("Error al eliminar");
            return;
        }
        setHitos((prev) => prev.filter((h) => h.id !== hito.id));
        toast.success("Hito eliminado");
    }

    async function crearHito(fase: Fase, datos: Partial<Hito>) {
        const maxOrden = Math.max(0, ...hitos.filter((h) => h.fase === fase).map((h) => h.orden));
        const { data, error } = await supabase
            .from("hitos")
            .insert({
                fase,
                titulo: datos.titulo || "Nuevo hito",
                descripcion: datos.descripcion || null,
                fecha_inicio: datos.fecha_inicio || null,
                fecha_fin: datos.fecha_fin || null,
                estado: datos.estado || "pendiente",
                responsable: datos.responsable || null,
                orden: maxOrden + 10,
            })
            .select()
            .single();
        if (error || !data) {
            toast.error("Error al crear hito");
            return;
        }
        setHitos((prev) => [...prev, data as Hito]);
        setCreando(null);
        toast.success("Hito creado");
    }

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center text-slate-500">Cargando…</div>;
    }

    return (
        <div className="max-w-3xl mx-auto px-4 py-8">
            <header className="flex items-center justify-between mb-6">
                <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-brasa">
                        ADOSE · Una Voz de Esperanza
                    </div>
                    <h1 className="text-xl font-bold">Línea de tiempo</h1>
                </div>
                <div className="flex items-center gap-3 text-sm">
                    <span className="text-slate-500">{sesion?.nombre}</span>
                    <button onClick={cerrarSesion} className="text-slate-400 hover:text-slate-700">
                        Salir
                    </button>
                </div>
            </header>

            {FASES.map((fase) => (
                <section key={fase} className="mb-8">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-xs font-bold uppercase tracking-wide text-brasa">
                            {FASE_LABELS[fase]}
                        </h2>
                        <button
                            onClick={() => setCreando(fase)}
                            className="text-xs text-slate-400 hover:text-brasa"
                        >
                            + Agregar hito
                        </button>
                    </div>

                    {creando === fase && (
                        <FormularioHito
                            onCancelar={() => setCreando(null)}
                            onGuardar={(datos) => crearHito(fase, datos)}
                        />
                    )}

                    <div className="space-y-3">
                        {hitos
                            .filter((h) => h.fase === fase)
                            .map((hito) =>
                                editando === hito.id ? (
                                    <FormularioHito
                                        key={hito.id}
                                        hito={hito}
                                        onCancelar={() => setEditando(null)}
                                        onGuardar={(datos) => guardarEdicion(hito, datos)}
                                    />
                                ) : (
                                    <div
                                        key={hito.id}
                                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1">
                                                <div className="font-semibold text-sm">{hito.titulo}</div>
                                                <div className="text-xs text-slate-500 mt-0.5">
                                                    {formatFecha(hito.fecha_inicio)}
                                                    {hito.fecha_fin && hito.fecha_fin !== hito.fecha_inicio
                                                        ? ` – ${formatFecha(hito.fecha_fin)}`
                                                        : ""}
                                                    {hito.responsable ? ` · ${hito.responsable}` : ""}
                                                </div>
                                                {hito.descripcion && (
                                                    <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                                                        {hito.descripcion}
                                                    </div>
                                                )}
                                            </div>
                                            <select
                                                value={hito.estado}
                                                onChange={(e) => cambiarEstado(hito, e.target.value as EstadoHito)}
                                                className={`text-xs font-medium px-2 py-1 rounded-full border-0 ${ESTADO_COLORS[hito.estado]}`}
                                            >
                                                {ESTADOS.map((e) => (
                                                    <option key={e} value={e}>
                                                        {ESTADO_LABELS[e]}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="flex gap-3 mt-2 text-xs">
                                            <button
                                                onClick={() => setEditando(hito.id)}
                                                className="text-slate-400 hover:text-brasa"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => eliminarHito(hito)}
                                                className="text-slate-400 hover:text-red-600"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                )
                            )}
                        {hitos.filter((h) => h.fase === fase).length === 0 && creando !== fase && (
                            <div className="text-sm text-slate-400 italic">Sin hitos todavía</div>
                        )}
                    </div>
                </section>
            ))}
        </div>
    );
}

function FormularioHito({
    hito,
    onGuardar,
    onCancelar,
}: {
    hito?: Hito;
    onGuardar: (datos: Partial<Hito>) => void;
    onCancelar: () => void;
}) {
    const [titulo, setTitulo] = useState(hito?.titulo ?? "");
    const [descripcion, setDescripcion] = useState(hito?.descripcion ?? "");
    const [fechaInicio, setFechaInicio] = useState(hito?.fecha_inicio ?? "");
    const [fechaFin, setFechaFin] = useState(hito?.fecha_fin ?? "");
    const [responsable, setResponsable] = useState(hito?.responsable ?? "");
    const [estado, setEstado] = useState<EstadoHito>(hito?.estado ?? "pendiente");

    return (
        <div className="rounded-lg border border-brasa/40 bg-white dark:bg-slate-900 p-4 mb-3 space-y-2">
            <input
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Título del hito"
                className="w-full text-sm font-semibold px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
            />
            <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Detalle (opcional)"
                rows={2}
                className="w-full text-sm px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
            />
            <div className="grid grid-cols-2 gap-2">
                <input
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="text-sm px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
                />
                <input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="text-sm px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
                />
            </div>
            <div className="grid grid-cols-2 gap-2">
                <input
                    value={responsable}
                    onChange={(e) => setResponsable(e.target.value)}
                    placeholder="Responsable (opcional)"
                    className="text-sm px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
                />
                <select
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoHito)}
                    className="text-sm px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
                >
                    {ESTADOS.map((e) => (
                        <option key={e} value={e}>
                            {ESTADO_LABELS[e]}
                        </option>
                    ))}
                </select>
            </div>
            <div className="flex gap-2 justify-end pt-1">
                <button onClick={onCancelar} className="text-xs text-slate-400 px-3 py-1.5">
                    Cancelar
                </button>
                <button
                    onClick={() =>
                        onGuardar({
                            titulo,
                            descripcion: descripcion || null,
                            fecha_inicio: fechaInicio || null,
                            fecha_fin: fechaFin || null,
                            responsable: responsable || null,
                            estado,
                        })
                    }
                    className="text-xs font-medium bg-brasa text-white px-3 py-1.5 rounded"
                >
                    Guardar
                </button>
            </div>
        </div>
    );
}
