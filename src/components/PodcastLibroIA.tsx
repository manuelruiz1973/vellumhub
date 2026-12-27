'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Radio, Play, Square, Loader2, Mic2 } from 'lucide-react';
import { Idioma } from '@/data/libros';

interface LineaPodcast {
  locutor: 'Sofia' | 'Mateo';
  texto: string;
}

interface PodcastLibroProps {
  titulo: string;
  autor: string;
  categoria: string;
  subcategoria: string;
  sinopsis: string;
  idioma?: Idioma;
}

export default function PodcastLibroIA({
  titulo,
  autor,
  categoria,
  subcategoria,
  sinopsis,
  idioma = 'es',
}: PodcastLibroProps) {
  const [dialogo, setDialogo] = useState<LineaPodcast[]>([]);
  const [cargando, setCargando] = useState(false);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [turnoActivo, setTurnoActivo] = useState<number>(-1);
  const activoRef = useRef<boolean>(false);

  useEffect(() => {
    setDialogo([]);
    detenerPodcast();
    return () => detenerPodcast();
  }, [titulo]);

   const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const detenerPodcast = () => {
    activoRef.current = false;
    setReproduciendo(false);
    setTurnoActivo(-1);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const reproducirDialogo = (lineas: LineaPodcast[], indice: number) => {
    if (!activoRef.current || indice >= lineas.length) {
      detenerPodcast();
      return;
    }

    setTurnoActivo(indice);
    const actual = lineas[indice];
    const utterance = new SpeechSynthesisUtterance(actual.texto);
    utteranceRef.current = utterance;

    const prefijo = idioma === 'en' ? 'en' : idioma === 'pt' ? 'pt' : 'es';
    const todasVoces = window.speechSynthesis.getVoices();
    const vocesIdioma = todasVoces.filter((v) => v.lang.toLowerCase().startsWith(prefijo));
    const listaVoces = vocesIdioma.length > 0 ? vocesIdioma : todasVoces;

    if (listaVoces.length > 0) {
      if (actual.locutor === 'Sofia') {
        const vozFemenina =
          listaVoces.find(
            (v) =>
              v.name.includes('Sabina') ||
              v.name.includes('Helena') ||
              v.name.includes('Paulina') ||
              v.name.includes('Laura') ||
              v.name.includes('Google español')
          ) || listaVoces[0];
        utterance.voice = vozFemenina;
        utterance.pitch = 1.12;
        utterance.rate = 1.04;
      } else {
        const vozMasculina =
          listaVoces.find(
            (v) =>
              v.name.includes('Pablo') ||
              v.name.includes('Jorge') ||
              v.name.includes('Raul') ||
              v.name.includes('Diego')
          ) || (listaVoces[1] || listaVoces[0]);
        utterance.voice = vozMasculina;
        utterance.pitch = 0.88;
        utterance.rate = 1.02;
      }
    }

    utterance.lang = idioma === 'en' ? 'en-US' : idioma === 'pt' ? 'pt-BR' : 'es-ES';

    utterance.onend = () => {
      if (activoRef.current) {
        reproducirDialogo(lineas, indice + 1);
      }
    };

    utterance.onerror = () => {
      if (activoRef.current) {
        reproducirDialogo(lineas, indice + 1);
      }
    };

    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utterance);
  };

  const iniciarPodcast = async () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Tu navegador no soporta audio sintetizado.');
      return;
    }

    // Desbloquear motor de voz de Chrome dentro del clic síncrono
    window.speechSynthesis.cancel();
    const desbloqueo = new SpeechSynthesisUtterance('');
    desbloqueo.volume = 0;
    window.speechSynthesis.speak(desbloqueo);

    if (dialogo.length > 0) {
      activoRef.current = true;
      setReproduciendo(true);
      reproducirDialogo(dialogo, 0);
      return;
    }

    setCargando(true);
    try {
      const res = await fetch('/api/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'podcast_libro',
          idioma,
          libro: { titulo, autor, categoria, subcategoria, sinopsis },
        }),
      });

      const data = await res.json();
      const guion: LineaPodcast[] =
        data?.dialogo && Array.isArray(data.dialogo) && data.dialogo.length > 0
          ? data.dialogo
          : [
              {
                locutor: 'Sofia',
                texto: `Bienvenidos a VellumHub Podcast. Hoy analizamos ${titulo}, de ${autor}.`,
              },
              {
                locutor: 'Mateo',
                texto: `Un libro clave en ${subcategoria}. ${sinopsis}`,
              },
            ];

      setDialogo(guion);
      activoRef.current = true;
      setReproduciendo(true);
      reproducirDialogo(guion, 0);
    } catch {
      const respaldo: LineaPodcast[] = [
        {
          locutor: 'Sofia',
          texto: `Bienvenidos a VellumHub Podcast. Hoy comentamos la obra ${titulo}, escrita por ${autor}.`,
        },
        {
          locutor: 'Mateo',
          texto: `${sinopsis}`,
        },
      ];
      setDialogo(respaldo);
      activoRef.current = true;
      setReproduciendo(true);
      reproducirDialogo(respaldo, 0);
    } finally {
      setCargando(false);
    }
  };
  return (
    <div className="bg-gradient-to-r from-[#0B192C] via-[#13294B] to-[#0B192C] text-white rounded-2xl p-4 border border-amber-500/30 shadow-md space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-xl ${
              reproduciendo
                ? 'bg-amber-500 text-[#0B192C] animate-pulse'
                : 'bg-white/10 text-amber-400'
            }`}
          >
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                Audio Overview • Podcast IA (2 Voces)
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Debate dinámico entre Sofía y Mateo sobre esta obra
            </p>
          </div>
        </div>

        {!reproduciendo ? (
          <button
            type="button"
            onClick={iniciarPodcast}
            disabled={cargando}
            className="shrink-0 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#0B192C] font-extrabold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
          >
            {cargando ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creando...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                {dialogo.length > 0 ? 'Volver a escuchar' : 'Escuchar Debate'}
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={detenerPodcast}
            className="shrink-0 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Detener
          </button>
        )}
      </div>

      {/* Transcripción en vivo del debate */}
      {dialogo.length > 0 && (
        <div className="max-h-40 overflow-y-auto space-y-2 pt-2 border-t border-white/10 pr-1 text-xs">
          {dialogo.map((linea, idx) => {
            const esActivo = idx === turnoActivo;
            const esSofia = linea.locutor === 'Sofia';
            return (
              <div
                key={idx}
                className={`p-2.5 rounded-xl transition ${
                  esActivo
                    ? 'bg-amber-500/20 border border-amber-400/50 text-white'
                    : 'bg-white/5 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Mic2
                    className={`w-3 h-3 ${esSofia ? 'text-pink-400' : 'text-sky-400'}`}
                  />
                  <span
                    className={`text-[10px] font-extrabold uppercase ${
                      esSofia ? 'text-pink-300' : 'text-sky-300'
                    }`}
                  >
                    {linea.locutor}
                  </span>
                </div>
                <p className="leading-relaxed">{linea.texto}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
