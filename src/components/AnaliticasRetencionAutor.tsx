'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { BarChart3, Clock, BookCheck, Quote, Loader2 } from 'lucide-react';

interface AnaliticaRow {
  id: string;
  titulo_libro: string;
  progreso_maximo: number;
  segundos_leidos: number;
  cita_subrayada: string | null;
}

export default function AnaliticasRetencionAutor({ autorNombre }: { autorNombre?: string }) {
  const [datos, setDatos] = useState<AnaliticaRow[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function cargarAnaliticas() {
      setCargando(true);
      let query = supabase
        .from('analiticas_lectura')
        .select('*')
        .order('fecha_evento', { ascending: false })
        .limit(200);

      if (autorNombre) {
        query = query.ilike('autor_libro', `%${autorNombre}%`);
      }

      const { data } = await query;
      if (data) setDatos(data);
      setCargando(false);
    }
    cargarAnaliticas();
  }, [autorNombre]);

  if (cargando) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#0B192C]" />
        Cargando analíticas de retención de lectura...
      </div>
    );
  }

  const totalSesiones = datos.length;
  const promedioAvance =
    totalSesiones > 0
      ? Math.round(datos.reduce((acc, d) => acc + (d.progreso_maximo || 0), 0) / totalSesiones)
      : 0;
  const promedioMinutos =
    totalSesiones > 0
      ? (datos.reduce((acc, d) => acc + (d.segundos_leidos || 0), 0) / totalSesiones / 60).toFixed(1)
      : '0.0';

  const tramos = [
    { etiqueta: 'Superaron el 25% (Gancho inicial)', cuenta: datos.filter((d) => d.progreso_maximo >= 25).length },
    { etiqueta: 'Superaron el 50% (Mitad de obra)', cuenta: datos.filter((d) => d.progreso_maximo >= 50).length },
    { etiqueta: 'Superaron el 75% (Recta final)', cuenta: datos.filter((d) => d.progreso_maximo >= 75).length },
    { etiqueta: 'Completaron el 100%', cuenta: datos.filter((d) => d.progreso_maximo >= 95).length },
  ];

  const citasDestacadas = datos
    .filter((d) => d.cita_subrayada && d.cita_subrayada.trim().length > 10)
    .slice(0, 4);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#0B192C]">
              Analíticas de Retención y Comportamiento de Lectura
            </h3>
            <p className="text-xs text-slate-500">
              Telemetría real del VellumHub Cloud Reader ({totalSesiones} sesiones registradas)
            </p>
          </div>
        </div>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <BookCheck className="w-4 h-4 text-emerald-600" /> Retención Promedio
          </div>
          <p className="text-2xl font-extrabold text-[#0B192C] mt-1">{promedioAvance}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Profundidad media de lectura</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <Clock className="w-4 h-4 text-amber-600" /> Tiempo por Sesión
          </div>
          <p className="text-2xl font-extrabold text-[#0B192C] mt-1">{promedioMinutos} min</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Inmersión activa en el lector</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <Quote className="w-4 h-4 text-indigo-600" /> Párrafos Subrayados
          </div>
          <p className="text-2xl font-extrabold text-[#0B192C] mt-1">{citasDestacadas.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Fragmentos de alto impacto</p>
        </div>
      </div>

      {/* Embudo de retención */}
      <div className="space-y-3">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Mapa de Calor de Avance por Capítulos
        </h4>
        {tramos.map((t, idx) => {
          const pct = totalSesiones > 0 ? Math.round((t.cuenta / totalSesiones) * 100) : 0;
          return (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>{t.etiqueta}</span>
                <span>
                  {pct}% ({t.cuenta} lectores)
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#0B192C] to-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Fragmentos más subrayados */}
      {citasDestacadas.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Últimos Fragmentos Subrayados por tus Lectores
          </h4>
          {citasDestacadas.map((c) => (
            <div key={c.id} className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs">
              <p className="italic text-slate-800">&quot;{c.cita_subrayada}&quot;</p>
              <span className="text-[11px] font-bold text-amber-700 mt-1 block">— {c.titulo_libro}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
