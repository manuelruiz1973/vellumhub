'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { MessageSquare, Send, ThumbsUp, Award, X, Loader2, Users } from 'lucide-react';

interface ComentarioForo {
  id: string;
  nombre_usuario: string;
  es_autor: boolean;
  capitulo_etiqueta: string;
  mensaje: string;
  likes_count: number;
  created_at: string;
}

interface ClubLecturaProps {
  tituloLibro: string;
  autorLibro: string;
  onCerrar: () => void;
}

export default function ClubLecturaForoModal({
  tituloLibro,
  autorLibro,
  onCerrar,
}: ClubLecturaProps) {
  const [comentarios, setComentarios] = useState<ComentarioForo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const [nombreUsuario, setNombreUsuario] = useState('');
  const [capitulo, setCapitulo] = useState('General');
  const [mensaje, setMensaje] = useState('');
  const [filtroCapitulo, setFiltroCapitulo] = useState('Todos');

  const cargarDebates = async () => {
    setCargando(true);
    const { data } = await supabase
      .from('foros_club_lectura')
      .select('*')
      .eq('titulo_libro', tituloLibro)
      .order('created_at', { ascending: false });

    if (data) setComentarios(data);
    setCargando(false);
  };

  useEffect(() => {
    cargarDebates();
  }, [tituloLibro]);

  const publicarComentario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreUsuario.trim() || !mensaje.trim()) return;

    setEnviando(true);
    const esElAutor =
      nombreUsuario.trim().toLowerCase() === autorLibro.trim().toLowerCase();

    try {
      const { error } = await supabase.from('foros_club_lectura').insert({
        titulo_libro: tituloLibro,
        nombre_usuario: nombreUsuario.trim(),
        es_autor: esElAutor,
        capitulo_etiqueta: capitulo,
        mensaje: mensaje.trim(),
      });

      if (!error) {
        setMensaje('');
        await cargarDebates();
      }
    } finally {
      setEnviando(false);
    }
  };

  const darLike = async (item: ComentarioForo) => {
    const nuevoTotal = (item.likes_count || 0) + 1;
    setComentarios((prev) =>
      prev.map((c) => (c.id === item.id ? { ...c, likes_count: nuevoTotal } : c))
    );
    await supabase
      .from('foros_club_lectura')
      .update({ likes_count: nuevoTotal })
      .eq('id', item.id);
  };

  const comentariosFiltrados =
    filtroCapitulo === 'Todos'
      ? comentarios
      : comentarios.filter((c) => c.capitulo_etiqueta === filtroCapitulo);

  return (
    <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 select-auto">
      <div className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh]">
        <button
          type="button"
          onClick={onCerrar}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Encabezado */}
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <div className="p-2.5 rounded-2xl bg-[#0B192C] text-amber-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600">
              Club de Lectura y Debate por Obra
            </span>
            <h3 className="text-lg font-extrabold text-[#0B192C] line-clamp-1">
              {tituloLibro}
            </h3>
          </div>
        </div>

        {/* Filtros por capítulo */}
        <div className="flex flex-wrap gap-1.5 py-3 border-b border-slate-100 text-xs">
          {['Todos', 'General', 'Capítulo 1–3', 'Capítulo 4–6', 'Conclusiones'].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setFiltroCapitulo(tag)}
              className={`px-3 py-1 rounded-full font-bold transition ${
                filtroCapitulo === tag
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Lista de mensajes */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3 min-h-[180px]">
          {cargando ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-[#0B192C]" />
              Cargando conversaciones del club...
            </div>
          ) : comentariosFiltrados.length === 0 ? (
            <div className="text-center py-10 space-y-1.5">
              <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-600">
                Aún no hay comentarios en esta sección.
              </p>
              <p className="text-[11px] text-slate-400">
                ¡Sé el primero en abrir el debate con el autor y otros lectores!
              </p>
            </div>
          ) : (
            comentariosFiltrados.map((c) => (
              <div
                key={c.id}
                className={`p-4 rounded-2xl border space-y-2 ${
                  c.es_autor
                    ? 'bg-amber-50/70 border-amber-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[#0B192C]">{c.nombre_usuario}</span>
                    {c.es_autor && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-[#0B192C] text-[10px] font-extrabold">
                        <Award className="w-3 h-3" /> Autor Oficial
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-500">
                      {c.capitulo_etiqueta}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(c.created_at).toLocaleDateString('es-PE')}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{c.mensaje}</p>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => darLike(c)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#0B192C] transition"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> {c.likes_count || 0}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Formulario para comentar */}
        <form onSubmit={publicarComentario} className="pt-3 border-t border-slate-200 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={nombreUsuario}
              onChange={(e) => setNombreUsuario(e.target.value)}
              placeholder="Tu nombre (si eres el autor, usa tu nombre oficial)"
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
            />
            <select
              value={capitulo}
              onChange={(e) => setCapitulo(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              <option value="General">Tema: General</option>
              <option value="Capítulo 1–3">Capítulo 1–3</option>
              <option value="Capítulo 4–6">Capítulo 4–6</option>
              <option value="Conclusiones">Conclusiones</option>
            </select>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              required
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Comparte tu reflexión, pregunta o aporte sobre este libro..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              disabled={enviando}
              className="bg-[#0B192C] hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              {enviando ? '...' : 'Publicar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
