'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Mail, Lock, User, ArrowLeft, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AccesoAutorPage() {
  const router = useRouter();
  const [esRegistro, setEsRegistro] = useState(false);
  const [nombreEditorial, setNombreEditorial] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'error' | 'ok'; texto: string } | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setMensaje(null);

    try {
      if (esRegistro) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { nombre_autor: nombreEditorial },
          },
        });
        if (error) throw error;
        setMensaje({
          tipo: 'ok',
          texto: 'Cuenta creada con éxito. Redirigiendo a tu Estudio de Autor...',
        });
        setTimeout(() => router.push('/panel-autor'), 1200);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push('/panel-autor');
      }
    } catch (err: unknown) {
      const texto = err instanceof Error ? err.message : 'Error de autenticación';
      setMensaje({ tipo: 'error', texto });
    } finally {
      setCargando(false);
    }
  };
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C]"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al catálogo
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <div className="bg-amber-500 text-[#0B192C] p-2 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold text-[#0B192C]">
            Vellum<span className="text-amber-500">Hub</span>
          </span>
        </div>

        <h1 className="text-xl font-extrabold text-center text-slate-900">
          {esRegistro ? 'Crear Cuenta de Escritor' : 'Portal del Escritor'}
        </h1>
        <p className="text-xs text-slate-500 text-center mt-1">
          {esRegistro
            ? 'Publica tus libros y gestiona tus regalías del 80%'
            : 'Ingresa para administrar tus obras y ver tus ventas'}
        </p>

        {mensaje && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs font-medium ${
              mensaje.tipo === 'error'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}
          >
            {mensaje.texto}
          </div>
        )}

        <form onSubmit={handleAuth} className="mt-6 space-y-4">
          {esRegistro && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nombre de Autor o Seudónimo
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={nombreEditorial}
                  onChange={(e) => setNombreEditorial(e.target.value)}
                  placeholder="Ej. Manuel A. Ruiz"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Correo Electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="autor@ejemplo.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Contraseña (mínimo 6 caracteres)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-[#0B192C] hover:bg-slate-800 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 text-sm"
          >
            {cargando && <Loader2 className="w-4 h-4 animate-spin" />}
            {esRegistro ? 'Registrarme como Autor' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={() => {
              setEsRegistro(!esRegistro);
              setMensaje(null);
            }}
            className="text-xs font-semibold text-amber-600 hover:text-amber-700"
          >
            {esRegistro
              ? '¿Ya tienes cuenta? Inicia sesión aquí'
              : '¿Eres nuevo escritor? Crea tu cuenta gratis'}
          </button>
        </div>
      </div>
    </div>
  );
}
