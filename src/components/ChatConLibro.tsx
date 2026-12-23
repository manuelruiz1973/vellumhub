'use client';

import React, { useState } from 'react';
import { MessageSquareText, Send, Volume2, Loader2, Sparkles } from 'lucide-react';
import { Idioma } from '@/data/libros';

interface ChatConLibroProps {
  titulo: string;
  autor: string;
  categoria: string;
  subcategoria: string;
  sinopsis: string;
  capitulo?: string;
  idioma?: Idioma;
}

export default function ChatConLibro({
  titulo,
  autor,
  categoria,
  subcategoria,
  sinopsis,
  capitulo,
  idioma = 'es',
}: ChatConLibroProps) {
  const [pregunta, setPregunta] = useState('');
  const [cargando, setCargando] = useState(false);
  const [historial, setHistorial] = useState<{ rol: 'ia' | 'user'; texto: string }[]>([
    {
      rol: 'ia',
      texto: `¡Hola! Soy la IA de "${titulo}". Pregúntame sobre los temas clave, el enfoque de ${autor} o si este libro es ideal para ti.`,
    },
  ]);

  const escucharRespuesta = (texto: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const voz = new SpeechSynthesisUtterance(texto);
    voz.lang = idioma === 'en' ? 'en-US' : idioma === 'pt' ? 'pt-BR' : 'es-ES';
    window.speechSynthesis.speak(voz);
  };

  const enviarPregunta = async (textoSugerido?: string) => {
    const consulta = (textoSugerido || pregunta).trim();
    if (!consulta || cargando) return;

    setHistorial((prev) => [...prev, { rol: 'user', texto: consulta }]);
    setPregunta('');
    setCargando(true);

    try {
      const res = await fetch('/api/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'chat_libro',
          mensaje: consulta,
          idioma,
          libro: {
            titulo,
            autor,
            categoria,
            subcategoria,
            sinopsis,
            capitulo,
          },
        }),
      });
      const data = await res.json();
      setHistorial((prev) => [...prev, { rol: 'ia', texto: data.respuesta }]);
    } catch {
      setHistorial((prev) => [
        ...prev,
        { rol: 'ia', texto: 'No pude responder en este momento. Intenta de nuevo.' },
      ]);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-[#0B192C] text-amber-400 p-1.5 rounded-lg">
            <MessageSquareText className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-[#0B192C] uppercase tracking-wider">
              Conversa con el Libro (IA)
            </h4>
            <p className="text-[11px] text-slate-500">Haz preguntas directas sobre esta obra</p>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-amber-500" />
      </div>

      {/* Historial de preguntas y respuestas */}
      <div className="max-h-44 overflow-y-auto space-y-2.5 pr-1 text-xs">
        {historial.map((msg, i) => (
          <div
            key={i}
            className={`flex flex-col ${msg.rol === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`px-3 py-2 rounded-xl max-w-[90%] leading-relaxed ${
                msg.rol === 'user'
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {msg.texto}
            </div>
            {msg.rol === 'ia' && (
              <button
                type="button"
                onClick={() => escucharRespuesta(msg.texto)}
                className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 hover:underline"
              >
                <Volume2 className="w-3 h-3" /> Escuchar respuesta
              </button>
            )}
          </div>
        ))}
        {cargando && (
          <div className="flex items-center gap-1.5 text-slate-400 text-xs">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Analizando la obra...
          </div>
        )}
      </div>

      {/* Preguntas rápidas */}
      <div className="flex flex-wrap gap-1.5">
        {[
          '¿Cuál es la idea principal?',
          '¿Qué aprenderé al leerlo?',
          '¿Para quién está recomendado?',
        ].map((sug) => (
          <button
            key={sug}
            type="button"
            onClick={() => enviarPregunta(sug)}
            className="text-[10px] font-semibold bg-white hover:bg-amber-50 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-full transition"
          >
            {sug}
          </button>
        ))}
      </div>

      {/* Caja de pregunta */}
      <div className="flex gap-2">
        <input
          type="text"
          value={pregunta}
          onChange={(e) => setPregunta(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              enviarPregunta();
            }
          }}
          placeholder="Pregúntale algo al libro..."
          className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B192C]"
        />
        <button
          type="button"
          onClick={() => enviarPregunta()}
          disabled={cargando}
          className="bg-[#0B192C] hover:bg-slate-800 text-white px-3 py-2 rounded-xl transition"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
