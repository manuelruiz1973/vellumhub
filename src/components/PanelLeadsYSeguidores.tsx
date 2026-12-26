'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Mail,
  Users,
  BookOpen,
  Download,
  Calendar,
  Search,
  Sparkles,
} from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface LeadLector {
  id: string;
  libro_titulo: string;
  lector_email: string;
  lector_nombre: string | null;
  creado_en: string;
}

interface SeguidorAutor {
  id: string;
  lector_email: string;
  lector_nombre: string | null;
  creado_en: string;
}

export default function PanelLeadsYSeguidores() {
  const [pestanaActiva, setPestanaActiva] = useState<'leads' | 'seguidores'>('leads');
  const [leads, setLeads] = useState<LeadLector[]>([]);
  const [seguidores, setSeguidores] = useState<SeguidorAutor[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarAudiencia();
  }, []);

  async function cargarAudiencia() {
    setCargando(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) {
        setCargando(false);
        return;
      }

      // 1. Obtener perfil del autor para filtrar sus seguidores y libros
      const { data: perfil } = await supabase
        .from('perfiles_autores')
        .select('id, nombre_publico')
        .eq('user_id', user.id)
        .maybeSingle();

      // 2. Cargar seguidores del autor
      if (perfil?.id) {
        const { data: segData } = await supabase
          .from('seguidores_autores')
          .select('id, lector_email, lector_nombre, creado_en')
          .eq('autor_id', perfil.id)
          .order('creado_en', { ascending: false });

        if (segData) setSeguidores(segData);
      }

      // 3. Cargar leads que desbloquearon capítulos gratuitos de sus libros
      const nombreBusqueda = perfil?.nombre_publico || user.user_metadata?.full_name || '';
      let consultaLeads = supabase
        .from('leads_lectores')
        .select('id, libro_titulo, lector_email, lector_nombre, creado_en')
        .order('creado_en', { ascending: false });

      if (nombreBusqueda) {
        consultaLeads = consultaLeads.ilike('autor_nombre', `%${nombreBusqueda}%`);
      }

      const { data: leadsData } = await consultaLeads;
      if (leadsData) setLeads(leadsData);
    } catch (err) {
      console.error('Error cargando leads y seguidores:', err);
    } finally {
      setCargando(false);
    }
  }

  function exportarCSV() {
    const filas =
      pestanaActiva === 'leads'
        ? [
            ['Nombre', 'Correo Electrónico', 'Libro Desbloqueado', 'Fecha'],
            ...leads.map((l) => [
              l.lector_nombre || 'Sin nombre',
              l.lector_email,
              `"${l.libro_titulo.replace(/"/g, '""')}"`,
              new Date(l.creado_en).toLocaleDateString('es-PE'),
            ]),
          ]
        : [
            ['Nombre', 'Correo Electrónico', 'Fecha de Suscripción'],
            ...seguidores.map((s) => [
              s.lector_nombre || 'Sin nombre',
              s.lector_email,
              new Date(s.creado_en).toLocaleDateString('es-PE'),
            ]),
          ];

    const contenidoCsv = '\uFEFF' + filas.map((f) => f.join(',')).join('\n');
    const blob = new Blob([contenidoCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download =
      pestanaActiva === 'leads'
        ? `vellumhub-leads-lectores-${Date.now()}.csv`
        : `vellumhub-seguidores-${Date.now()}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  }

  const leadsFiltrados = leads.filter(
    (l) =>
      l.lector_email.toLowerCase().includes(busqueda.toLowerCase()) ||
      (l.lector_nombre || '').toLowerCase().includes(busqueda.toLowerCase()) ||
      l.libro_titulo.toLowerCase().includes(busqueda.toLowerCase())
  );

  const seguidoresFiltrados = seguidores.filter(
    (s) =>
      s.lector_email.toLowerCase().includes(busqueda.toLowerCase()) ||
      (s.lector_nombre || '').toLowerCase().includes(busqueda.toLowerCase())
  );
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Cabecera Oscura Editorial */}
      <div className="bg-[#0B1120] px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Audiencia, Leads y Seguidores</h2>
            <p className="text-xs text-slate-400">
              Gestiona los correos de lectores interesados en tus obras y expórtalos a Excel
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={exportarCSV}
          disabled={
            (pestanaActiva === 'leads' && leads.length === 0) ||
            (pestanaActiva === 'seguidores' && seguidores.length === 0)
          }
          className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition"
        >
          <Download className="w-4 h-4" />
          <span>Exportar Lista CSV</span>
        </button>
      </div>

      {/* Barra de Pestañas y Buscador */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPestanaActiva('leads')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              pestanaActiva === 'leads'
                ? 'bg-[#0B1120] text-amber-400'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Muestras Gratis ({leads.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setPestanaActiva('seguidores')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              pestanaActiva === 'seguidores'
                ? 'bg-[#0B1120] text-amber-400'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Seguidores ({seguidores.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar correo, nombre o libro..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Tabla de Resultados */}
      <div className="p-6">
        {cargando ? (
          <p className="text-center text-sm text-slate-500 py-8">Cargando base de lectores...</p>
        ) : pestanaActiva === 'leads' ? (
          leadsFiltrados.length === 0 ? (
            <div className="text-center py-10">
              <Sparkles className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">
                Aún no hay lecturas de muestra registradas
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Cuando un visitante desbloquee el primer capítulo gratis de tus libros, su correo aparecerá aquí.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-3">Lector</th>
                    <th className="py-3 px-3">Correo Electrónico</th>
                    <th className="py-3 px-3">Obra Leída</th>
                    <th className="py-3 px-3">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {leadsFiltrados.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        {lead.lector_nombre || 'Lector Invitado'}
                      </td>
                      <td className="py-3 px-3 text-slate-700 font-medium">
                        <a
                          href={`mailto:${lead.lector_email}`}
                          className="hover:text-amber-600 hover:underline"
                        >
                          {lead.lector_email}
                        </a>
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-xs truncate">
                        {lead.libro_titulo}
                      </td>
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(lead.creado_en).toLocaleDateString('es-PE')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : seguidoresFiltrados.length === 0 ? (
          <div className="text-center py-10">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">Aún no tienes seguidores</p>
            <p className="text-xs text-slate-500 mt-1">
              Comparte tu enlace público de autor en tus redes para captar suscriptores.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3">Seguidor</th>
                  <th className="py-3 px-3">Correo Electrónico</th>
                  <th className="py-3 px-3">Suscrito el</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {seguidoresFiltrados.map((seg) => (
                  <tr key={seg.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-3 font-semibold text-slate-900">
                      {seg.lector_nombre || 'Suscriptor Editorial'}
                    </td>
                    <td className="py-3 px-3 text-slate-700 font-medium">
                      <a
                        href={`mailto:${seg.lector_email}`}
                        className="hover:text-amber-600 hover:underline"
                      >
                        {seg.lector_email}
                      </a>
                    </td>
                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                      {new Date(seg.creado_en).toLocaleDateString('es-PE')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
