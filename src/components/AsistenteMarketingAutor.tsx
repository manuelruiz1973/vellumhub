'use client';

import React, { useState } from 'react';
import { Sparkles, Copy, Check, Video, Share2, Wand2, Loader2 } from 'lucide-react';
import { Idioma } from '@/data/libros';

interface AsistenteMarketingProps {
  titulo: string;
  autor: string;
  categoria: string;
  subcategoria: string;
  idiomaObra: string;
  sinopsisActual: string;
  idiomaUI: Idioma;
  onAplicarSinopsis: (nuevaSinopsis: string) => void;
}

export default function AsistenteMarketingAutor({
  titulo,
  autor,
  categoria,
  subcategoria,
  idiomaObra,
  sinopsisActual,
  idiomaUI,
  onAplicarSinopsis,
}: AsistenteMarketingProps) {
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState<{
    sinopsisComercial: string;
    guionBookTok: string;
    postRedes: string;
  } | null>(null);
  const [copiado, setCopiado] = useState<'tiktok' | 'redes' | null>(null);

  const generarKitMarketing = async () => {
    if (!titulo.trim()) {
      alert('Escribe primero el título de tu libro para que la IA cree tu campaña.');
      return;
    }

    setCargando(true);
    try {
      const res = await fetch('/api/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'marketing_autor',
          idioma: idiomaUI,
          libro: {
            titulo,
            autor,
            categoria,
            subcategoria,
            idiomaObra,
            sinopsis: sinopsisActual,
          },
        }),
      });
      const data = await res.json();
      if (data.sinopsisComercial) {
        setResultado(data);
      }
    } finally {
      setCargando(false);
    }
  };

  const copiarTexto = (texto: string, tipo: 'tiktok' | 'redes') => {
    navigator.clipboard.writeText(texto);
    setCopiado(tipo);
    setTimeout(() => setCopiado(null), 2000);
  };

  return (
    <div className="bg-gradient-to-br from-[#0B192C] to-[#162E52] text-white p-5 rounded-2xl border border-slate-700 shadow-md space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
            <Sparkles className="w-3.5 h-3.5" /> Estudio Editorial & BookTok IA
          </div>
          <h3 className="text-sm font-bold mt-0.5">
            Genera tu sinopsis vendedora y guiones para redes sociales
          </h3>
        </div>

        <button
          type="button"
          onClick={generarKitMarketing}
          disabled={cargando}
          className="shrink-0 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#0B192C] font-extrabold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2"
        >
          {cargando ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Creando campaña...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" /> Generar con IA
            </>
          )}
        </button>
      </div>

      {resultado && (
        <div className="space-y-3 pt-2 border-t border-white/10 text-xs">
          {/* Sinopsis Comercial */}
          <div className="bg-white/10 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-300">1. Sinopsis Comercial Optimizada</span>
              <button
                type="button"
                onClick={() => onAplicarSinopsis(resultado.sinopsisComercial)}
                className="bg-emerald-500 hover:bg-emerald-400 text-[#0B192C] font-bold px-2.5 py-1 rounded-lg text-[11px] transition"
              >
                Usar en mi libro ✓
              </button>
            </div>
            <p className="text-slate-200 leading-relaxed">{resultado.sinopsisComercial}</p>
          </div>

          {/* Guion BookTok */}
          <div className="bg-white/10 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
                <Video className="w-3.5 h-3.5" /> 2. Guion Viral para BookTok / Reels (30s)
              </span>
              <button
                type="button"
                onClick={() => copiarTexto(resultado.guionBookTok, 'tiktok')}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white font-semibold"
              >
                {copiado === 'tiktok' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copiar
                  </>
                )}
              </button>
            </div>
            <p className="text-slate-200 whitespace-pre-line leading-relaxed">
              {resultado.guionBookTok}
            </p>
          </div>

          {/* Post Instagram / LinkedIn */}
          <div className="bg-white/10 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
                <Share2 className="w-3.5 h-3.5" /> 3. Post para Instagram / LinkedIn + Hashtags
              </span>
              <button
                type="button"
                onClick={() => copiarTexto(resultado.postRedes, 'redes')}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white font-semibold"
              >
                {copiado === 'redes' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copiar
                  </>
                )}
              </button>
            </div>
            <p className="text-slate-200 leading-relaxed">{resultado.postRedes}</p>
          </div>
        </div>
      )}
    </div>
  );
}
