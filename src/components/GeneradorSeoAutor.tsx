'use client';

import React, { useState } from 'react';
import { Search, Sparkles, Copy, Check, Plus, X, Loader2, Users } from 'lucide-react';
import { Idioma } from '@/data/libros';

interface GeneradorSeoProps {
  titulo: string;
  autor: string;
  categoria: string;
  subcategoria: string;
  idiomaObra: string;
  sinopsis: string;
  idiomaUI: Idioma;
}

export default function GeneradorSeoAutor({
  titulo,
  autor,
  categoria,
  subcategoria,
  idiomaObra,
  sinopsis,
  idiomaUI,
}: GeneradorSeoProps) {
  const [cargando, setCargando] = useState(false);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [nuevaTag, setNuevaTag] = useState('');
  const [metaDescripcion, setMetaDescripcion] = useState('');
  const [publicoObjetivo, setPublicoObjetivo] = useState('');
  const [copiado, setCopiado] = useState(false);

  const generarSeo = async () => {
    if (!titulo.trim()) {
      alert('Escribe primero el título del libro para generar sus palabras clave SEO.');
      return;
    }

    setCargando(true);
    try {
      const res = await fetch('/api/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'seo_autor',
          idioma: idiomaUI,
          libro: { titulo, autor, categoria, subcategoria, idiomaObra, sinopsis },
        }),
      });
      const data = await res.json();
      if (data.keywords) setKeywords(data.keywords);
      if (data.metaDescripcion) setMetaDescripcion(data.metaDescripcion);
      if (data.publicoObjetivo) setPublicoObjetivo(data.publicoObjetivo);
    } finally {
      setCargando(false);
    }
  };

  const agregarKeyword = () => {
    const limpia = nuevaTag.trim().toLowerCase();
    if (!limpia || keywords.includes(limpia) || keywords.length >= 10) return;
    setKeywords((prev) => [...prev, limpia]);
    setNuevaTag('');
  };

  const eliminarKeyword = (tag: string) => {
    setKeywords((prev) => prev.filter((k) => k !== tag));
  };

  const copiarTodoSeo = () => {
    const texto = `Palabras clave SEO: ${keywords.join(', ')}\nMeta-descripción: ${metaDescripcion}\nPúblico objetivo: ${publicoObjetivo}`;
    navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#0B192C] text-amber-400 p-2 rounded-xl shrink-0">
            <Search className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-[#0B192C] uppercase tracking-wider">
              Posicionamiento SEO & Palabras Clave IA
            </h4>
            <p className="text-[11px] text-slate-500">
              Optimiza cómo te encuentran los lectores en Google y en VellumHub
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={generarSeo}
          disabled={cargando}
          className="shrink-0 bg-[#0B192C] hover:bg-slate-800 disabled:opacity-60 text-amber-400 font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5"
        >
          {cargando ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Analizando SEO...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" /> Sugerir Palabras Clave
            </>
          )}
        </button>
      </div>

      {keywords.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-slate-200 text-xs">
          {/* Etiquetas / Keywords interactivas */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Etiquetas de búsqueda (máx. 10):
            </label>
            <div className="flex flex-wrap gap-1.5">
              {keywords.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 bg-white border border-slate-300 text-slate-800 font-semibold px-2.5 py-1 rounded-full text-[11px]"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => eliminarKeyword(tag)}
                    className="text-slate-400 hover:text-red-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Añadir palabra clave manual */}
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={nuevaTag}
                onChange={(e) => setNuevaTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    agregarKeyword();
                  }
                }}
                placeholder="Añadir otra palabra clave..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B192C]"
              />
              <button
                type="button"
                onClick={agregarKeyword}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Añadir
              </button>
            </div>
          </div>

          {/* Público Objetivo */}
          {publicoObjetivo && (
            <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-600 shrink-0" />
              <p className="text-[11px] text-slate-700">
                <strong>Público ideal:</strong> {publicoObjetivo}
              </p>
            </div>
          )}

          {/* Meta-Descripción para Google */}
          {metaDescripcion && (
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-slate-400">
                  Vista previa en buscadores (Meta-Descripción)
                </span>
                <button
                  type="button"
                  onClick={copiarTodoSeo}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B192C] hover:underline"
                >
                  {copiado ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copiar ficha SEO
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{metaDescripcion}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
