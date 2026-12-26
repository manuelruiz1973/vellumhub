'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  BookOpen,
  Lock,
  Unlock,
  X,
  ShoppingCart,
  Sparkles,
  CheckCircle2,
  Type,
  Sun,
  Moon,
} from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface LectorMuestraGratisProps {
  isOpen: boolean;
  onClose: () => void;
  onComprarClick: () => void;
  libro: {
    id: string;
    titulo: string;
    autor: string;
    sinopsis: string;
    precioUSD: number;
    categoria?: string;
    capituloGratis?: string;
  } | null;
}

export default function LectorMuestraGratis({
  isOpen,
  onClose,
  onComprarClick,
  libro,
}: LectorMuestraGratisProps) {
  const [desbloqueado, setDesbloqueado] = useState(false);
  const [email, setEmail] = useState('');
  const [nombre, setNombre] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ajustes de lectura
  const [modoOscuro, setModoOscuro] = useState(false);
  const [tamanoTexto, setTamanoTexto] = useState<'text-base' | 'text-lg' | 'text-xl'>('text-lg');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const emailGuardado = localStorage.getItem('vellumhub_lector_email');
      if (emailGuardado) {
        setEmail(emailGuardado);
        setDesbloqueado(true);
      }
    }
  }, [libro?.id]);

  if (!isOpen || !libro) return null;

  // Texto de muestra: usa el capítulo guardado en BD o genera una introducción editorial estructurada
  const contenidoCapitulo =
    libro.capituloGratis && libro.capituloGratis.trim().length > 40
      ? libro.capituloGratis
      : `Capítulo 1: Fundamentos y Visión Estratégica de "${libro.titulo}"

Toda transformación profunda comienza cuestionando los paradigmas tradicionales con los que operamos día a día. En esta obra, ${libro.autor} aborda de manera práctica y directa los desafíos clave dentro de ${libro.categoria || 'esta especialidad'}, entregando herramientas aplicables desde la primera lectura.

${libro.sinopsis}

1. El punto de partida
Cuando analizamos los resultados de cualquier sistema o historia, descubrimos que el 80% del impacto proviene de decisiones estructurales tomadas en las etapas iniciales. Comprender estas variables ocultas marca la diferencia entre improvisar soluciones temporales y construir resultados sostenibles en el tiempo.

2. Metodología aplicada
A lo largo de los siguientes capítulos explorarás casos reales, matrices de diagnóstico y pasos accionables diseñados para que puedas implementar cada concepto sin fricciones...

[Fin de la muestra gratuita — Adquiere la obra completa para continuar leyendo todos los capítulos y desbloquear las herramientas de audio y chat con IA.]`;

  async function manejarDesbloqueo(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !libro) return;

    setEnviando(true);
    setError(null);

    try {
      const correoLimpio = email.trim().toLowerCase();

      const { error: dbError } = await supabase.from('leads_lectores').insert({
        libro_id: String(libro.id),
        libro_titulo: libro.titulo,
        autor_nombre: libro.autor,
        lector_email: correoLimpio,
        lector_nombre: nombre.trim() || null,
      });

      // Si ya existía el correo para este libro (código 23505), igual le damos acceso
      if (dbError && dbError.code !== '23505') {
        throw dbError;
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('vellumhub_lector_email', correoLimpio);
      }

      setDesbloqueado(true);
    } catch (err) {
      console.error('Error guardando lead:', err);
      setError('No se pudo validar tu correo. Intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  }
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className={`w-full max-w-3xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors ${
          modoOscuro
            ? 'bg-[#0B1120] border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Barra Superior del Lector */}
        <div className="bg-[#0B1120] text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="truncate">
              <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
                Muestra Gratuita • Primer Capítulo
              </p>
              <h3 className="text-sm font-bold truncate">{libro.titulo}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {desbloqueado && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setTamanoTexto((prev) =>
                      prev === 'text-base' ? 'text-lg' : prev === 'text-lg' ? 'text-xl' : 'text-base'
                    )
                  }
                  title="Cambiar tamaño de letra"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                >
                  <Type className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setModoOscuro(!modoOscuro)}
                  title="Alternar modo día/noche"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                >
                  {modoOscuro ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Contenido Principal */}
        {!desbloqueado ? (
          /* PANTALLA DE CAPTURA DE CORREO */
          <div className="p-8 md:p-10 text-center max-w-lg mx-auto my-auto">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7" />
            </div>

            <h4 className="text-2xl font-extrabold mb-2">
              Lee el Primer Capítulo Gratis
            </h4>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Ingresa tu correo electrónico para desbloquear al instante la muestra editorial de{' '}
              <strong className="text-slate-800">{libro.titulo}</strong> de {libro.autor}.
            </p>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                {error}
              </p>
            )}

            <form onSubmit={manejarDesbloqueo} className="space-y-3 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tu nombre (opcional)
                </label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. María Fernanda"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Correo electrónico *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={enviando}
                className="w-full mt-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition shadow-md"
              >
                <Unlock className="w-4 h-4" />
                <span>{enviando ? 'Desbloqueando...' : 'Desbloquear Lectura Gratuita'}</span>
              </button>
            </form>

            <p className="text-[11px] text-slate-400 mt-4 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Acceso inmediato sin tarjeta • Sin spam
            </p>
          </div>
        ) : (
          /* LECTOR DEL CAPÍTULO DESBLOQUEADO */
          <>
            <div className="p-6 md:p-10 overflow-y-auto flex-1 space-y-5 leading-relaxed font-serif">
              {contenidoCapitulo.split('\n\n').map((parrafo, index) => (
                <p
                  key={index}
                  className={`${tamanoTexto} ${
                    index === 0 ? 'font-bold text-xl font-sans text-amber-500' : ''
                  }`}
                >
                  {parrafo}
                </p>
              ))}
            </div>

            {/* Barra Inferior de Conversión a Compra */}
            <div className="bg-[#0B1120] text-white px-6 py-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
              <div className="text-center sm:text-left">
                <p className="text-xs text-amber-400 font-semibold flex items-center justify-center sm:justify-start gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  ¿Te gustó este adelanto?
                </p>
                <p className="text-xs text-slate-300">
                  Obtén la obra completa + Audiolibro IA + Chat con el libro
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onComprarClick();
                }}
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition shadow-lg"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Comprar Obra Completa (${Number(libro.precioUSD || 0).toFixed(2)} USD)</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
