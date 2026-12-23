'use client';

import React, { useState } from 'react';
import { Bot, X, Send, Volume2, Sparkles, Loader2 } from 'lucide-react';
import { Idioma } from '@/data/libros';

export default function AsistenteIA({ idioma = 'es' }: { idioma?: Idioma }) {
  const [abierto, setAbierto] = useState(false);
  const [input, setInput] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensajes, setMensajes] = useState<{ rol: 'ia' | 'user'; texto: string }[]>([
    {
      rol: 'ia',
      texto:
        '¡Hola! Soy el copiloto IA de VellumHub. ¿Eres escritor buscando publicar con 80% de regalías o lector buscando tu próxima obra?',
    },
  ]);

  const hablarTexto = (texto: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = idioma === 'en' ? 'en-US' : idioma === 'pt' ? 'pt-BR' : 'es-ES';
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  };

  const enviarMensaje = async (textoConsulta?: string) => {
    const consulta = (textoConsulta || input).trim();
    if (!consulta || cargando) return;

    setMensajes((prev) => [...prev, { rol: 'user', texto: consulta }]);
    setInput('');
    setCargando(true);

    try {
      const res = await fetch('/api/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'chat',
          mensaje: consulta,
          idioma,
        }),
      });
      const data = await res.json();
      setMensajes((prev) => [...prev, { rol: 'ia', texto: data.respuesta }]);
    } catch {
      setMensajes((prev) => [
        ...prev,
        { rol: 'ia', texto: 'Hubo un problema de conexión. Intenta nuevamente.' },
      ]);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {abierto ? (
        <div className="bg-white w-80 sm:w-96 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-[#0B192C] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-amber-500 text-[#0B192C] p-1.5 rounded-lg">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold leading-none">Guía IA VellumHub</p>
                <span className="text-[11px] text-amber-300">Autores & Lectores 24/7</span>
              </div>
            </div>
            <button
              onClick={() => {
                window.speechSynthesis?.cancel();
                setAbierto(false);
              }}
              className="text-slate-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-3.5 h-72 overflow-y-auto space-y-3 bg-slate-50 text-xs">
            {mensajes.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.rol === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`px-3.5 py-2.5 rounded-2xl max-w-[85%] leading-relaxed ${
                    m.rol === 'user'
                      ? 'bg-[#0B192C] text-white rounded-br-none'
                      : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-2xs'
                  }`}
                >
                  {m.texto}
                </div>
                {m.rol === 'ia' && (
                  <button
                    onClick={() => hablarTexto(m.texto)}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-600 hover:text-amber-700 font-semibold"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Escuchar
                  </button>
                )}
              </div>
            ))}
            {cargando && (
              <div className="flex items-center gap-2 text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin" /> Pensando...
              </div>
            )}
          </div>

          {/* Sugerencias rápidas */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            <button
              onClick={() => enviarMensaje('¿Cómo publico mi libro y cobro mis regalías?')}
              className="shrink-0 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full font-medium"
            >
              ¿Cómo publicar?
            </button>
            <button
              onClick={() => enviarMensaje('¿Cómo compro y descargo un eBook con Yape?')}
              className="shrink-0 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full font-medium"
            >
              ¿Cómo comprar?
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviarMensaje();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu consulta..."
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B192C]"
            />
            <button
              type="submit"
              disabled={cargando}
              className="bg-amber-500 hover:bg-amber-400 text-[#0B192C] p-2 rounded-xl transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setAbierto(true)}
          className="bg-[#0B192C] hover:bg-slate-800 text-white px-4 py-3.5 rounded-full shadow-xl border border-amber-400/40 flex items-center gap-2.5 transition group"
        >
          <div className="bg-amber-500 text-[#0B192C] p-1.5 rounded-full">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-bold pr-1">Guía IA</span>
                </button>
      )}
    </div>
  );
}

