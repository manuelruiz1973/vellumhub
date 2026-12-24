'use client';

import React, { useEffect, useState } from 'react';

import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import {
  BookOpen,
  CheckCircle2,
  Users,
  Globe,
  ExternalLink,
  Share2,
  Star,
  ArrowLeft,
  Bell,
  X,
  Check,
} from 'lucide-react';

interface PerfilAutor {
  id: string;
  user_id: string;
  slug: string;
  nombre_publico: string;
  especialidad: string | null;
  biografia: string | null;
  avatar_url: string | null;
  redes_sociales: {
    linkedin?: string;
    tiktok?: string;
    instagram?: string;
    web?: string;
  };
  verificado: boolean;
  total_seguidores: number;
}

interface Libro {
  id: string;
  titulo: string;
  sinopsis: string;
  precio_usd: number;
  idioma_libro: string;
  categoria_principal: string;
  portada_url: string | null;
  calificacion?: number;
  resenas_count?: number;
}

export default function PerfilPublicoAutorPage() {
    const [slug, setSlug] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const partes = window.location.pathname.split('/').filter(Boolean);
      const slugUrl = partes[partes.length - 1];
      if (slugUrl) setSlug(decodeURIComponent(slugUrl));
    }
  }, []);
    const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [autor, setAutor] = useState<PerfilAutor | null>(null);
  const [libros, setLibros] = useState<Libro[]>([]);
  const [cargando, setCargando] = useState(true);

  const [usuarioActual, setUsuarioActual] = useState<any>(null);
  const [siguiendo, setSiguiendo] = useState(false);
  const [totalSeguidores, setTotalSeguidores] = useState(0);
  const [mostrarModalSeguir, setMostrarModalSeguir] = useState(false);
  const [emailSeguidor, setEmailSeguidor] = useState('');
  const [nombreSeguidor, setNombreSeguidor] = useState('');
  const [procesandoSeguir, setProcesandoSeguir] = useState(false);
  const [mensajeEstado, setMensajeEstado] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!slug) return;
    cargarDatosAutor();
  }, [slug]);

  async function cargarDatosAutor() {
    setCargando(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user ?? null;
      setUsuarioActual(user);

      const { data: perfilData, error: perfilError } = await supabase
        .from('perfiles_autores')
        .select('*')
        .eq('slug', slug)
        .single();

      if (perfilError || !perfilData) {
        setAutor(null);
        setCargando(false);
        return;
      }

      setAutor(perfilData);
      setTotalSeguidores(perfilData.total_seguidores || 0);

      if (user?.email) {
        const { data: yaSigue } = await supabase
          .from('seguidores_autores')
          .select('id')
          .eq('autor_id', perfilData.id)
          .eq('lector_email', user.email)
          .maybeSingle();

        if (yaSigue) setSiguiendo(true);
      }

      const { data: librosData } = await supabase
        .from('libros')
        .select('*')
        .eq('user_id', perfilData.user_id)
        .order('created_at', { ascending: false });

      if (librosData) {
        setLibros(librosData);
      }
    } catch (error) {
      console.error('Error cargando perfil del autor:', error);
    } finally {
      setCargando(false);
    }
  }

  async function manejarClickSeguir() {
    if (!autor) return;

    if (siguiendo) {
      setMensajeEstado({ tipo: 'ok', texto: 'Ya estás siguiendo a este autor.' });
      setTimeout(() => setMensajeEstado(null), 3000);
      return;
    }

    if (usuarioActual?.email) {
      await registrarSeguimiento(
        usuarioActual.email,
        usuarioActual.user_metadata?.full_name || '',
        usuarioActual.id
      );
    } else {
      setMostrarModalSeguir(true);
    }
  }

  async function registrarSeguimiento(email: string, nombre: string, lectorId: string | null = null) {
    if (!autor || !email.trim()) return;
    setProcesandoSeguir(true);
    setMensajeEstado(null);

    try {
      const { error } = await supabase.from('seguidores_autores').insert({
        autor_id: autor.id,
        lector_id: lectorId,
        lector_email: email.trim().toLowerCase(),
        lector_nombre: nombre.trim() || null,
      });

      if (error) {
        if (error.code === '23505') {
          setSiguiendo(true);
          setMostrarModalSeguir(false);
          setMensajeEstado({ tipo: 'ok', texto: '¡Ya estabas suscrito a las novedades de este autor!' });
        } else {
          throw error;
        }
      } else {
        setSiguiendo(true);
        setTotalSeguidores((prev) => prev + 1);
        setMostrarModalSeguir(false);
        setEmailSeguidor('');
        setNombreSeguidor('');
        setMensajeEstado({
          tipo: 'ok',
          texto: `¡Ahora sigues a ${autor.nombre_publico}! Te avisaremos cuando publique una nueva obra.`,
        });
      }
    } catch (err) {
      console.error(err);
      setMensajeEstado({ tipo: 'error', texto: 'No se pudo completar la suscripción. Intenta nuevamente.' });
    } finally {
      setProcesandoSeguir(false);
      setTimeout(() => setMensajeEstado(null), 5000);
    }
  }

  function compartirPerfil() {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    }
  }
  if (cargando) {
    return (
      <div className="min-h-screen bg-[#0B1120] flex items-center justify-center text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-amber-400">Cargando perfil editorial...</p>
        </div>
      </div>
    );
  }

  if (!autor) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-white flex flex-col items-center justify-center p-6 text-center">
        <BookOpen className="w-16 h-16 text-amber-500/50 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Autor no encontrado</h1>
        <p className="text-slate-400 max-w-md mb-6">
          El perfil editorial que buscas no existe o aún no ha sido publicado en VellumHub.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-5 py-2.5 rounded-lg transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al catálogo global
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-[#0B1120] border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">
              Vellum<span className="text-amber-400">Hub</span>
            </span>
          </Link>

          <Link
            href="/"
            className="text-sm text-slate-300 hover:text-amber-400 flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Explorar Catálogo
          </Link>
        </div>
      </header>

      <section className="bg-gradient-to-b from-[#0B1120] to-[#111827] text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          {mensajeEstado && (
            <div
              className={`mb-6 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between border ${
                mensajeEstado.tipo === 'ok'
                  ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                  : 'bg-red-950/70 border-red-500/40 text-red-200'
              }`}
            >
              <span>{mensajeEstado.texto}</span>
              <button onClick={() => setMensajeEstado(null)}>
                <X className="w-4 h-4 opacity-70 hover:opacity-100" />
              </button>
            </div>
          )}

          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="relative shrink-0">
              <div className="w-32 h-32 md:w-36 md:h-36 rounded-2xl overflow-hidden border-2 border-amber-500/60 bg-slate-800 shadow-xl shadow-amber-500/10 flex items-center justify-center">
                {autor.avatar_url ? (
                  <img
                    src={autor.avatar_url}
                    alt={autor.nombre_publico}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl font-bold text-amber-400">
                    {autor.nombre_publico.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              {autor.verificado && (
                <div
                  title="Autor Verificado en VellumHub"
                  className="absolute -bottom-2 -right-2 bg-amber-500 text-slate-950 p-1.5 rounded-full shadow-lg"
                >
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              )}
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold mb-3">
                {autor.especialidad || 'Autor Oficial VellumHub'}
              </div>

              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-3">
                {autor.nombre_publico}
              </h1>

              <p className="text-slate-300 text-sm md:text-base max-w-2xl leading-relaxed mb-6">
                {autor.biografia ||
                  'Escritor e investigador publicado en VellumHub. Explora sus obras técnicas, manuales y publicaciones digitales.'}
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-sm text-slate-300 mb-6">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-400" />
                  <strong className="text-white">{totalSeguidores}</strong>
                  <span>{totalSeguidores === 1 ? 'Seguidor' : 'Seguidores'}</span>
                </div>

                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <strong className="text-white">{libros.length}</strong>
                  <span>{libros.length === 1 ? 'Obra publicada' : 'Obras publicadas'}</span>
                </div>

                {autor.redes_sociales?.linkedin && (
                  <a
                    href={autor.redes_sociales.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-slate-300 hover:text-amber-400 transition"
                  >
                                        <ExternalLink className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                )}

                {autor.redes_sociales?.web && (
                  <a
                    href={autor.redes_sociales.web}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-slate-300 hover:text-amber-400 transition"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Sitio Web</span>
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                <button
                  onClick={manejarClickSeguir}
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition shadow-lg ${
                    siguiendo
                      ? 'bg-slate-800 text-amber-400 border border-amber-500/40 cursor-default'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                  }`}
                >
                  {siguiendo ? (
                    <>
                      <Check className="w-4 h-4" />
                      Siguiendo al Autor
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4" />
                      Seguir Autor
                    </>
                  )}
                </button>

                <button
                  onClick={compartirPerfil}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 text-sm font-medium transition"
                >
                  {copiado ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      ¡Enlace copiado!
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      Compartir Perfil
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">
            Obras publicadas por {autor.nombre_publico}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Acceso inmediato en formato digital con herramientas de lectura asistida por IA
          </p>
        </div>

        {libros.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-800">Aún no hay libros publicados</h3>
            <p className="text-sm text-slate-500 mt-1">
              Sigue a {autor.nombre_publico} para recibir una notificación en cuanto lance su primera obra.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {libros.map((libro) => (
              <div
                key={libro.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
              >
                <div className="relative h-56 bg-[#0B1120] flex items-center justify-center overflow-hidden">
                  {libro.portada_url ? (
                    <img
                      src={libro.portada_url}
                      alt={libro.titulo}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                                    <div className="p-6 text-center">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        {libro.categoria_principal || 'VellumHub Press'}
                      </span>
                      <p className="text-white font-bold text-lg mt-2 line-clamp-2">
                        {libro.titulo}
                      </p>
                    </div>
                  )}
                  <span className="absolute top-3 left-3 bg-slate-900/90 text-white text-[11px] font-semibold px-2.5 py-1 rounded-md">
                    {libro.categoria_principal || 'Editorial'}
                  </span>
                  <span className="absolute top-3 right-3 bg-amber-500 text-slate-950 text-[11px] font-bold px-2.5 py-1 rounded-md">
                    {libro.idioma_libro || 'Español'}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-slate-900 text-lg leading-snug mb-1 line-clamp-2">
                    {libro.titulo}
                  </h3>
                  <p className="text-xs text-slate-500 mb-3">{autor.nombre_publico}</p>

                  <div className="flex items-center gap-1 text-xs text-amber-500 font-semibold mb-3">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{libro.calificacion || '5.0'}</span>
                    <span className="text-slate-400 font-normal">
                      ({libro.resenas_count || 1} reseñas)
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 line-clamp-3 mb-5 flex-1">
                    {libro.sinopsis}
                  </p>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-xl font-extrabold text-slate-900">
                        ${Number(libro.precio_usd).toFixed(2)}
                      </span>
                      <span className="text-xs text-slate-400 ml-1">USD</span>
                    </div>

                    <Link
                      href={`/?libro=${libro.id}`}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition"
                    >
                      Ver Libro
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {mostrarModalSeguir && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-800 text-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <Bell className="w-5 h-5" />
                <span>Seguir a {autor.nombre_publico}</span>
              </div>
              <button
                onClick={() => setMostrarModalSeguir(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-300 mb-5">
              Ingresa tu correo electrónico para recibir avisos exclusivos cada vez que este autor
              publique un nuevo libro o capítulo gratuito.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                registrarSeguimiento(emailSeguidor, nombreSeguidor, null);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Tu nombre (opcional)
                </label>
                <input
                  type="text"
                  value={nombreSeguidor}
                  onChange={(e) => setNombreSeguidor(e.target.value)}
                  placeholder="Ej. Carlos Mendoza"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Correo electrónico *
                </label>
                <input
                  type="email"
                  required
                  value={emailSeguidor}
                  onChange={(e) => setEmailSeguidor(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={procesandoSeguir}
                className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold py-3 rounded-xl text-sm transition"
              >
                {procesandoSeguir ? 'Suscribiendo...' : 'Confirmar Suscripción Gratuita'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

