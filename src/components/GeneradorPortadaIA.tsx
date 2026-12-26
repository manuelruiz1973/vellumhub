'use client';

import React, { useRef, useState } from 'react';
import { Sparkles, Wand2, Check, RefreshCw, Download, Palette } from 'lucide-react';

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
      'vibrant royal blue, warm amber gold and emerald geometric architecture, dynamic light rays, rich colorful modern editorial art, no text, no letters',
    coloresFondo: ['#1E3A8A', '#0F766E', '#D97706'],
    colorTexto: '#FFFFFF',
    colorAcento: '#FBBF24',
  },
  {
    id: 'tecnico',
    nombre: 'Industria & Tecnología',
    prompt:
      'colorful high-tech industrial machinery, glowing cyan, magenta and golden precision engineering waves, vibrant pigment colors, studio lighting, no text, no words',
    coloresFondo: ['#0E7490', '#4338CA', '#E11D48'],
    colorTexto: '#FFFFFF',
    colorAcento: '#38BDF8',
  },
  {
    id: 'ficcion',
    nombre: 'Ficción & Épico Color',
    prompt:
      'vivid colorful cosmic nebula, turquoise, violet and fiery orange horizon, cinematic dramatic lighting, bestseller book cover art, no text, no letters',
    coloresFondo: ['#581C87', '#BE185D', '#EA580C'],
    colorTexto: '#FFFFFF',
    colorAcento: '#FDE047',
  },
  {
    id: 'academico',
    nombre: 'Ciencia & Innovación',
    prompt:
      'luminous multicolored neural network, emerald green, electric blue and golden light trails, vivid modern scientific illustration, no text',
    coloresFondo: ['#065F46', '#1D4ED8', '#CA8A04'],
    colorTexto: '#FFFFFF',
    colorAcento: '#34D399',
  },
];

// Enriquece términos en español con descriptores visuales coloridos para la IA
function enriquecerTemaVisual(texto: string): string {
  const t = texto.toLowerCase();
  const extras: string[] = [];

  if (t.includes('textil') || t.includes('estampado') || t.includes('tela')) {
    extras.push('colorful textile printing rollers, vibrant CMYK fabric dyes, woven silk textures, rainbow ink pigments');
  }
  if (t.includes('rotativ') || t.includes('pulpo') || t.includes('maquina') || t.includes('industrial')) {
    extras.push('modern automated rotary printing press, precision metallic cylinders, glowing industrial lights');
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
  const [estiloSeleccionado, setEstiloSeleccionado] = useState(ESTILOS_EDITORIALES[0]);
  const [descripcionExtra, setDescripcionExtra] = useState('');
  const [generando, setGenerando] = useState(false);
  const [portadaPreview, setPortadaPreview] = useState<string | null>(null);
  const [aplicada, setAplicada] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  async function generarPortada() {
    if (!titulo.trim()) {
      setError('Escribe primero el título de tu libro arriba para estamparlo en la portada.');
      return;
    }

    setGenerando(true);
    setError(null);
    setAplicada(false);

    try {
      const baseTema = descripcionExtra.trim() || `${titulo}. ${sinopsis?.slice(0, 120) || ''}`;
      const temaEnriquecido = enriquecerTemaVisual(baseTema);
      const promptCompleto = `${estiloSeleccionado.prompt}, subject: ${temaEnriquecido}, ultra colorful, rich contrast, vivid palette, strictly no text, no typography, no watermark`;

      // Llamar a nuestra ruta API interna para evitar bloqueos CORS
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
        // Dibujar ilustración IA recortando el 7% inferior para quitar marcas de agua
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
        // Respaldo artístico multicolor vibrante si la API externa tarda
        const [c1, c2, c3] = estiloSeleccionado.coloresFondo;
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, c1);
        grad.addColorStop(0.5, c2);
        grad.addColorStop(1, c3);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Esferas luminosas de color
        for (let i = 0; i < 6; i++) {
          const x = Math.random() * canvas.width;
          const y = 350 + Math.random() * 850;
          const r = 180 + Math.random() * 260;
          const glow = ctx.createRadialGradient(x, y, 10, x, y, r);
          glow.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
          glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Degradado sutil solo en los bordes superior e inferior para que el texto sea 100% legible
      // dejando el centro luminoso y lleno de color
      const gradienteSuperior = ctx.createLinearGradient(0, 0, 0, 460);
      gradienteSuperior.addColorStop(0, 'rgba(11, 17, 32, 0.82)');
      gradienteSuperior.addColorStop(1, 'rgba(11, 17, 32, 0)');
      ctx.fillStyle = gradienteSuperior;
      ctx.fillRect(0, 0, canvas.width, 460);

      const gradienteInferior = ctx.createLinearGradient(0, 1120, 0, 1500);
      gradienteInferior.addColorStop(0, 'rgba(11, 17, 32, 0)');
      gradienteInferior.addColorStop(0.6, 'rgba(11, 17, 32, 0.85)');
      gradienteInferior.addColorStop(1, 'rgba(11, 17, 32, 0.95)');
      ctx.fillStyle = gradienteInferior;
      ctx.fillRect(0, 1120, canvas.width, 380);

      // Marco dorado editorial
      ctx.strokeStyle = estiloSeleccionado.colorAcento;
      ctx.lineWidth = 4;
      ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

      // Etiqueta superior
      ctx.fillStyle = estiloSeleccionado.colorAcento;
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((categoria || 'VELLUMHUB EDITORIAL').toUpperCase(), canvas.width / 2, 115);

      // Título con ajuste inteligente de tamaño según longitud
      ctx.fillStyle = estiloSeleccionado.colorTexto;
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

      let yTitulo = 215;
      for (const linea of lineas.slice(0, 5)) {
        ctx.fillText(linea, canvas.width / 2, yTitulo);
        yTitulo += tamanoFuente + 16;
      }

      // Nombre del autor abajo
      ctx.fillStyle = estiloSeleccionado.colorAcento;
      ctx.fillRect(canvas.width / 2 - 80, 1290, 160, 5);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 36px Arial, sans-serif';
      ctx.fillText((autor || 'Autor VellumHub').toUpperCase(), canvas.width / 2, 1360);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '22px Arial, sans-serif';
      ctx.fillText('VELLUMHUB PRESS', canvas.width / 2, 1412);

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

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Estudio de Portadas con IA</h4>
            <p className="text-xs text-slate-400">
              Genera portadas vibrantes a todo color basadas en la temática de tu obra
            </p>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-amber-400" />
          <span>1. Elige la paleta y estilo visual:</span>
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
        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
          2. Escena o elementos visuales (opcional, si lo dejas vacío usa tu título y sinopsis):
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
              <span>Creando ilustración colorida...</span>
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
                Portada colorida aplicada al libro
              </span>
            )}
            <p className="text-xs text-slate-300 leading-relaxed">
              Portada editorial de 1000×1500 px generada a partir de tu tema. Pulsa{' '}
              <strong>Generar Otra Variante</strong> para explorar distintas ilustraciones y colores.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
