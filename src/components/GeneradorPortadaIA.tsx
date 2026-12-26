'use client';

import React, { useRef, useState } from 'react';
import { Sparkles, Wand2, Check, RefreshCw, Download, Palette, HelpCircle, Type } from 'lucide-react';

interface GeneradorPortadaIAProps {
  titulo: string;
  autor: string;
  categoria?: string;
  sinopsis?: string;
  onPortadaGenerada: (archivo: File, previewUrl: string) => void;
}

const ESTILOS_EDITORIALES = [
  {
    id: 'ejecutivo',
    nombre: 'Ejecutivo & Vibrante',
    prompt:
      'bright vibrant royal blue, rich amber gold and emerald geometric architecture, luminous light rays, vivid colorful modern editorial art, high saturation, no text, no letters',
    coloresFondo: ['#1D4ED8', '#0D9488', '#F59E0B'],
    colorAcento: '#FBBF24',
  },
  {
    id: 'tecnico',
    nombre: 'Industria & Tecnología',
    prompt:
      'colorful modern industrial machinery, bright cyan, magenta and golden precision engineering waves, vibrant pigment colors, bright studio lighting, high saturation, no text, no words',
    coloresFondo: ['#0284C7', '#4F46E5', '#E11D48'],
    colorAcento: '#38BDF8',
  },
  {
    id: 'ficcion',
    nombre: 'Ficción & Épico Color',
    prompt:
      'vivid colorful cosmic nebula, bright turquoise, magenta violet and fiery orange horizon, luminous dramatic lighting, bestseller book cover art, no text, no letters',
    coloresFondo: ['#7E22CE', '#DB2777', '#F97316'],
    colorAcento: '#FDE047',
  },
  {
    id: 'academico',
    nombre: 'Ciencia & Innovación',
    prompt:
      'luminous multicolored neural network, bright emerald green, electric blue and golden light trails, vivid modern scientific illustration, high contrast, no text',
    coloresFondo: ['#059669', '#2563EB', '#EAB308'],
    colorAcento: '#34D399',
  },
];

const COLORES_LETRAS = [
  { id: 'blanco', nombre: 'Blanco Puro', hex: '#FFFFFF' },
  { id: 'dorado', nombre: 'Dorado Editorial', hex: '#FBBF24' },
  { id: 'amarillo', nombre: 'Amarillo Sol', hex: '#FEF08A' },
  { id: 'celeste', nombre: 'Celeste Brillante', hex: '#7DD3FC' },
  { id: 'coral', nombre: 'Coral Vibrante', hex: '#FDA4AF' },
];

function enriquecerTemaVisual(texto: string): string {
  const t = texto.toLowerCase();
  const extras: string[] = [];

  if (t.includes('textil') || t.includes('estampado') || t.includes('tela')) {
    extras.push('colorful textile printing rollers, vibrant CMYK fabric dyes, woven silk textures, rainbow ink pigments, bright studio lights');
  }
  if (t.includes('rotativ') || t.includes('pulpo') || t.includes('maquina') || t.includes('industrial')) {
    extras.push('modern automated rotary printing press, precision metallic cylinders, colorful ink screens');
  }
  if (t.includes('lean') || t.includes('operacional') || t.includes('proceso') || t.includes('negocio')) {
    extras.push('dynamic golden flow lines, modern smart factory, vibrant data light streams');
  }
  if (t.includes('ia') || t.includes('inteligencia') || t.includes('software') || t.includes('digital')) {
    extras.push('glowing holographic prisms, colorful digital light matrix');
  }

  return extras.length > 0 ? `${texto}, ${extras.join(', ')}` : texto;
}

export default function GeneradorPortadaIA({
  titulo,
  autor,
  categoria,
  sinopsis,
  onPortadaGenerada,
}: GeneradorPortadaIAProps) {
  const [estiloSeleccionado, setEstiloSeleccionado] = useState(ESTILOS_EDITORIALES[1]);
  const [colorLetra, setColorLetra] = useState(COLORES_LETRAS[0]);
  const [descripcionExtra, setDescripcionExtra] = useState('');
  const [generando, setGenerando] = useState(false);
  const [portadaPreview, setPortadaPreview] = useState<string | null>(null);
  const [aplicada, setAplicada] = useState(false);
  const [mostrarGuiaIA, setMostrarGuiaIA] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Recomendación dinámica de la Guía IA según los datos del libro
  const sugerenciaPromptIA = titulo.toLowerCase().includes('textil')
    ? 'Rodillos de estampación rotativa con tintas CMYK vibrantes sobre telas de colores, iluminación brillante de estudio'
    : `Ilustración moderna y vibrante sobre ${titulo || 'el tema central de tu obra'} con contraste luminoso`;

  async function generarPortada() {
    if (!titulo.trim()) {
      setError('Paso 1: Escribe primero el título de tu libro en la sección superior.');
      return;
    }

    setGenerando(true);
    setError(null);
    setAplicada(false);

    try {
      const baseTema = descripcionExtra.trim() || `${titulo}. ${sinopsis?.slice(0, 120) || ''}`;
      const temaEnriquecido = enriquecerTemaVisual(baseTema);
      const promptCompleto = `${estiloSeleccionado.prompt}, subject: ${temaEnriquecido}, ultra colorful, luminous vivid colors, high brightness, strictly no text, no typography, no watermark`;

      let imagenCargada: HTMLImageElement | null = null;
      try {
        const res = await fetch('/api/generar-portada', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: promptCompleto }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.imagenBase64) {
            const img = new Image();
            await new Promise<void>((resolve, reject) => {
              img.onload = () => resolve();
              img.onerror = () => reject();
              img.src = data.imagenBase64;
            });
            imagenCargada = img;
          }
        }
      } catch {
        imagenCargada = null;
      }

      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 1500;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Error inicializando lienzo');

      if (imagenCargada) {
        ctx.drawImage(
          imagenCargada,
          0,
          0,
          imagenCargada.width,
          imagenCargada.height * 0.93,
          0,
          0,
          canvas.width,
          canvas.height
        );
      } else {
        // Respaldo multicolor vibrante y luminoso
        const [c1, c2, c3] = estiloSeleccionado.coloresFondo;
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, c1);
        grad.addColorStop(0.5, c2);
        grad.addColorStop(1, c3);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < 8; i++) {
          const x = Math.random() * canvas.width;
          const y = 300 + Math.random() * 900;
          const r = 200 + Math.random() * 280;
          const glow = ctx.createRadialGradient(x, y, 10, x, y, r);
          glow.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
          glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sombra suave solo detrás del texto para no opacar los colores de la portada
      const gradienteSuperior = ctx.createLinearGradient(0, 0, 0, 380);
      gradienteSuperior.addColorStop(0, 'rgba(11, 17, 32, 0.65)');
      gradienteSuperior.addColorStop(1, 'rgba(11, 17, 32, 0)');
      ctx.fillStyle = gradienteSuperior;
      ctx.fillRect(0, 0, canvas.width, 380);

      const gradienteInferior = ctx.createLinearGradient(0, 1180, 0, 1500);
      gradienteInferior.addColorStop(0, 'rgba(11, 17, 32, 0)');
      gradienteInferior.addColorStop(1, 'rgba(11, 17, 32, 0.80)');
      ctx.fillStyle = gradienteInferior;
      ctx.fillRect(0, 1180, canvas.width, 320);

      // Marco editorial
      ctx.strokeStyle = estiloSeleccionado.colorAcento;
      ctx.lineWidth = 5;
      ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

      // Categoría superior
      ctx.fillStyle = estiloSeleccionado.colorAcento;
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((categoria || 'VELLUMHUB EDITORIAL').toUpperCase(), canvas.width / 2, 110);

      // Título con sombra nítida y el color elegido por el autor
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = colorLetra.hex;

      const tamanoFuente = titulo.length > 45 ? 54 : 66;
      ctx.font = `bold ${tamanoFuente}px Georgia, serif`;

      const palabras = titulo.trim().split(' ');
      const lineas: string[] = [];
      let lineaActual = '';

      for (const palabra of palabras) {
        const prueba = lineaActual ? `${lineaActual} ${palabra}` : palabra;
        if (ctx.measureText(prueba).width > 830) {
          lineas.push(lineaActual);
          lineaActual = palabra;
        } else {
          lineaActual = prueba;
        }
      }
      if (lineaActual) lineas.push(lineaActual);

      let yTitulo = 210;
      for (const linea of lineas.slice(0, 5)) {
        ctx.fillText(linea, canvas.width / 2, yTitulo);
        yTitulo += tamanoFuente + 16;
      }
      ctx.restore();

      // Autor abajo usando también el color seleccionado
      ctx.fillStyle = estiloSeleccionado.colorAcento;
      ctx.fillRect(canvas.width / 2 - 80, 1295, 160, 5);

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = colorLetra.hex;
      ctx.font = 'bold 36px Arial, sans-serif';
      ctx.fillText((autor || 'Autor VellumHub').toUpperCase(), canvas.width / 2, 1365);
      ctx.restore();

      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillText('VELLUMHUB PRESS', canvas.width / 2, 1415);

      const dataUrl = canvas.toDataURL('image/png', 0.95);
      setPortadaPreview(dataUrl);

      canvas.toBlob((blob) => {
        if (blob) {
          const archivoPortada = new File([blob], `portada-ia-${Date.now()}.png`, {
            type: 'image/png',
          });
          onPortadaGenerada(archivoPortada, dataUrl);
          setAplicada(true);
        }
      }, 'image/png');
    } catch (err) {
      console.error(err);
      setError('No se pudo completar la portada. Intenta nuevamente.');
    } finally {
      setGenerando(false);
    }
  }
  return (
    <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 text-white mt-4">
      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Estudio de Portadas con IA</h4>
            <p className="text-xs text-slate-400">
              Diseña portadas luminosas y personaliza el color de tus letras
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMostrarGuiaIA(!mostrarGuiaIA)}
          className="inline-flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-amber-400 px-3 py-1.5 rounded-lg border border-slate-700 transition"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{mostrarGuiaIA ? 'Ocultar Guía IA' : 'Ver Guía IA'}</span>
        </button>
      </div>

      {mostrarGuiaIA && (
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-4 mb-5 text-xs space-y-2">
          <p className="font-bold text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Asistente Guía IA — Cómo lograr una portada de alto impacto:
          </p>
          <ul className="text-slate-300 space-y-1 list-disc list-inside">
            <li>
              <strong>Paso 1:</strong> Asegúrate de haber escrito el <em>Título</em> y tu <em>Nombre</em> arriba.
            </li>
            <li>
              <strong>Paso 2:</strong> Elige una <strong>paleta vibrante</strong> y el <strong>color de las letras</strong> que mejor contraste con el fondo.
            </li>
            <li>
              <strong>Paso 3:</strong> Usa esta sugerencia automática para tu escena:{' '}
              <button
                type="button"
                onClick={() => setDescripcionExtra(sugerenciaPromptIA)}
                className="text-amber-300 underline hover:text-amber-200 font-medium text-left"
              >
                Aplicar sugerencia: &ldquo;{sugerenciaPromptIA}&rdquo;
              </button>
            </li>
          </ul>
        </div>
      )}

      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-amber-400" />
          <span>1. Elige la paleta de color del fondo:</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ESTILOS_EDITORIALES.map((estilo) => (
            <button
              key={estilo.id}
              type="button"
              onClick={() => setEstiloSeleccionado(estilo)}
              className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition ${
                estiloSeleccionado.id === estilo.id
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              {estilo.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
          <Type className="w-3.5 h-3.5 text-amber-400" />
          <span>2. Elige el color de las letras (Título y Autor):</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {COLORES_LETRAS.map((color) => (
            <button
              key={color.id}
              type="button"
              onClick={() => setColorLetra(color)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                colorLetra.id === color.id
                  ? 'bg-slate-800 border-amber-400 text-white'
                  : 'bg-slate-900/70 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-slate-500"
                style={{ backgroundColor: color.hex }}
              />
              <span>{color.nombre}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
          3. Describe los elementos visuales (o usa la sugerencia de la Guía IA):
        </label>
        <input
          type="text"
          value={descripcionExtra}
          onChange={(e) => setDescripcionExtra(e.target.value)}
          placeholder="Ej. Máquinas rotativas de estampado textil con pigmentos vibrantes..."
          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
        />
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-950/50 border border-red-500/30 rounded-lg px-3 py-2 mb-3">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={generarPortada}
          disabled={generando}
          className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition"
        >
          {generando ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Diseñando portada vibrante...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              <span>{portadaPreview ? 'Generar Otra Variante' : 'Generar Portada con IA'}</span>
            </>
          )}
        </button>

        {portadaPreview && (
          <a
            href={portadaPreview}
            download={`portada-${titulo.toLowerCase().replace(/\s+/g, '-')}.png`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar PNG</span>
          </a>
        )}
      </div>

      {portadaPreview && (
        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-4">
          <img
            src={portadaPreview}
            alt="Portada generada con IA"
            className="w-36 h-52 object-cover rounded-xl border-2 border-amber-500/60 shadow-lg"
          />
          <div className="text-center sm:text-left">
            {aplicada && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full mb-2">
                <Check className="w-3.5 h-3.5" />
                Portada aplicada con letras en color {colorLetra.nombre}
              </span>
            )}
            <p className="text-xs text-slate-300 leading-relaxed">
              Si deseas cambiar el color de las letras o probar otra ilustración, selecciona otro color arriba y vuelve a pulsar{' '}
              <strong>Generar Otra Variante</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
