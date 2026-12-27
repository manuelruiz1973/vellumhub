'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Users, Link2, DollarSign, Copy, Check, ArrowLeft, Sparkles, TrendingUp } from 'lucide-react';

interface PerfilAfiliado {
  id: string;
  nombre: string;
  email: string;
  codigo_referido: string;
  red_social?: string;
  clics_totales: number;
  ventas_generadas: number;
  comision_acumulada: number;
}

export default function AfiliadosPage() {
  const [modo, setModo] = useState<'registro' | 'consulta'>('registro');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [redSocial, setRedSocial] = useState('');
  const [cargando, setCargando] = useState(false);
  const [perfil, setPerfil] = useState<PerfilAfiliado | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const generarCodigo = (texto: string) => {
    const base = texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 6);
    const sufijo = Math.floor(100 + Math.random() * 900);
    return `${base || 'BOOK'}${sufijo}`;
  };

  const registrarEmbajador = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim()) return;

    setCargando(true);
    setErrorMsg('');
    try {
      const correoLimpio = email.trim().toLowerCase();
      // Verificar si ya existe
      const { data: existente } = await supabase
        .from('afiliados_embajadores')
        .select('*')
        .eq('email', correoLimpio)
        .single();

      if (existente) {
        setPerfil(existente);
        return;
      }

      const nuevoCodigo = generarCodigo(nombre);
      const { data: creado, error } = await supabase
        .from('afiliados_embajadores')
        .insert({
          nombre: nombre.trim(),
          email: correoLimpio,
          codigo_referido: nuevoCodigo,
          red_social: redSocial.trim() || null,
        })
        .select()
        .single();

      if (error) {
        setErrorMsg('No se pudo crear tu cuenta de embajador. Inténtalo de nuevo.');
      } else if (creado) {
        setPerfil(creado);
      }
    } finally {
      setCargando(false);
    }
  };

  const consultarPanel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setCargando(true);
    setErrorMsg('');
    try {
      const { data } = await supabase
        .from('afiliados_embajadores')
        .select('*')
        .eq('email', email.trim().toLowerCase())
        .single();

      if (data) {
        setPerfil(data);
      } else {
        setErrorMsg('No encontramos ningún embajador registrado con ese correo.');
      }
    } finally {
      setCargando(false);
    }
  };

  const enlaceReferido = perfil
    ? ['https://vellumhubooks.com', '/?ref=', perfil.codigo_referido].join('')
    : '';

  const copiarEnlace = () => {
    if (!enlaceReferido) return;
    navigator.clipboard.writeText(enlaceReferido);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-slate-200 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-600">
              <Sparkles className="w-4 h-4" /> Programa de Embajadores y BookTokers
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-1">
              Gana Comisiones Recomendando Libros
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Obtén tu enlace único y gana el <strong>15% de comisión automática</strong> por cada libro vendido a través de tus reseñas o redes sociales.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B192C] bg-white border border-slate-200 hover:bg-slate-100 px-4 py-2.5 rounded-xl transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> Volver a la tienda
          </Link>
        </div>

        {/* Beneficios */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1.5">
            <Link2 className="w-5 h-5 text-amber-600" />
            <h3 className="font-extrabold text-sm text-[#0B192C]">1. Enlace Único de 30 Días</h3>
            <p className="text-xs text-slate-500">
              Si un lector entra con tu enlace y compra cualquier libro del catálogo, la comisión se asigna a tu cuenta.
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1.5">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-sm text-[#0B192C]">2. 15% por Cada Venta</h3>
            <p className="text-xs text-slate-500">
              Sin límite de ganancias. Ideal para creadores de BookTok, BookTube, newsletters, docentes y comunidades.
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1.5">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-sm text-[#0B192C]">3. Panel en Tiempo Real</h3>
            <p className="text-xs text-slate-500">
              Monitorea tus clics, libros vendidos y saldo listo para retiro desde este mismo portal.
            </p>
          </div>
        </div>

        {/* Panel de Embajador o Formulario */}
        {perfil ? (
          <div className="bg-[#0B192C] text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase">Embajador Activo</span>
                <h2 className="text-xl font-extrabold mt-0.5">{perfil.nombre}</h2>
                <p className="text-xs text-slate-400">{perfil.email}</p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-mono text-xs font-bold">
                CÓDIGO: {perfil.codigo_referido}
              </span>
            </div>

            {/* Caja para copiar enlace */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">
                Tu enlace oficial de afiliado (compártelo en TikTok, YouTube, LinkedIn o WhatsApp):
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  readOnly
                  value={enlaceReferido}
                  className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-xs font-mono text-amber-300 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={copiarEnlace}
                  className="bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold px-5 py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition"
                >
                  {copiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiado ? '¡Enlace Copiado!' : 'Copiar Enlace'}
                </button>
              </div>
            </div>

            {/* Métricas del embajador */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <p className="text-xs text-slate-400">Visitas Referidas</p>
                <p className="text-2xl font-extrabold mt-1">{perfil.clics_totales}</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <p className="text-xs text-slate-400">Libros Vendidos</p>
                <p className="text-2xl font-extrabold text-amber-400 mt-1">{perfil.ventas_generadas}</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <p className="text-xs text-slate-400">Comisiones Ganadas</p>
                <p className="text-2xl font-extrabold text-emerald-400 mt-1">
                  ${Number(perfil.comision_acumulada).toFixed(2)} USD
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm max-w-xl mx-auto space-y-5">
            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setModo('registro');
                  setErrorMsg('');
                }}
                className={`flex-1 py-2.5 rounded-lg transition ${
                  modo === 'registro' ? 'bg-[#0B192C] text-white' : 'text-slate-600'
                }`}
              >
                Registrarme como Embajador
              </button>
              <button
                type="button"
                onClick={() => {
                  setModo('consulta');
                  setErrorMsg('');
                }}
                className={`flex-1 py-2.5 rounded-lg transition ${
                  modo === 'consulta' ? 'bg-[#0B192C] text-white' : 'text-slate-600'
                }`}
              >
                Ya tengo código (Ver ganancias)
              </button>
            </div>

                    {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {modo === 'registro' ? (
              <form onSubmit={registrarEmbajador} className="space-y-3">
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre o nombre de tu canal / comunidad..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tu correo electrónico..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={redSocial}
                  onChange={(e) => setRedSocial(e.target.value)}
                  placeholder="Tu TikTok, YouTube, Instagram o LinkedIn (opcional)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs"
                />
                <button
                  type="submit"
                  disabled={cargando}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold py-3.5 rounded-xl text-xs shadow-md transition"
                >
                  {cargando ? 'Generando enlace...' : 'Generar mi Enlace de Embajador Gratis'}
                </button>
              </form>
            ) : (
              <form onSubmit={consultarPanel} className="space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ingresa el correo con el que te registraste..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold"
                />
                <button
                  type="submit"
                  disabled={cargando}
                  className="w-full bg-[#0B192C] hover:bg-slate-800 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-md transition"
                >
                  {cargando ? 'Buscando cuenta...' : 'Entrar a mi Panel de Comisiones'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

