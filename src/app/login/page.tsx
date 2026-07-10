"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
    const router = useRouter();
    const [pin, setPin] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [shake, setShake] = useState(false);

    async function handlePinSubmit(currentPin: string) {
        if (currentPin.length !== 6) return;
        setLoading(true);
        setError("");

        const { data, error: dbError } = await supabase
            .from("access_pins")
            .select("id, nombre, es_admin, permisos")
            .eq("pin", currentPin)
            .eq("activo", true)
            .single();

        if (dbError || !data) {
            setLoading(false);
            setError("PIN incorrecto");
            setShake(true);
            setPin("");
            setTimeout(() => setShake(false), 600);
            return;
        }

        localStorage.setItem(
            "uve_session",
            JSON.stringify({
                id: data.id,
                nombre: data.nombre,
                es_admin: data.es_admin,
                permisos: data.permisos ?? [],
            })
        );
        router.push("/fechas");
    }

    function handleDigit(digit: string) {
        if (loading) return;
        if (pin.length >= 6) return;
        const newPin = pin + digit;
        setPin(newPin);
        setError("");
        if (newPin.length === 6) {
            handlePinSubmit(newPin);
        }
    }

    function handleBackspace() {
        if (loading) return;
        setPin((p) => p.slice(0, -1));
        setError("");
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4">
            <div className="text-center">
                <div className="text-sm font-semibold uppercase tracking-wide text-brasa">ADOSE</div>
                <h1 className="text-2xl font-bold mt-1">Una Voz de Esperanza</h1>
                <p className="text-sm text-slate-500 mt-1">Ingresá tu PIN de 6 dígitos</p>
            </div>

            <div className={`flex gap-2 ${shake ? "animate-shake" : ""}`}>
                {Array.from({ length: 6 }).map((_, i) => (
                    <div
                        key={i}
                        className="w-10 h-12 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xl font-bold"
                    >
                        {pin[i] ? "•" : ""}
                    </div>
                ))}
            </div>

            {error && <div className="text-red-600 text-sm">{error}</div>}
            {loading && <div className="text-slate-500 text-sm">Verificando…</div>}

            <div className="grid grid-cols-3 gap-3 w-56">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                    <button
                        key={d}
                        onClick={() => handleDigit(d)}
                        className="h-14 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-lg font-semibold active:scale-95 transition"
                    >
                        {d}
                    </button>
                ))}
                <div />
                <button
                    onClick={() => handleDigit("0")}
                    className="h-14 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-lg font-semibold active:scale-95 transition"
                >
                    0
                </button>
                <button
                    onClick={handleBackspace}
                    className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-medium active:scale-95 transition"
                >
                    ⌫
                </button>
            </div>
        </div>
    );
}
