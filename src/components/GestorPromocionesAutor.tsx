'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Tag,
  Package,
  Plus,
  Trash2,
  CheckCircle2,
  Percent,
  Sparkles,
} from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface LibroSimple {
  id: string;
  titulo: string;
  precio_usd: number;
}

interface Cupon {
  id: string;
  codigo: string;
  porcentaje_descuento: number;
  usos_actuales: number;
  max_usos: number;
}

interface Paquete {
  id: string;
  titulo_paquete: string;
  libros_titulos: string[];
  precio_regular_usd: number;
  precio_paquete_usd: number;
}

export default function GestorPromocionesAutor() {
  const [pestana, setPestana] = useState<'cupones' | 'paquetes'>('cupones');
  const [userId, setUserId] = useState<string | null>(null);
  const [autorNombre, setAutorNombre] = useState('');

  // Estados de Cupones
  const [cupones, setCupones] = useState<Cupon[]>([]);
  const [nuevoCodigo, setNuevoCodigo] = useState('');
  const [descuento, setDescuento] = useState('20');
  const [maxUsos, setMaxUsos] = useState('50');

  // Estados de Paquetes / Series
  const [misLibros, setMisLibros] = useState<LibroSimple[]>([]);
  const [paquetes, setPaquetes] = useState<Paquete[]>([]);
  const [tituloPaquete, setTituloPaquete] = useState('');
  const [descripcionPaquete, setDescripcionPaquete] = useState('');
  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const [precioPaquete, setPrecioPaquete] = useState('');

  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    inicializar();
  }, []);

  async function inicializar() {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;
    if (!user) return;

    setUserId(user.id);

    const { data: perfil } = await supabase
      .from('perfiles_autores')
      .select('nombre_publico')
      .eq('user_id', user.id)
      .maybeSingle();

    const nombre = perfil?.nombre_publico || user.user_metadata?.full_name || 'Autor VellumHub';
    setAutorNombre(nombre);

    cargarDatos(user.id, nombre);
  }

  async function cargarDatos(uid: string, nombre: string) {
    const [resCupones, resPaquetes, resLibros] = await Promise.all([
      supabase.from('cupones_autores').select('*').eq('user_id', uid).order('creado_en', { ascending: false }),
      supabase.from('paquetes_libros').select('*').eq('user_id', uid).order('creado_en', { ascending: false }),
      supabase.from('libros').select('id, titulo, precio_usd').ilike('autor', `%${nombre}%`),
    ]);

    if (resCupones.data) setCupones(resCupones.data);
    if (resPaquetes.data) setPaquetes(resPaquetes.data);
    if (resLibros.data) setMisLibros(resLibros.data);
  }

  async function crearCupon(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !nuevoCodigo.trim()) return;

    setGuardando(true);
    setMensaje(null);

    const codigoLimpio = nuevoCodigo.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

    const { error } = await supabase.from('cupones_autores').insert({
      user_id: userId,
      autor_nombre: autorNombre,
      codigo: codigoLimpio,
      porcentaje_descuento: Math.min(90, Math.max(5, parseInt(descuento) || 20)),
      max_usos: parseInt(maxUsos) || 50,
    });

    if (!error) {
      setNuevoCodigo('');
      setMensaje(`Cupón ${codigoLimpio} activado con éxito.`);
      cargarDatos(userId, autorNombre);
    }
    setGuardando(false);
  }

  async function eliminarCupon(id: string) {
    if (!userId) return;
    await supabase.from('cupones_autores').delete().eq('id', id);
    cargarDatos(userId, autorNombre);
  }

  function alternarLibroSeleccionado(id: string) {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const precioRegularTotal = misLibros
    .filter((l) => seleccionados.includes(l.id))
    .reduce((acc, l) => acc + Number(l.precio_usd || 0), 0);

  async function crearPaquete(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !tituloPaquete.trim() || seleccionados.length < 2) return;

    setGuardando(true);
    setMensaje(null);

    const librosElegidos = misLibros.filter((l) => seleccionados.includes(l.id));
    const titulos = librosElegidos.map((l) => l.titulo);

    const { error } = await supabase.from('paquetes_libros').insert({
      user_id: userId,
      autor_nombre: autorNombre,
      titulo_paquete: tituloPaquete.trim(),
      descripcion: descripcionPaquete.trim() || null,
      libros_ids: seleccionados,
      libros_titulos: titulos,
      precio_regular_usd: precioRegularTotal,
      precio_paquete_usd: parseFloat(precioPaquete) || precioRegularTotal * 0.75,
    });

    if (!error) {
      setTituloPaquete('');
      setDescripcionPaquete('');
      setSeleccionados([]);
      setPrecioPaquete('');
      setMensaje('Paquete editorial creado y publicado en la tienda.');
      cargarDatos(userId, autorNombre);
    }
    setGuardando(false);
  }

  async function eliminarPaquete(id: string) {
    if (!userId) return;
    await supabase.from('paquetes_libros').delete().eq('id', id);
    cargarDatos(userId, autorNombre);
  }
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="bg-[#0B1120] px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Promociones, Cupones y Series</h2>
            <p className="text-xs text-slate-400">
              Crea códigos de descuento para tus redes sociales o agrupa tus libros en paquetes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPestana('cupones')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              pestana === 'cupones'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Cupones ({cupones.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setPestana('paquetes')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              pestana === 'paquetes'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Paquetes / Series ({paquetes.length})</span>
          </button>
        </div>
      </div>

      <div className="p-6">
        {mensaje && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{mensaje}</span>
          </div>
        )}

        {pestana === 'cupones' ? (
          <div className="space-y-6">
            <form onSubmit={crearCupon} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Código del Cupón *
                </label>
                <input
                  type="text"
                  required
                  value={nuevoCodigo}
                  onChange={(e) => setNuevoCodigo(e.target.value.toUpperCase())}
                  placeholder="Ej. LANZAMIENTO20"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold uppercase bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Descuento (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="5"
                    max="90"
                    required
                    value={descuento}
                    onChange={(e) => setDescuento(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                  />
                  <Percent className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Límite de Usos
                </label>
                <input
                  type="number"
                  min="1"
                  max="5000"
                  value={maxUsos}
                  onChange={(e) => setMaxUsos(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={guardando}
                  className="w-full bg-[#0B1120] hover:bg-slate-800 text-amber-400 font-bold text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Crear Cupón</span>
                </button>
              </div>
            </form>

            {cupones.length === 0 ? (
              <p className="text-center text-xs text-slate-500 py-6">
                Aún no tienes cupones activos. Crea uno arriba (ej. <strong>LECTOR25</strong>) para compartirlo en tus redes.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {cupones.map((c) => (
                  <div
                    key={c.id}
                    className="border border-slate-200 rounded-xl p-4 flex items-center justify-between bg-white hover:border-amber-400 transition"
                  >
                    <div>
                      <span className="inline-block bg-amber-100 text-amber-900 font-extrabold text-xs px-2.5 py-1 rounded-md tracking-wider">
                        {c.codigo}
                      </span>
                      <p className="text-sm font-bold text-slate-900 mt-1.5">
                        {c.porcentaje_descuento}% de descuento
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Usos: {c.usos_actuales} / {c.max_usos}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => eliminarCupon(c.id)}
                      className="p-2 text-slate-400 hover:text-red-600 transition"
                      title="Eliminar cupón"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <form onSubmit={crearPaquete} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Nombre del Paquete o Serie *
                  </label>
                  <input
                    type="text"
                    required
                    value={tituloPaquete}
                    onChange={(e) => setTituloPaquete(e.target.value)}
                    placeholder="Ej. Trilogía Completa de Ingeniería Industrial"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Precio Especial del Paquete (USD) *
                  </label>
                  <input
                    type="number"
                    step="0.50"
                    min="5"
                    required
                    value={precioPaquete}
                    onChange={(e) => setPrecioPaquete(e.target.value)}
                    placeholder={
                      precioRegularTotal > 0
                        ? `Sugerido: ${(precioRegularTotal * 0.75).toFixed(2)}`
                        : 'Ej. 29.90'
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5">
                  Selecciona al menos 2 libros para incluir en el paquete:
                </label>
                {misLibros.length < 2 ? (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    Necesitas tener al menos 2 obras publicadas con tu nombre para armar un paquete.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {misLibros.map((libro) => {
                      const marcado = seleccionados.includes(libro.id);
                      return (
                        <label
                          key={libro.id}
                          className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                            marcado
                              ? 'bg-amber-50 border-amber-400 text-slate-900 font-semibold'
                              : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate pr-2">
                            <input
                              type="checkbox"
                              checked={marcado}
                              onChange={() => alternarLibroSeleccionado(libro.id)}
                              className="accent-amber-500"
                            />
                            <span className="truncate">{libro.titulo}</span>
                          </div>
                                                  <span className="text-slate-500 shrink-0">
                            ${Number(libro.precio_usd || 0).toFixed(2)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {seleccionados.length >= 2 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <p className="text-xs text-slate-600">
                    Valor individual sumado:{' '}
                    <strong>${precioRegularTotal.toFixed(2)} USD</strong>
                  </p>
                  <button
                    type="submit"
                    disabled={guardando}
                    className="bg-[#0B1120] hover:bg-slate-800 text-amber-400 font-bold text-xs px-5 py-2.5 rounded-lg flex items-center gap-1.5 transition"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Publicar Paquete en Tienda</span>
                  </button>
                </div>
              )}
            </form>

            {paquetes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paquetes.map((p) => (
                  <div
                    key={p.id}
                    className="border border-slate-200 rounded-xl p-4 bg-white flex items-start justify-between gap-3"
                  >
                    <div>
                      <span className="inline-block bg-amber-100 text-amber-900 font-bold text-[11px] px-2.5 py-0.5 rounded-md">
                        Paquete Editorial ({p.libros_titulos.length} obras)
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm mt-1.5">
                        {p.titulo_paquete}
                      </h4>
                      <ul className="text-xs text-slate-500 mt-1.5 space-y-0.5 list-disc list-inside">
                        {p.libros_titulos.map((t, idx) => (
                          <li key={idx} className="truncate max-w-xs">
                            {t}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-xs text-slate-400 line-through">
                          ${Number(p.precio_regular_usd).toFixed(2)}
                        </span>
                        <span className="text-base font-extrabold text-emerald-700">
                          ${Number(p.precio_paquete_usd).toFixed(2)} USD
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => eliminarPaquete(p.id)}
                      className="p-2 text-slate-400 hover:text-red-600 transition"
                      title="Eliminar paquete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

