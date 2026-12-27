'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Send, X, BookOpen, Quote } from 'lucide-react';

interface ChatContextualProps {
  tituloLibro: string;
  autor: string;
  textoPaginaActual: string;
  textoSeleccionadoExterno?: string;
  onLimpiarSeleccion?: () => void;
}

interface Mensaje {
  rol: 'user' | 'assistant';
  texto: string;
}

export default function ChatContextualLibro({
  tituloLibro,
  autor,
  textoPaginaActual,
  textoSeleccionadoExterno,
  onLimpiarSeleccion,
}: ChatContextualProps) {
  const [abierto, setAbierto] = useState(false);
  const [textoSeleccionado, setTextoSeleccionado] = useState('');
  const [input, setInput] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    {
      rol: 'assistant',
      texto: `Hola, soy tu asistente de lectura para "${tituloLibro}". Selecciona cualquier párrafo o pregúntame sobre esta página.`,
    },
  ]);

  useEffect(() => {
    if (textoSeleccionadoExterno) {
      setTextoSeleccionado(textoSeleccionadoExterno);
    }
  }, [textoSeleccionadoExterno]);

  useEffect(() => {
    const manejarSeleccion = () => {
      const seleccion = window.getSelection()?.toString().trim();
      if (seleccion && seleccion.length > 10) {
        setTextoSeleccionado(seleccion);
      }
    };
    document.addEventListener('mouseup', manejarSeleccion);
    return () => document.removeEventListener('mouseup', manejarSeleccion);
  }, []);

  const limpiarCita = () => {
    setTextoSeleccionado('');
    onLimpiarSeleccion?.();
  };

  const enviarPregunta = async (preguntaPersonalizada?: string) => {
    const textoEnviar = preguntaPersonalizada || input.trim();
    if (!textoEnviar || cargando) return;

    setMensajes((prev) => [...prev, { rol: 'user', texto: textoEnviar }]);
    setInput('');
    setCargando(true);

    try {
      const res = await fetch('/api/ia/chat-libro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pregunta: textoEnviar,
          contextoCapitulo: textoPaginaActual,
          textoSeleccionado,
          tituloLibro,
          autor,
        }),
      });

      const data = await res.json();
      setMensajes((prev) => [
        ...prev,
        { rol: 'assistant', texto: data.respuesta || data.error },
      ]);
      limpiarCita();
    } catch {
      setMensajes((prev) => [
        ...prev,
        { rol: 'assistant', texto: 'Ocurrió un error de conexión con el asistente.' },
      ]);
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      {!abierto && (
        <button
          onClick={() => setAbierto(true)}
          className="fixed bottom-6 right-6 z-70 flex items-center gap-2 rounded-full bg-amber-500 px-5 py-3 font-semibold text-slate-950 shadow-xl transition hover:bg-amber-400"
        >
          <Sparkles className="h-5 w-5" />
          <span>Preguntar al Libro</span>
        </button>
      )}

      {abierto && (
        <div className="fixed inset-y-0 right-0 z-70 flex w-full max-w-md flex-col border-l border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-amber-400" />
              <div>
                <h3 className="text-sm font-bold text-white">Asistente Contextual</h3>
                <p className="text-xs text-slate-400 line-clamp-1">{tituloLibro}</p>
              </div>
            </div>
            <button
              onClick={() => setAbierto(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {textoSeleccionado && (
            <div className="border-b border-amber-500/30 bg-amber-500/10 p-3 text-xs">
              <div className="mb-1 flex items-center justify-between font-semibold text-amber-400">
                <span className="flex items-center gap-1">
                  <Quote className="h-3.5 w-3.5" /> Fragmento seleccionado:
                </span>
                <button
                  onClick={limpiarCita}
                  className="text-slate-400 hover:text-white"
                >
                  Quitar
                </button>
              </div>
              <p className="italic text-slate-300 line-clamp-2">&quot;{textoSeleccionado}&quot;</p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => enviarPregunta('Explícame este fragmento con un ejemplo práctico')}
                  className="rounded bg-amber-500 px-2.5 py-1 font-medium text-slate-950 hover:bg-amber-400"
                >
                  Explicar esto
                </button>
                <button
                  onClick={() => enviarPregunta('Resume la idea principal de este párrafo')}
                  className="rounded bg-slate-800 px-2.5 py-1 text-slate-200 hover:bg-slate-700"
                >
                  Resumir
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {mensajes.map((m, i) => (
              <div
                key={i}
                className={`flex flex-col ${
                  m.rol === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.rol === 'user'
                      ? 'bg-amber-500 font-medium text-slate-950'
                      : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  {m.texto}
                </div>
              </div>
            ))}
            {cargando && (
              <div className="text-xs italic text-amber-400 animate-pulse">
                Analizando el contenido del libro...
              </div>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto border-t border-slate-800 px-4 py-2 text-xs">
            <button
              onClick={() => enviarPregunta('Dame los 3 puntos clave de esta sección')}
              className="whitespace-nowrap rounded-full border border-slate-700 px-3 py-1 text-slate-300 hover:border-amber-500 hover:text-amber-400"
            >
              Puntos clave
            </button>
            <button
              onClick={() => enviarPregunta('¿Cómo aplico esto en la práctica?')}
              className="whitespace-nowrap rounded-full border border-slate-700 px-3 py-1 text-slate-300 hover:border-amber-500 hover:text-amber-400"
            >
              Aplicación práctica
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviarPregunta();
            }}
            className="flex items-center gap-2 border-t border-slate-800 bg-slate-950 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre este capítulo..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={cargando || !input.trim()}
              className="rounded-xl bg-amber-500 p-2.5 text-slate-950 transition hover:bg-amber-400 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
