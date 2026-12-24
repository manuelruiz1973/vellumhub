'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  User,
  Camera,
  Link as LinkIcon,
  Save,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Users,
} from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function EditorPerfilAutor() {
  const [userId, setUserId] = useState<string | null>(null);
  const [perfilId, setPerfilId] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  const [nombrePublico, setNombrePublico] = useState('');
  const [slug, setSlug] = useState('');
  const [especialidad, setEspecialidad] = useState('');
  const [biografia, setBiografia] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [web, setWeb] = useState('');
  const [totalSeguidores, setTotalSeguidores] = useState(0);

  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  useEffect(() => {
    cargarPerfil();
  }, []);

  function generarSlugLimpio(texto: string) {
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  async function cargarPerfil() {
    setCargando(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;

      if (!user) {
        setCargando(false);
        return;
      }

      setUserId(user.id);

      const { data } = await supabase
        .from('perfiles_autores')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data) {
        setPerfilId(data.id);
        setNombrePublico(data.nombre_publico || '');
        setSlug(data.slug || '');
        setEspecialidad(data.especialidad || '');
        setBiografia(data.biografia || '');
        setAvatarUrl(data.avatar_url || '');
        setLinkedin(data.redes_sociales?.linkedin || '');
        setWeb(data.redes_sociales?.web || '');
        setTotalSeguidores(data.total_seguidores || 0);
      } else {
        const nombreInicial = user.user_metadata?.full_name || user.email?.split('@')[0] || '';
        setNombrePublico(nombreInicial);
        setSlug(generarSlugLimpio(nombreInicial));
      }
    } catch (err) {
      console.error('Error al cargar perfil:', err);
    } finally {
      setCargando(false);
    }
  }

  async function manejarSubidaAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo || !userId) return;

    // Validación estricta < 2 MB para proteger la cuota gratuita de Supabase
    if (archivo.size > 2 * 1024 * 1024) {
      setMensaje({
        tipo: 'error',
        texto: 'La foto debe pesar menos de 2 MB para optimizar la carga.',
      });
      return;
    }

    setSubiendoFoto(true);
    setMensaje(null);

    try {
      const extension = archivo.name.split('.').pop();
      const rutaArchivo = `${userId}/avatar-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from('autores-avatars')
        .upload(rutaArchivo, archivo, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('autores-avatars')
        .getPublicUrl(rutaArchivo);

      setAvatarUrl(urlData.publicUrl);
      setMensaje({ tipo: 'ok', texto: 'Foto subida. Haz clic en "Guardar Perfil" para publicar.' });
    } catch (err) {
      console.error(err);
      setMensaje({
        tipo: 'error',
        texto: 'Error al subir la foto. Verifica que el bucket "autores-avatars" exista y sea público.',
      });
    } finally {
      setSubiendoFoto(false);
    }
  }

  async function guardarPerfil(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !nombrePublico.trim() || !slug.trim()) return;

    setGuardando(true);
    setMensaje(null);
    const slugFinal = generarSlugLimpio(slug);

    const payload = {
      user_id: userId,
      nombre_publico: nombrePublico.trim(),
      slug: slugFinal,
      especialidad: especialidad.trim() || null,
      biografia: biografia.trim() || null,
      avatar_url: avatarUrl || null,
      redes_sociales: {
        linkedin: linkedin.trim(),
        web: web.trim(),
      },
      actualizado_en: new Date().toISOString(),
    };

    try {
      if (perfilId) {
        const { error } = await supabase
          .from('perfiles_autores')
          .update(payload)
          .eq('id', perfilId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('perfiles_autores')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        if (data) setPerfilId(data.id);
      }

      setSlug(slugFinal);
      setMensaje({ tipo: 'ok', texto: '¡Tu perfil público editorial ha sido guardado con éxito!' });
    } catch (err: any) {
      console.error(err);
      if (err.code === '23505') {
        setMensaje({ tipo: 'error', texto: 'Esa URL de autor ya está en uso. Prueba con otro alias.' });
      } else {
        setMensaje({ tipo: 'error', texto: 'No se pudo guardar el perfil. Intenta nuevamente.' });
      }
    } finally {
      setGuardando(false);
    }
  }
  if (cargando) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
        Cargando configuración de perfil...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="bg-[#0B1120] px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Perfil Público de Autor</h2>
            <p className="text-xs text-slate-400">
              Personaliza tu vitrina editorial y comparte tu enlace con lectores
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg text-xs text-slate-300 border border-slate-700">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <strong className="text-white">{totalSeguidores}</strong> seguidores
          </div>

          {perfilId && slug && (
            <a
              href={`/autor/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-lg transition"
            >
              <span>Ver Página Pública</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      <form onSubmit={guardarPerfil} className="p-6 space-y-6">
        {mensaje && (
          <div
            className={`p-4 rounded-xl text-sm flex items-center gap-2.5 border ${
              mensaje.tipo === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {mensaje.tipo === 'ok' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{mensaje.texto}</span>
          </div>
        )}

        {/* Foto de Perfil */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-slate-100">
          <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-900 border-2 border-amber-500/50 flex items-center justify-center shrink-0">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-amber-400">
                {nombrePublico ? nombrePublico.charAt(0).toUpperCase() : 'A'}
              </span>
            )}
          </div>

          <div className="text-center sm:text-left">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition">
              <Camera className="w-4 h-4 text-amber-400" />
              <span>{subiendoFoto ? 'Subiendo imagen...' : 'Cambiar Foto de Autor'}</span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={manejarSubidaAvatar}
                disabled={subiendoFoto}
                className="hidden"
              />
            </label>
            <p className="text-xs text-slate-500 mt-2">
              JPG, PNG o WebP. Tamaño máximo recomendado: <strong>2 MB</strong>.
            </p>
          </div>
        </div>

        {/* Datos principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              Nombre Público o Seudónimo *
            </label>
            <input
              type="text"
              required
              value={nombrePublico}
              onChange={(e) => {
                setNombrePublico(e.target.value);
                if (!perfilId) setSlug(generarSlugLimpio(e.target.value));
              }}
              placeholder="Ej. M. A. Ruiz"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              Especialidad / Título Editorial
            </label>
            <input
              type="text"
              value={especialidad}
              onChange={(e) => setEspecialidad(e.target.value)}
              placeholder="Ej. Ingeniería Industrial y Mejora Continua"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* URL Personalizada */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
            Enlace Público de Autor *
          </label>
          <div className="flex items-center rounded-xl border border-slate-300 overflow-hidden bg-slate-50">
            <span className="px-3.5 py-2.5 text-xs text-slate-500 font-medium border-r border-slate-300 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5" />
              https://vellumhubooks.com
            </span>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(generarSlugLimpio(e.target.value))}
              placeholder="manuel-ruiz"
              className="flex-1 px-3.5 py-2.5 bg-white text-sm text-slate-900 focus:outline-none"
            />
          </div>
        </div>

        {/* Biografía */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
            Biografía del Autor
          </label>
          <textarea
            rows={4}
            value={biografia}
            onChange={(e) => setBiografia(e.target.value)}
            placeholder="Comparte tu trayectoria profesional, libros publicados y áreas de investigación..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Redes Sociales */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              Perfil de LinkedIn (opcional)
            </label>
            <input
              type="url"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="https://linkedin.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              Sitio Web Personal / Academia (opcional)
            </label>
            <input
              type="url"
              value={web}
              onChange={(e) => setWeb(e.target.value)}
              placeholder="https://tusitio.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={guardando}
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm px-6 py-3 rounded-xl transition shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>{guardando ? 'Guardando cambios...' : 'Guardar Perfil Público'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
