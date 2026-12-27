import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from 'react';
import RastreadorAfiliados from '@/components/RastreadorAfiliados';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: 'VellumHub | Plataforma Global de Autopublicación y Audiolibros IA',
  description:
    'Publica tu libro sin fronteras en vellumhubooks.com. Gana hasta el 80% de regalías mundiales con Lector Inmersivo, Narrador IA y pagos globales o Yape/Plin.',
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
  <RastreadorAfiliados />
</Suspense>
        <div className="flex-1">{children}</div>

        {/* Footer Global con Marco Legal y Derechos */}
        <footer className="bg-[#0B192C] text-slate-300 border-t border-slate-800 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
            <div className="space-y-2">
              <div className="text-base font-extrabold text-white tracking-tight">
                Vellum<span className="text-amber-400">Hub</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Plataforma global de autopublicación digital y lectura inmersiva con IA. Los autores conservan el 100% de sus derechos y ganan el 80% de regalías.
              </p>
            </div>

            <div>
              <h4 className="font-extrabold uppercase tracking-wider text-amber-400 mb-3">
                Marco Legal y Derechos
              </h4>
              <ul className="space-y-2">
                <li>
                  <a href="/legal?tab=contrato" className="hover:text-amber-400 transition">
                    Contrato de Licencia de Distribución (80%)
                  </a>
                </li>
                <li>
                  <a href="/legal?tab=autoria" className="hover:text-amber-400 transition">
                    Declaración de Autoría e Inteligencia Artificial
                  </a>
                </li>
                <li>
                  <a href="/legal?tab=reembolsos" className="hover:text-amber-400 transition">
                    Política de Reembolsos (Productos Digitales)
                  </a>
                </li>
                <li>
                  <a href="/legal?tab=antipirateria" className="hover:text-amber-400 transition">
                    Reglas Contra la Piratería y Propiedad Intelectual
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-extrabold uppercase tracking-wider text-amber-400 mb-3">
                Publicación y Verificación
              </h4>
              <ul className="space-y-2">
                <li>
                  <a href="/publicar" className="hover:text-amber-400 transition">
                    Publicar un Libro en VellumHub
                  </a>
                               </li>
                <li>
                  <a href="/legal" className="hover:text-amber-400 transition">
                    Centro Legal Completo (v1.0-2026)
                  </a>
                </li>
                <li>
                  <a href="/afiliados" className="hover:text-amber-400 transition">
                    Programa de Afiliados y Embajadores (15%)
                  </a>
                </li>
              </ul>
              <p className="text-[11px] text-slate-500 pt-2">
                © 2026 VellumHub (vellumhubooks.com). Todos los derechos reservados.
              </p>
            </div>
          </div>
               </footer>
      </body>
    </html>
  );
}

