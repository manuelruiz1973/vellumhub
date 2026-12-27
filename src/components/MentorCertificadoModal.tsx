'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Award, CheckCircle2, Download, Loader2, RotateCcw, ExternalLink } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Idioma } from '@/data/libros';

interface PreguntaQuiz {
  pregunta: string;
  opciones: string[];
  correcta: number;
}

interface MentorModalProps {
  titulo: string;
  autor: string;
  contenido: string;
  idioma?: Idioma;
  onCerrar: () => void;
}

export default function MentorCertificadoModal({
  titulo,
  autor,
  contenido,
  idioma = 'es',
  onCerrar,
}: MentorModalProps) {
  const [preguntas, setPreguntas] = useState<PreguntaQuiz[]>([]);
  const [cargando, setCargando] = useState(true);
  const [respuestas, setRespuestas] = useState<Record<number, number>>({});
  const [evaluado, setEvaluado] = useState(false);
  const [puntaje, setPuntaje] = useState(0);

  const [nombreLector, setNombreLector] = useState('');
  const [certificadoUrl, setCertificadoUrl] = useState('');
  const [codigoCert, setCodigoCert] = useState('');
  const [guardadoEnNube, setGuardadoEnNube] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    async function cargarQuiz() {
      setCargando(true);
      try {
        const res = await fetch('/api/ia', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accion: 'quiz_mentor',
            idioma,
            libro: { titulo, autor, sinopsis: contenido },
          }),
        });
        const data = await res.json();
        if (data.preguntas) setPreguntas(data.preguntas);
      } finally {
        setCargando(false);
      }
    }
    cargarQuiz();
  }, [titulo, autor, contenido, idioma]);

  const evaluarQuiz = () => {
    if (Object.keys(respuestas).length < preguntas.length) {
      alert('Responde las 3 preguntas antes de evaluar.');
      return;
    }
    let aciertos = 0;
    preguntas.forEach((p, idx) => {
      if (respuestas[idx] === p.correcta) aciertos++;
    });
    setPuntaje(aciertos);
    setEvaluado(true);
    if (aciertos >= 2 && !codigoCert) {
      const randomCode = `VH-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      setCodigoCert(randomCode);
    }
  };

  useEffect(() => {
    if (!evaluado || puntaje < 2 || !nombreLector.trim()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1400;
    const h = 990;
    canvas.width = w;
    canvas.height = h;

    // Fondo blanco marfil editorial
    ctx.fillStyle = '#FDFBF7';
    ctx.fillRect(0, 0, w, h);

    // Marco exterior azul marino y dorado
    ctx.strokeStyle = '#0B192C';
    ctx.lineWidth = 18;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(62, 62, w - 124, h - 124);

    // Encabezado VellumHub
    ctx.fillStyle = '#0B192C';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VELLUMHUB • GLOBAL DIGITAL PUBLISHING', w / 2, 155);

    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('CERTIFICADO DE LECTURA Y DOMINIO', w / 2, 240);

    ctx.fillStyle = '#475569';
    ctx.font = '26px sans-serif';
    ctx.fillText('Se otorga el presente reconocimiento oficial a:', w / 2, 325);

       // Nombre del Lector (con ajuste automático de ancho)
    ctx.fillStyle = '#0B192C';
    ctx.font = 'italic bold 58px Georgia, serif';
    ctx.fillText(nombreLector.trim().toUpperCase(), w / 2, 415, w - 220);

    ctx.fillStyle = '#D97706';
    ctx.fillRect(w / 2 - 260, 442, 520, 4);

    // Detalle de la obra aprobada
    ctx.fillStyle = '#334155';
    ctx.font = '25px sans-serif';
    ctx.fillText('Por haber completado la lectura y aprobado la evaluación del Mentor IA sobre la obra:', w / 2, 510, w - 200);

    // Título del libro dividido automáticamente en 2 líneas si es largo
    ctx.fillStyle = '#0B192C';
    ctx.font = 'bold 34px Georgia, serif';
    const palabras = `"${titulo}"`.split(' ');
    const lineasTitulo: string[] = [];
    let lineaActual = '';

    for (const palabra of palabras) {
      const prueba = lineaActual ? `${lineaActual} ${palabra}` : palabra;
      if (ctx.measureText(prueba).width > w - 260 && lineaActual) {
        lineasTitulo.push(lineaActual);
        lineaActual = palabra;
      } else {
        lineaActual = prueba;
      }
    }
    if (lineaActual) lineasTitulo.push(lineaActual);

    lineasTitulo.slice(0, 2).forEach((linea, idx) => {
      ctx.fillText(linea, w / 2, 575 + idx * 44, w - 220);
    });

    const offsetAutor = lineasTitulo.length > 1 ? 668 : 635;
    ctx.fillStyle = '#475569';
    ctx.font = '24px sans-serif';
    ctx.fillText(`Autor: ${autor}`, w / 2, offsetAutor, w - 220);
    // Firmas y fecha
    const fechaHoy = new Date().toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(240, 810);
    ctx.lineTo(560, 810);
    ctx.moveTo(840, 810);
    ctx.lineTo(1160, 810);
    ctx.stroke();

    ctx.fillStyle = '#0B192C';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(autor, 400, 845);
    ctx.fillText('Dirección Académica VellumHub', 1000, 845);

    ctx.fillStyle = '#64748B';
    ctx.font = '18px sans-serif';
    ctx.fillText('Autor de la Obra', 400, 875);
    ctx.fillText(`Emitido el ${fechaHoy} • ID: ${codigoCert}`, 1000, 875);

    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 20px sans-serif';
    const urlTexto = ['Verifica en: https://vellumhubooks.com', '/verificar/', codigoCert].join('');
ctx.fillText(urlTexto, w / 2, 925);
    setCertificadoUrl(canvas.toDataURL('image/png'));
  }, [evaluado, puntaje, nombreLector, titulo, autor, codigoCert]);

  const guardarEnSupabase = async () => {
    if (guardadoEnNube || !codigoCert || !nombreLector.trim()) return;
    const { error } = await supabase.from('certificados').insert({
      codigo: codigoCert,
      nombre_lector: nombreLector.trim(),
      titulo_libro: titulo,
      autor_libro: autor,
      puntaje,
      total_preguntas: preguntas.length,
    });
    if (!error) setGuardadoEnNube(true);
  };

  const descargarCertificado = async () => {
    if (!certificadoUrl) return;
    await guardarEnSupabase();
    const link = document.createElement('a');
    link.download = `certificado-vellumhub-${codigoCert}.png`;
    link.href = certificadoUrl;
    link.click();
  };

  const registrarYAbrirLinkedIn = async () => {
    await guardarEnSupabase();
    const hoy = new Date();
       const certUrl = ['https://vellumhubooks.com', '/verificar/', codigoCert].join('');
const linkedinBase = ['https://linkedin.com', '/profile/add?startTask=CERTIFICATION_NAME'].join('');
const linkedinUrl =
  linkedinBase +
  `&name=${encodeURIComponent(`Dominio y Lectura: ${titulo}`)}` +
  `&organizationName=${encodeURIComponent('VellumHub')}` +
  `&issueYear=${hoy.getFullYear()}` +
  `&issueMonth=${hoy.getMonth() + 1}` +
  `&certUrl=${encodeURIComponent(certUrl)}` +
  `&certId=${encodeURIComponent(codigoCert)}`;

    window.open(linkedinUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 select-auto">
      <div className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[92vh] overflow-y-auto space-y-6">
        <button
          type="button"
          onClick={onCerrar}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-3">
          <div className="bg-amber-100 text-amber-700 p-2.5 rounded-2xl">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600">
              Modo Mentor IA • Certificación de Lectura
            </span>
            <h3 className="text-xl font-extrabold text-[#0B192C]">{titulo}</h3>
          </div>
        </div>

        {cargando ? (
          <div className="py-12 flex flex-col items-center gap-3 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-[#0B192C]" />
            <p className="text-sm">El Mentor IA está preparando tu evaluación práctica...</p>
          </div>
        ) : !evaluado ? (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Aprueba al menos <strong>2 de 3 preguntas</strong> para desbloquear tu Certificado Digital de Lectura verificable.
            </p>

            {preguntas.map((p, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <p className="text-sm font-bold text-slate-900">
                  {idx + 1}. {p.pregunta}
                </p>
                <div className="space-y-1.5">
                  {p.opciones.map((op, opIdx) => (
                    <label
                      key={opIdx}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                        respuestas[idx] === opIdx
                          ? 'bg-[#0B192C] text-white border-[#0B192C] font-semibold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`preg-${idx}`}
                        checked={respuestas[idx] === opIdx}
                        onChange={() => setRespuestas((prev) => ({ ...prev, [idx]: opIdx }))}
                        className="hidden"
                      />
                      <span>{op}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={evaluarQuiz}
              className="w-full bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold py-3.5 rounded-xl shadow-md transition"
            >
              Validar Respuestas y Obtener Certificado
            </button>
          </div>
        ) : puntaje < 2 ? (
          <div className="text-center py-6 space-y-4">
            <p className="text-lg font-bold text-slate-800">
              Obtuviste {puntaje} de {preguntas.length} aciertos
            </p>
            <p className="text-xs text-slate-600">
              Necesitas al menos 2 respuestas correctas para emitir el certificado. ¡Repasa la lectura e inténtalo de nuevo!
            </p>
            <button
              type="button"
              onClick={() => {
                setEvaluado(false);
                setRespuestas({});
              }}
              className="inline-flex items-center gap-2 bg-[#0B192C] text-white font-bold px-5 py-2.5 rounded-xl text-xs"
            >
              <RotateCcw className="w-4 h-4" /> Reintentar Evaluación
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-emerald-800 text-xs font-semibold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ¡Felicitaciones! Aprobaste con {puntaje}/{preguntas.length} aciertos. Escribe tu nombre completo para generar tu diploma:
            </div>

            <input
              type="text"
              value={nombreLector}
              onChange={(e) => setNombreLector(e.target.value)}
              placeholder="Escribe tu nombre y apellidos como irán en el certificado..."
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-[#0B192C]"
            />

            <canvas ref={canvasRef} className="hidden" />

            {nombreLector.trim() && certificadoUrl && (
              <div className="space-y-3">
                <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md">
                  <img
                    src={certificadoUrl}
                    alt="Certificado VellumHub"
                    className="w-full h-auto block"
                  />
                </div>

                <button
                  type="button"
                  onClick={descargarCertificado}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-sm"
                >
                  <Download className="w-4 h-4" />
                  Descargar Certificado Oficial (PNG)
                </button>

                <button
                  type="button"
                  onClick={registrarYAbrirLinkedIn}
                  className="w-full bg-[#0A66C2] hover:bg-[#004182] text-white font-bold py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-sm"
                >
                  <ExternalLink className="w-4 h-4" />
                  Añadir Credencial Verificable a LinkedIn
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
