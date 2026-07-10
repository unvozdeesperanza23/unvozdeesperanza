import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
    title: "Una Voz de Esperanza — ADOSE",
    description: "Panel de gestión del plan evangelístico Una Voz de Esperanza",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="es">
            <body className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen">
                {children}
                <Toaster position="top-center" />
            </body>
        </html>
    );
}
