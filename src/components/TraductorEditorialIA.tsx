'use client';

import React, { useState } from 'react';
import { Languages, Loader2, CheckCircle2 } from 'lucide-react';

interface TraductorProps {
  titulo: string;
  sinopsis: string;
  capitulo: string;
  idiomaActual: string;
  onAplicarTraduccion: (datos: {
    titulo: string;
    sinopsis: string;
    capitulo: string;
    nuevoIdioma: string;
  }) => void;
}

export default function TraductorEditorialIA({
  titulo,
  sinopsis,
  capitulo,
  idiomaActual,
  onAplicarTraduccion,
}: TraductorProps) {
    const [idiomaDestino, setIdiomaDestino] = useState<string>(
    idiomaActual === 'Español' ? 'Inglés' : 'Español'
  );
  const [traduciendo, setTraduciendo] = useState(false);
  const [traducidoOk, setTraducidoOk] = useState(false);
  const [respaldoOriginal, setRespaldoOriginal] = useState<{
    titulo: string;
    sinopsis: string;
    capitulo: string;
    idioma: string;
  } | null>(null);

  const handleTraducir = async () => {
    if (!titulo.trim() && !sinopsis.trim()) {
      alert('Escribe primero el título o la sinopsis para traducir tu obra.');
      return;
    }

    setTraduciendo(true);
    setTraducidoOk(false);
    try {
      const res = await fetch('/api/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'traducir_obra',
          libro: {
            titulo,
            sinopsis,
            capitulo,
            idiomaDestino,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || (!data.tituloTraducido && !data.sinopsisTraducida)) {
        alert('No se pudo completar la traducción en este momento. Inténtalo de nuevo.');
        return;
      }

      if (!respaldoOriginal) {
        setRespaldoOriginal({ titulo, sinopsis, capitulo, idioma: idiomaActual });
      }

      onAplicarTraduccion({
        titulo: data.tituloTraducido || titulo,
        sinopsis: data.sinopsisTraducida || sinopsis,
        capitulo: data.capituloTraducido ?? capitulo,
        nuevoIdioma: idiomaDestino,
      });
      setTraducidoOk(true);
      setTimeout(() => setTraducidoOk(false), 3000);
    } catch {
      alert('Error de conexión al traducir la obra.');
    } finally {
      setTraduciendo(false);
    }
  };

  return (
    <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start sm:items-center gap-2.5">
        <div className="bg-[#0B192C] text-amber-400 p-2 rounded-xl shrink-0">
          <Languages className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-extrabold text-[#0B192C] uppercase tracking-wider">
            Traductor Editorial IA (Edición Global)
          </h4>
          <p className="text-xs text-slate-600">
            Adapta título, sinopsis y capítulo completo a otro idioma en 1 clic
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <select
          value={idiomaDestino}
          onChange={(e) => setIdiomaDestino(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B192C]"
        >
          <option value="Español">A Español</option>
          <option value="Inglés">A English</option>
          <option value="Portugués">A Português</option>
        </select>

        <button
          type="button"
          onClick={handleTraducir}
          disabled={traduciendo}
          className="bg-[#0B192C] hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0"
        >
          {traduciendo ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Traduciendo...
            </>
          ) : traducidoOk ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> ¡Listo!
            </>
                   ) : (
            'Traducir Obra'
          )}
        </button>

        {respaldoOriginal && (
          <button
            type="button"
            onClick={() => {
              onAplicarTraduccion({
                titulo: respaldoOriginal.titulo,
                sinopsis: respaldoOriginal.sinopsis,
                capitulo: respaldoOriginal.capitulo,
                nuevoIdioma: respaldoOriginal.idioma,
              });
              setRespaldoOriginal(null);
            }}
            className="text-xs font-semibold text-slate-600 underline hover:text-slate-900"
          >
            Restaurar original
          </button>
        )}
      </div>
    </div>
  );
}

