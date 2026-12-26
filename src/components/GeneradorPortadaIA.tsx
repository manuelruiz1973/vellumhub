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
    nombre: 'Ejecutivo & Negocios',
    prompt: 'minimalist modern corporate architecture, navy blue and gold geometric lighting, luxury editorial book cover art, no text, no letters, clean composition',
    colorTexto: '#FFFFFF',
    colorAcento: '#F59E0B',
  },
  {
    id: 'tecnico',
    nombre: 'Ingeniería & Industria',
    prompt: 'futuristic precision industrial engineering blueprint and golden gears, dark slate background, sleek technical art, no text, no words',
    colorTexto: '#FFFFFF',
    colorAcento: '#38BDF8',
  },
  {
    id: 'ficcion',
    nombre: 'Ciencia Ficción / Épico',
    prompt: 'cinematic cosmic horizon, glowing nebula and distant planet, dramatic lighting, bestseller sci-fi book cover illustration, no text, no letters',
    colorTexto: '#FFFFFF',
    colorAcento: '#FBBF24',
  },
  {
    id: 'academico',
    nombre: 'Académico & Ciencia',
    prompt: 'abstract luminous neural network and golden geometry on deep midnight blue background, clean scientific illustration, no text',
    colorTexto: '#FFFFFF',
    colorAcento: '#34D399',
  },
];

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
      const tema = descripcionExtra.trim() || sinopsis?.slice(0, 120) || titulo;
      const promptCompleto = `${estiloSeleccionado.prompt}, theme: ${tema}, high resolution vertical book cover background, strictly no text, no typography, no watermark`;
      const seed = Math.floor(Math.random() * 100000);
        const basePollinations = ['https://', 'image.', 'pollinations.ai', '/prompt/'].join('');
      const urlImagenIA = `${basePollinations}${encodeURIComponent(
        promptCompleto
      )}?width=800&height=1200&seed=${seed}&nologo=true`;

      // Cargar imagen generada por IA con soporte CORS
      const img = new Image();
      img.crossOrigin = 'anonymous';

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('No se pudo cargar la ilustración IA'));
        img.src = urlImagenIA;
      });

      // Componer portada editorial de 1000x1500 px en Canvas
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 1500;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Error inicializando lienzo');

      // 1. Dibujar fondo generado por IA
            // 1. Dibujar fondo generado por IA (recortando el 7% inferior para eliminar marcas de agua)
      ctx.drawImage(
        img,
        0,
        0,
        img.width,
        img.height * 0.93,
        0,
        0,
        canvas.width,
        canvas.height
      );

      // 2. Aplicar degradado oscuro superior e inferior para legibilidad editorial perfecta
      const gradienteSuperior = ctx.createLinearGradient(0, 0, 0, 520);
      gradienteSuperior.addColorStop(0, 'rgba(11, 17, 32, 0.88)');
      gradienteSuperior.addColorStop(1, 'rgba(11, 17, 32, 0)');
      ctx.fillStyle = gradienteSuperior;
      ctx.fillRect(0, 0, canvas.width, 520);

      const gradienteInferior = ctx.createLinearGradient(0, 950, 0, 1500);
      gradienteInferior.addColorStop(0, 'rgba(11, 17, 32, 0)');
      gradienteInferior.addColorStop(0.55, 'rgba(11, 17, 32, 0.85)');
      gradienteInferior.addColorStop(1, 'rgba(11, 17, 32, 0.96)');
      ctx.fillStyle = gradienteInferior;
      ctx.fillRect(0, 950, canvas.width, 550);

      // 3. Marco dorado sutil editorial
      ctx.strokeStyle = estiloSeleccionado.colorAcento;
      ctx.lineWidth = 4;
      ctx.strokeRect(45, 45, canvas.width - 90, canvas.height - 90);

      // 4. Etiqueta superior (Categoría o Sello VellumHub)
      ctx.fillStyle = estiloSeleccionado.colorAcento;
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      const etiquetaSuperior = (categoria || 'VELLUMHUB EDITORIAL').toUpperCase();
      ctx.fillText(etiquetaSuperior, canvas.width / 2, 120);

      // 5. Título del libro con ajuste automático de líneas
      ctx.fillStyle = estiloSeleccionado.colorTexto;
      ctx.font = 'bold 68px Georgia, serif';
      const palabras = titulo.trim().split(' ');
      const lineas: string[] = [];
      let lineaActual = '';

      for (const palabra of palabras) {
        const prueba = lineaActual ? `${lineaActual} ${palabra}` : palabra;
        if (ctx.measureText(prueba).width > 820) {
          lineas.push(lineaActual);
          lineaActual = palabra;
        } else {
          lineaActual = prueba;
        }
      }
      if (lineaActual) lineas.push(lineaActual);

      let yTitulo = 230;
      for (const linea of lineas.slice(0, 5)) {
        ctx.fillText(linea, canvas.width / 2, yTitulo);
        yTitulo += 84;
      }

      // 6. Línea separadora dorada y Nombre del Autor abajo
      ctx.fillStyle = estiloSeleccionado.colorAcento;
      ctx.fillRect(canvas.width / 2 - 80, 1280, 160, 5);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 38px Arial, sans-serif';
      ctx.fillText((autor || 'Autor VellumHub').toUpperCase(), canvas.width / 2, 1355);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '22px Arial, sans-serif';
      ctx.fillText('VELLUMHUB PRESS', canvas.width / 2, 1410);

      // 7. Convertir Canvas a imagen PNG y archivo File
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
      setError('Hubo un problema generando la ilustración. Haz clic nuevamente en Generar.');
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
              Crea una portada editorial profesional en segundos con tu título y autor
            </p>
          </div>
        </div>
      </div>

      {/* Selector de estilo */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-amber-400" />
          <span>1. Elige el estilo visual de tu libro:</span>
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

      {/* Detalle visual opcional */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
          2. Elemento visual deseado (opcional):
        </label>
        <input
          type="text"
          value={descripcionExtra}
          onChange={(e) => setDescripcionExtra(e.target.value)}
          placeholder="Ej. Planta industrial moderna, ciudad futurista, gráficos dorados..."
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
              <span>Diseñando portada con IA...</span>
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

      {/* Vista previa de la portada generada */}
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
                Portada aplicada automáticamente al libro
              </span>
            )}
            <p className="text-xs text-slate-300 leading-relaxed">
              Esta portada en alta resolución (1000×1500 px) ya quedó seleccionada para tu publicación. Si deseas probar otro estilo o ilustración, haz clic en <strong>Generar Otra Variante</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
