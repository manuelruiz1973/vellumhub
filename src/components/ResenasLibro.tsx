'use client';

import React, { useState, useEffect } from 'react';
import { Star, CheckCircle2, MessageSquarePlus, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Resena {
  id: string;
  lector_nombre: string;
  calificacion: number;
  comentario: string;
  compra_verificada: boolean;
  created_at: string;
}

export default function ResenasLibro({ libroId }: { libroId: string }) {
  const [resenas, setResenas] = useState<Resena[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [estrellas, setEstrellas] = useState<number>(5);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    async function cargarResenas() {
      setCargando(true);
      const { data } = await supabase
        .from('resenas')
        .select('*')
        .eq('libro_id', libroId)
        .order('created_at', { ascending: false });

      if (data) setResenas(data);
      setCargando(false);
    }
    cargarResenas();
  }, [libroId]);

  const handlePublicarResena = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim() || !comentario.trim()) return;

    setEnviando(true);
    try {
      // 1. Verificar en la tabla ventas si este correo compró este libro con pago aprobado
      let esCompraVerificada = false;
      if (libroId.length > 10) {
        const { data: compra } = await supabase
          .from('ventas')
          .select('id')
          .eq('libro_id', libroId)
          .eq('comprador_email', email.trim().toLowerCase())
          .eq('estado', 'pagado')
          .limit(1);

        if (compra && compra.length > 0) {
          esCompraVerificada = true;
        }
      }

      // 2. Guardar la reseña en Supabase
      const { data: nueva, error } = await supabase
        .from('resenas')
        .insert([
          {
            libro_id: libroId,
            lector_nombre: nombre.trim(),
            lector_email: email.trim().toLowerCase(),
            calificacion: estrellas,
            comentario: comentario.trim(),
            compra_verificada: esCompraVerificada,
          },
        ])
        .select()
        .single();

      if (!error && nueva) {
        setResenas((prev) => [nueva, ...prev]);
        setNombre('');
        setEmail('');
        setComentario('');
        setEstrellas(5);
        setMostrarForm(false);
      }
    } finally {
      setEnviando(false);
    }
  };
  const promedio =
    resenas.length > 0
      ? (resenas.reduce((acc, r) => acc + r.calificacion, 0) / resenas.length).toFixed(1)
      : '5.0';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          <h4 className="text-xs font-extrabold text-[#0B192C] uppercase tracking-wider">
            Opiniones de Lectores ({resenas.length})
          </h4>
          {resenas.length > 0 && (
            <span className="text-xs font-bold text-amber-600">• {promedio} / 5</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMostrarForm(!mostrarForm)}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B192C] bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" />
          {mostrarForm ? 'Cancelar' : 'Escribir reseña'}
        </button>
      </div>

      {/* Formulario para nueva reseña */}
      {mostrarForm && (
        <form
          onSubmit={handlePublicarResena}
          className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5 text-xs"
        >
          <div>
            <label className="block font-bold text-slate-700 mb-1">Tu calificación:</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setEstrellas(num)}
                  className="p-0.5 transition transform hover:scale-110"
                >
                  <Star
                    className={`w-5 h-5 ${
                      num <= estrellas
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B192C]"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Correo (para verificar compra)"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B192C]"
            />
          </div>

          <textarea
            rows={2}
            required
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="¿Qué te pareció esta obra?"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B192C]"
          />

          <button
            type="submit"
            disabled={enviando}
            className="w-full bg-[#0B192C] hover:bg-slate-800 text-white font-bold py-2 rounded-lg transition flex items-center justify-center gap-1.5"
          >
            {enviando && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Publicar Reseña
          </button>
        </form>
      )}

      {/* Listado de reseñas */}
      {cargando ? (
        <p className="text-xs text-slate-400">Cargando opiniones...</p>
      ) : resenas.length === 0 ? (
        <p className="text-xs text-slate-500">
          Aún no hay reseñas para esta obra. ¡Sé el primero en opinar!
        </p>
      ) : (
        <div className="max-h-40 overflow-y-auto space-y-2.5 pr-1">
          {resenas.map((r) => (
            <div key={r.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-900">{r.lector_nombre}</span>
                  {r.compra_verificada && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Compra Verificada
                    </span>
                  )}
                </div>
                <div className="flex">
                  {Array.from({ length: r.calificacion }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
              <p className="text-slate-600 mt-1 leading-relaxed">{r.comentario}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
