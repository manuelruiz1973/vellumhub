'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, Volume2, Gauge, Mic } from 'lucide-react';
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
  const [voces, setVoces] = useState<SpeechSynthesisVoice[]>([]);
  const [vozSeleccionada, setVozSeleccionada] = useState<string>('');
  const [fraseActual, setFraseActual] = useState<string>('');
  const indiceRef = useRef<number>(0);
  const activoRef = useRef<boolean>(false);

  // Cargar voces disponibles del sistema según el idioma
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const cargarVoces = () => {
      const todas = window.speechSynthesis.getVoices();
      const prefijo = idioma === 'en' ? 'en' : idioma === 'pt' ? 'pt' : 'es';
      const filtradas = todas.filter((v) => v.lang.toLowerCase().startsWith(prefijo));
      const listaFinal = filtradas.length > 0 ? filtradas : todas;
      setVoces(listaFinal);
      if (listaFinal.length > 0 && !vozSeleccionada) {
        const natural = listaFinal.find((v) => v.name.includes('Natural') || v.name.includes('Google'));
        setVozSeleccionada((natural || listaFinal[0]).name);
      }
    };

    cargarVoces();
    window.speechSynthesis.onvoiceschanged = cargarVoces;

    return () => {
      activoRef.current = false;
      window.speechSynthesis.cancel();
    };
  }, [idioma, titulo]);

  // Dividir texto en oraciones para lectura fluida sin límites de tiempo
  const obtenerOraciones = () => {
    const completo = `${titulo}, por ${autor}. ${texto}`;
    return completo
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  };

  const leerSiguienteOracion = (oraciones: string[], idx: number) => {
    if (!activoRef.current || idx >= oraciones.length) {
      activoRef.current = false;
      setEstado('detenido');
      setFraseActual('');
      indiceRef.current = 0;
      return;
    }

    indiceRef.current = idx;
    const oracion = oraciones[idx];
    setFraseActual(oracion);

    const utterance = new SpeechSynthesisUtterance(oracion);
    const vozObj = voces.find((v) => v.name === vozSeleccionada);
    if (vozObj) utterance.voice = vozObj;

    utterance.lang = idioma === 'en' ? 'en-US' : idioma === 'pt' ? 'pt-BR' : 'es-ES';
    utterance.rate = velocidad;

    utterance.onend = () => {
      if (activoRef.current) {
        leerSiguienteOracion(oraciones, idx + 1);
      }
    };

    utterance.onerror = () => {
      activoRef.current = false;
      setEstado('detenido');
    };

    window.speechSynthesis.speak(utterance);
  };

  const iniciarNarracion = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (estado === 'pausado') {
      window.speechSynthesis.resume();
      setEstado('reproduciendo');
      return;
    }

    window.speechSynthesis.cancel();
    activoRef.current = true;
    setEstado('reproduciendo');
    const oraciones = obtenerOraciones();
    leerSiguienteOracion(oraciones, indiceRef.current);
  };

  const pausarNarracion = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setEstado('pausado');
    }
  };

  const detenerNarracion = () => {
    activoRef.current = false;
    indiceRef.current = 0;
    setFraseActual('');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setEstado('detenido');
  };
  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-700 shadow-inner space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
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
            <p className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
              Estudio de Voz IA • Lectura Continua
            </p>
            <p className="text-xs text-slate-300 line-clamp-1">{titulo}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700">
          <Gauge className="w-3.5 h-3.5 text-slate-400" />
          {[0.85, 1, 1.25, 1.5].map((vel) => (
            <button
              key={vel}
              type="button"
              onClick={() => {
                setVelocidad(vel);
                if (estado !== 'detenido') detenerNarracion();
              }}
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

      {/* Selector de Voz */}
      {voces.length > 0 && (
        <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
          <Mic className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <select
            value={vozSeleccionada}
            onChange={(e) => {
              setVozSeleccionada(e.target.value);
              if (estado !== 'detenido') detenerNarracion();
            }}
            className="w-full bg-transparent text-xs text-slate-200 focus:outline-none truncate"
          >
            {voces.map((v) => (
              <option key={v.name} value={v.name} className="bg-slate-900 text-white">
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Subtítulo en vivo de lo que está leyendo la IA */}
      {fraseActual && (
        <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-2.5 text-xs text-amber-200 italic leading-relaxed">
          “{fraseActual}”
        </div>
      )}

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
