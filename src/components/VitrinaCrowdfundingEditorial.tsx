'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Rocket, Users, Calendar, Award, Sparkles, CheckCircle2, X, PlusCircle } from 'lucide-react';

interface Campana {
  id: string;
  titulo_proyecto: string;
  autor: string;
  categoria: string;
  sinopsis: string;
  portada_url?: string;
  meta_recaudacion: number;
  recaudado_actual: number;
  patrocinadores_count: number;
  fecha_entrega_estimada: string;
  recompensa_basica: string;
  precio_basico: number;
  recompensa_vip: string;
  precio_vip: number;
}

export default function VitrinaCrowdfundingEditorial() {
  const [campanas, setCampanas] = useState<Campana[]>([]);
  const [campanaSeleccionada, setCampanaSeleccionada] = useState<Campana | null>(null);
  const [nivelElegido, setNivelElegido] = useState<'basico' | 'vip'>('basico');
  const [nombreMecenas, setNombreMecenas] = useState('');
  const [emailMecenas, setEmailMecenas] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [exitoAporte, setExitoAporte] = useState(false);

  // Modal para que un autor cree una nueva campaña
  const [mostrarCrear, setMostrarCrear] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevoAutor, setNuevoAutor] = useState('');
  const [nuevaSinopsis, setNuevaSinopsis] = useState('');
  const [nuevaMeta, setNuevaMeta] = useState('500');
  const [nuevaEntrega, setNuevaEntrega] = useState('Marzo 2027');

  const cargarCampanas = async () => {
    const { data } = await supabase
      .from('campanas_crowdfunding')
      .select('*')
      .eq('estado', 'activa')
      .order('created_at', { ascending: false });

    if (data && data.length > 0) {
      setCampanas(data);
    } else {
      // Campaña de demostración inicial si la tabla aún está vacía
      setCampanas([
        {
          id: 'demo-1',
          titulo_proyecto: 'Ingeniería de Costos Ocultos y Eficiencia Energética en Plantas Industriales',
          autor: 'Manuel Antonio Ruiz Córdova',
          categoria: 'Ingeniería y Operaciones',
          sinopsis:
            'Guía práctica con casos reales de auditoría de vapor, aire comprimido, mermas químicas y optimización OPEX en manufactura.',
          meta_recaudacion: 800,
          recaudado_actual: 520,
          patrocinadores_count: 19,
          fecha_entrega_estimada: 'Febrero 2027',
          recompensa_basica: 'Ebook Anticipado + Nombre en la página de Mecenas Fundadores',
          precio_basico: 18,
          recompensa_vip: 'Ebook + Plantillas Excel de Cálculo OPEX + Sesión en Vivo',
          precio_vip: 49,
        },
      ]);
    }
  };

  useEffect(() => {
    cargarCampanas();
  }, []);

  const confirmarAporte = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campanaSeleccionada || !nombreMecenas.trim() || !emailMecenas.trim()) return;

    setProcesando(true);
    const monto =
      nivelElegido === 'basico' ? campanaSeleccionada.precio_basico : campanaSeleccionada.precio_vip;
    const recompensa =
      nivelElegido === 'basico'
        ? campanaSeleccionada.recompensa_basica
        : campanaSeleccionada.recompensa_vip;

    try {
      if (!campanaSeleccionada.id.startsWith('demo-')) {
        await supabase.from('aportes_crowdfunding').insert({
          campana_id: campanaSeleccionada.id,
          nombre_patrocinador: nombreMecenas.trim(),
          email_patrocinador: emailMecenas.trim(),
          nivel_recompensa: recompensa,
          monto,
        });

        await supabase
          .from('campanas_crowdfunding')
          .update({
            recaudado_actual: Number(campanaSeleccionada.recaudado_actual) + Number(monto),
            patrocinadores_count: Number(campanaSeleccionada.patrocinadores_count) + 1,
          })
          .eq('id', campanaSeleccionada.id);
      }

      setCampanas((prev) =>
        prev.map((c) =>
          c.id === campanaSeleccionada.id
            ? {
                ...c,
                recaudado_actual: Number(c.recaudado_actual) + Number(monto),
                patrocinadores_count: Number(c.patrocinadores_count) + 1,
              }
            : c
        )
      );
      setExitoAporte(true);
    } finally {
      setProcesando(false);
    }
  };

  const crearNuevaCampana = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoTitulo.trim() || !nuevoAutor.trim() || !nuevaSinopsis.trim()) return;

    setProcesando(true);
    try {
      await supabase.from('campanas_crowdfunding').insert({
        titulo_proyecto: nuevoTitulo.trim(),
        autor: nuevoAutor.trim(),
        categoria: 'Preventa Editorial',
        sinopsis: nuevaSinopsis.trim(),
        meta_recaudacion: Number(nuevaMeta) || 500,
        fecha_entrega_estimada: nuevaEntrega.trim() || 'Próximamente',
      });
      setMostrarCrear(false);
      setNuevoTitulo('');
      setNuevaSinopsis('');
      await cargarCampanas();
    } finally {
      setProcesando(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="bg-gradient-to-br from-[#0B192C] via-slate-900 to-[#112540] rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-amber-500/25 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-400">
              <Rocket className="w-4 h-4" /> VellumHub Launchpad • Preventas y Crowdfunding
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Financia los Próximos Bestsellers antes de su Lanzamiento
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Apoya obras en desarrollo, obtén acceso anticipado y aparece en los agradecimientos oficiales del libro.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMostrarCrear(true)}
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold px-5 py-3 rounded-xl text-xs shadow-lg transition shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            Lanzar Preventa de mi Libro
          </button>
        </div>

        {/* Tarjetas de campañas activas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {campanas.map((campana) => {
            const porcentaje = Math.min(
              100,
              Math.round((Number(campana.recaudado_actual) / Math.max(1, Number(campana.meta_recaudacion))) * 100)
            );

            return (
              <div
                key={campana.id}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-5 hover:border-amber-400/40 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                      {campana.categoria}
                    </span>
                    <span className="text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Entrega: {campana.fecha_entrega_estimada}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-white leading-snug">
                    {campana.titulo_proyecto}
                  </h3>
                  <p className="text-xs font-semibold text-amber-400">Por {campana.autor}</p>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {campana.sinopsis}
                  </p>
                </div>

                {/* Barra de progreso */}
                <div className="space-y-2.5 pt-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-emerald-400">
                      ${campana.recaudado_actual} USD recaudados{' '}
                      <span className="text-slate-400 font-normal">de ${campana.meta_recaudacion} USD</span>
                    </span>
                    <span className="text-amber-400">{porcentaje}%</span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full transition-all duration-500"
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-300 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-amber-400" />
                      <strong>{campana.patrocinadores_count}</strong> mecenas apoyando
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setCampanaSeleccionada(campana);
                        setNivelElegido('basico');
                        setExitoAporte(false);
                      }}
                      className="bg-white text-[#0B192C] hover:bg-amber-400 font-extrabold px-4 py-2 rounded-xl text-xs transition"
                    >
                      Apoyar Preventa →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

            {/* Modal de Patrocinio / Preventa */}
      {campanaSeleccionada && (
        <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative space-y-5">
            <button
              type="button"
              onClick={() => setCampanaSeleccionada(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-6 h-6" />
            </button>

            {exitoAporte ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h3 className="text-xl font-extrabold text-[#0B192C]">
                  ¡Gracias por convertirte en Mecenas Fundador!
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tu respaldo para <strong>&quot;{campanaSeleccionada.titulo_proyecto}&quot;</strong> ha quedado registrado. Recibirás tu copia anticipada y tu mención en los agradecimientos en cuanto se publique.
                </p>
                <button
                  type="button"
                  onClick={() => setCampanaSeleccionada(null)}
                  className="bg-[#0B192C] text-white font-bold px-6 py-3 rounded-xl text-xs"
                >
                  Volver a VellumHub
                </button>
              </div>
            ) : (
              <form onSubmit={confirmarAporte} className="space-y-4">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600">
                    Preventa Oficial • Recompensas Exclusivas
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0B192C] mt-0.5">
                    {campanaSeleccionada.titulo_proyecto}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNivelElegido('basico')}
                    className={`p-3.5 rounded-2xl border text-left transition space-y-1 ${
                      nivelElegido === 'basico'
                        ? 'border-[#0B192C] bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-center font-extrabold text-xs">
                      <span>Lector Fundador</span>
                      <span>${campanaSeleccionada.precio_basico}</span>
                    </div>
                    <p className="text-[11px] opacity-80">{campanaSeleccionada.recompensa_basica}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNivelElegido('vip')}
                    className={`p-3.5 rounded-2xl border text-left transition space-y-1 ${
                      nivelElegido === 'vip'
                        ? 'border-amber-500 bg-amber-500 text-[#0B192C]'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-center font-extrabold text-xs">
                      <span className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> Mecenas VIP
                      </span>
                      <span>${campanaSeleccionada.precio_vip}</span>
                    </div>
                    <p className="text-[11px] opacity-85">{campanaSeleccionada.recompensa_vip}</p>
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={nombreMecenas}
                  onChange={(e) => setNombreMecenas(e.target.value)}
                  placeholder="Tu nombre completo (para los agradecimientos del libro)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold"
                />

                <input
                  type="email"
                  required
                  value={emailMecenas}
                  onChange={(e) => setEmailMecenas(e.target.value)}
                  placeholder="Tu correo electrónico para enviarte el acceso anticipado"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold"
                />

                <button
                  type="submit"
                  disabled={procesando}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold py-3.5 rounded-xl text-xs shadow-md transition"
                >
                  {procesando
                    ? 'Registrando respaldo...'
                    : `Confirmar Preventa ($${
                        nivelElegido === 'basico'
                          ? campanaSeleccionada.precio_basico
                          : campanaSeleccionada.precio_vip
                      } USD)`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal para que un Autor lance su Preventa */}
      {mostrarCrear && (
        <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setMostrarCrear(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-2 text-amber-600 text-xs font-extrabold uppercase">
              <Sparkles className="w-4 h-4" /> Nueva Campaña Editorial
            </div>
            <h3 className="text-xl font-extrabold text-[#0B192C]">
              Lanzar Campaña de Preventa / Crowdfunding
            </h3>
            <p className="text-xs text-slate-500">
              Valida tu próximo libro con lectores reales antes de terminar de escribirlo.
            </p>

            <form onSubmit={crearNuevaCampana} className="space-y-3">
              <input
                type="text"
                required
                value={nuevoTitulo}
                onChange={(e) => setNuevoTitulo(e.target.value)}
                placeholder="Título del próximo libro..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
              />
              <input
                type="text"
                required
                value={nuevoAutor}
                onChange={(e) => setNuevoAutor(e.target.value)}
                placeholder="Nombre del autor..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
              />
              <textarea
                required
                rows={3}
                value={nuevaSinopsis}
                onChange={(e) => setNuevaSinopsis(e.target.value)}
                placeholder="¿De qué tratará la obra y qué aprenderán los mecenas?"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  value={nuevaMeta}
                  onChange={(e) => setNuevaMeta(e.target.value)}
                  placeholder="Meta en USD (ej. 500)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
                />
                <input
                  type="text"
                  required
                  value={nuevaEntrega}
                  onChange={(e) => setNuevaEntrega(e.target.value)}
                  placeholder="Entrega estimada (ej. Marzo 2027)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
                />
              </div>

              <button
                type="submit"
                disabled={procesando}
                className="w-full bg-[#0B192C] hover:bg-slate-800 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-md transition"
              >
                {procesando ? 'Publicando campaña...' : 'Publicar Campaña en VellumHub Launchpad'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
