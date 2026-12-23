'use client';

import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Volume2, Gauge } from 'lucide-react';
import { Idioma } from '@/data/libros';

interface NarradorLibroProps {
  titulo: string;
  autor: string;
  texto: string;
  idioma?: Idioma;
}

export default function NarradorLibro({
  titulo,
  autor,
  texto,
  idioma = 'es',
}: NarradorLibroProps) {
  const [estado, setEstado] = useState<'detenido' | 'reproduciendo' | 'pausado'>('detenido');
  const [velocidad, setVelocidad] = useState<number>(1);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [titulo]);

  const iniciarNarracion = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Tu navegador no soporta narración de voz.');
      return;
    }

    if (estado === 'pausado') {
      window.speechSynthesis.resume();
      setEstado('reproduciendo');
      return;
    }

    window.speechSynthesis.cancel();
    const contenidoCompleto = `${titulo}, escrito por ${autor}. ${texto}`;
    const utterance = new SpeechSynthesisUtterance(contenidoCompleto);

    utterance.lang =
      idioma === 'en' ? 'en-US' : idioma === 'pt' ? 'pt-BR' : 'es-ES';
    utterance.rate = velocidad;

    utterance.onend = () => setEstado('detenido');
    utterance.onerror = () => setEstado('detenido');

    setEstado('reproduciendo');
    window.speechSynthesis.speak(utterance);
  };

  const pausarNarracion = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setEstado('pausado');
    }
  };

  const detenerNarracion = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setEstado('detenido');
    }
  };

  const cambiarVelocidad = (nuevaVel: number) => {
    setVelocidad(nuevaVel);
    if (estado !== 'detenido') {
      detenerNarracion();
    }
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-700 shadow-inner">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`p-2 rounded-xl ${
              estado === 'reproduciendo'
                ? 'bg-amber-500 text-[#0B192C] animate-pulse'
                : 'bg-slate-800 text-amber-400'
            }`}
          >
            <Volume2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Audiolibro IA • Narrador Neural
            </p>
            <p className="text-xs text-slate-300 line-clamp-1">{titulo}</p>
          </div>
        </div>

        {/* Selector de velocidad */}
        <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700">
          <Gauge className="w-3.5 h-3.5 text-slate-400" />
          {[0.8, 1, 1.25, 1.5].map((vel) => (
            <button
              key={vel}
              type="button"
              onClick={() => cambiarVelocidad(vel)}
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded transition ${
                velocidad === vel
                  ? 'bg-amber-500 text-[#0B192C]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {vel}x
            </button>
          ))}
        </div>
      </div>

      {/* Botones de Control */}
      <div className="flex items-center gap-2">
        {estado !== 'reproduciendo' ? (
          <button
            type="button"
            onClick={iniciarNarracion}
            className="flex-1 bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition"
          >
            <Play className="w-4 h-4 fill-current" />
            {estado === 'pausado' ? 'Reanudar Lectura' : 'Escuchar Obra / Resumen'}
          </button>
        ) : (
          <button
            type="button"
            onClick={pausarNarracion}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition"
          >
            <Pause className="w-4 h-4 fill-current" />
            Pausar
          </button>
        )}

        {estado !== 'detenido' && (
          <button
            type="button"
            onClick={detenerNarracion}
            className="bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 font-bold py-2.5 px-3.5 rounded-xl text-xs flex items-center gap-1.5 transition"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Detener
          </button>
        )}
      </div>
    </div>
  );
}
