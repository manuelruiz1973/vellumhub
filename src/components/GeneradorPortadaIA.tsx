'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Wand2,
  Check,
  RefreshCw,
  Download,
  Palette,
  Type,
  Sliders,
} from 'lucide-react';

interface GeneradorPortadaIAProps {
  titulo: string;
  autor: string;
  categoria?: string;
  sinopsis?: string;
  imagenSubidaUrl?: string | null;
  onPortadaGenerada: (archivo: File, previewUrl: string) => void;
  onEstiloCambio?: (estilo: { colorHex: string; acentoHex: string; contraste: number }) => void;
}

const ESTILOS_EDITORIALES = [
  {
    id: 'realista',
    nombre: 'Fotografía Editorial HD',
    prompt:
      'award-winning editorial book cover photography, dramatic natural lighting, vivid rich colors, shallow depth of field, ultra detailed, strictly no text, no letters, no words',
    coloresFondo: ['#1E3A8A', '#0F766E', '#D97706'],
  },
  {
    id: 'ilustracion',
    nombre: 'Ilustración Artística',
    prompt:
      'vibrant modern digital painting book cover illustration, rich colorful palette, expressive brushstrokes, cinematic atmosphere, bestseller cover art, strictly no text, no typography',
    coloresFondo: ['#7E22CE', '#DB2777', '#F97316'],
  },
  {
    id: 'minimalista',
    nombre: 'Diseño Moderno & 3D',
    prompt:
      'sleek 3D abstract editorial art, luminous glass and golden metallic shapes, vibrant gradient lighting, modern bestseller book design, strictly no text, no letters',
    coloresFondo: ['#0284C7', '#4F46E5', '#E11D48'],
  },
  {
    id: 'cinematografico',
    nombre: 'Épico & Cinematográfico',
    prompt:
      'epic cinematic wide shot, dramatic golden hour lighting, vivid contrasting colors, atmospheric depth, movie poster quality book art, strictly no text, no watermark',
    coloresFondo: ['#065F46', '#1D4ED8', '#CA8A04'],
  },
];

const PALETA_LETRAS = [
  { id: 'blanco', nombre: 'Blanco Puro', hex: '#FFFFFF', acento: '#FBBF24' },
  { id: 'dorado', nombre: 'Dorado Oro', hex: '#FBBF24', acento: '#FFFFFF' },
  { id: 'amarillo', nombre: 'Amarillo Vibrante', hex: '#FEF08A', acento: '#38BDF8' },
  { id: 'celeste', nombre: 'Celeste Neón', hex: '#7DD3FC', acento: '#FBBF24' },
  { id: 'verde', nombre: 'Verde Esmeralda', hex: '#6EE7B7', acento: '#FFFFFF' },
  { id: 'coral', nombre: 'Rosa / Coral', hex: '#FDA4AF', acento: '#FEF08A' },
  { id: 'negro', nombre: 'Negro Tinta', hex: '#0F172A', acento: '#D97706' },
];

function construirEscenaTematica(titulo: string, categoria: string, sinopsis: string, extra: string): string {
  const textoCompleto = `${titulo} ${categoria} ${sinopsis} ${extra}`.toLowerCase();
  const escenas: string[] = [];

  if (textoCompleto.match(/textil|estampado|tela|moda|ropa|hilo|algodon/)) {
    escenas.push('colorful textile printing factory, rotary fabric printing cylinders, vibrant CMYK ink pigments, colorful woven fabrics');
  }
  if (textoCompleto.match(/finanza|dinero|inversion|empresa|negocio|liderazgo|gerencia|costo/)) {
    escenas.push('modern glass skyscraper at golden hour, glowing financial growth light streams, executive boardroom aesthetic');
  }
  if (textoCompleto.match(/ingenieria|industrial|lean|proceso|manufactura|planta|maquina|mantenimiento/)) {
    escenas.push('futuristic automated smart factory, precision golden gears, glowing cyan engineering blueprints');
  }
  if (textoCompleto.match(/amor|romance|corazon|pasion|novela|beso|destino/)) {
    escenas.push('romantic sunset over European cobblestone street, warm golden and rose twilight sky, emotional atmosphere');
  }
  if (textoCompleto.match(/misterio|crimen|suspenso|detective|sombra|secreto|thriller/)) {
    escenas.push('rainy midnight city street with neon reflections, dramatic noir spotlight, mysterious fog');
  }
  if (textoCompleto.match(/cocina|gastronomia|receta|chef|comida|peru|sabor/)) {
    escenas.push('gourmet culinary photography, vibrant fresh spices and colorful ingredients on dark slate table, warm studio lighting');
  }
  if (textoCompleto.match(/salud|medicina|mente|psicologia|bienestar|nutricion|vida/)) {
    escenas.push('serene glowing sunrise over tranquil mountains and crystal lake, vibrant turquoise and warm gold light');
  }
  if (textoCompleto.match(/ia|inteligencia artificial|programacion|tecnologia|digital|datos|software/)) {
    escenas.push('luminous 3D neural network, glowing holographic light cubes, vibrant electric blue and magenta energy');
  }
  if (textoCompleto.match(/infantil|cuento|ninos|magia|dragon|bosque|aventura/)) {
    escenas.push('enchanted glowing forest with magical fireflies, colorful storybook illustration, whimsical wonder');
  }

  const baseUsuario = extra.trim()
  ? extra.trim()
  : `editorial visual concept about ${categoria || 'literature'}, clean background without any text or letters`;

  return escenas.length > 0 ? `${baseUsuario}, featuring ${escenas.join(', ')}` : baseUsuario;
}
export default function GeneradorPortadaIA({
  titulo,
  autor,
  categoria = '',
  sinopsis = '',
  imagenSubidaUrl,
    onPortadaGenerada,
  onEstiloCambio,
}: GeneradorPortadaIAProps) {
  const [estiloSeleccionado, setEstiloSeleccionado] = useState(ESTILOS_EDITORIALES[0]);
  const [colorLetra, setColorLetra] = useState(PALETA_LETRAS[0]);
 const [oscurecerFondo, setOscurecerFondo] = useState(0);
const [modalAmpliado, setModalAmpliado] = useState(false);
  const [descripcionExtra, setDescripcionExtra] = useState('');

  const [generando, setGenerando] = useState(false);
  const [imagenBaseIA, setImagenBaseIA] = useState<HTMLImageElement | null>(null);
  const [portadaPreview, setPortadaPreview] = useState<string | null>(null);
  const [aplicada, setAplicada] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

     useEffect(() => {
    onEstiloCambio?.({
      colorHex: colorLetra.hex,
      acentoHex: colorLetra.acento,
      contraste: oscurecerFondo,
    });
    if (imagenBaseIA) {
      renderizarPortadaEnCanvas(imagenBaseIA);
    }
  }, [colorLetra, oscurecerFondo, titulo, autor, categoria]);

  useEffect(() => {
    if (!imagenSubidaUrl || !imagenSubidaUrl.startsWith('blob:')) return;
    const img = new Image();
    img.onload = () => {
      setImagenBaseIA(img);
      renderizarPortadaEnCanvas(img);
    };
    img.src = imagenSubidaUrl;
  }, [imagenSubidaUrl]);
  function renderizarPortadaEnCanvas(img: HTMLImageElement | null) {
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1500;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (img) {
      ctx.drawImage(img, 0, 0, img.width, img.height * 0.93, 0, 0, canvas.width, canvas.height);
    } else {
      const [c1, c2, c3] = estiloSeleccionado.coloresFondo;
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, c1);
      grad.addColorStop(0.5, c2);
      grad.addColorStop(1, c3);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const opacidad = oscurecerFondo / 100;
    if (opacidad > 0) {
      ctx.fillStyle = `rgba(11, 17, 32, ${opacidad})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.strokeStyle = colorLetra.acento;
    ctx.lineWidth = 5;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    ctx.fillStyle = colorLetra.acento;
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((categoria || 'VELLUMHUB EDITORIAL').toUpperCase(), canvas.width / 2, 115);

    ctx.save();
    ctx.shadowColor = colorLetra.id === 'negro' ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = colorLetra.hex;

    const tamanoFuente = titulo.length > 48 ? 52 : titulo.length > 30 ? 60 : 68;
    ctx.font = `bold ${tamanoFuente}px Georgia, serif`;

    const palabras = (titulo || 'Título de tu Obra').trim().split(' ');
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

    let yTitulo = 220;
    for (const linea of lineas.slice(0, 5)) {
      ctx.fillText(linea, canvas.width / 2, yTitulo);
      yTitulo += tamanoFuente + 18;
    }
    ctx.restore();

    ctx.fillStyle = colorLetra.acento;
    ctx.fillRect(canvas.width / 2 - 80, 1290, 160, 5);

    ctx.save();
    ctx.shadowColor = colorLetra.id === 'negro' ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = colorLetra.hex;
    ctx.font = 'bold 38px Arial, sans-serif';
    ctx.fillText((autor || 'Autor VellumHub').toUpperCase(), canvas.width / 2, 1360);
    ctx.restore();

    ctx.fillStyle = colorLetra.acento;
    ctx.font = 'bold 20px Arial, sans-serif';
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
  }

  async function generarPortada() {
    if (!titulo.trim()) {
      setError('Escribe primero el título de tu libro arriba para diseñar una portada acorde al tema.');
      return;
    }

    setGenerando(true);
    setError(null);
    setAplicada(false);

    try {
      const escena = construirEscenaTematica(titulo, categoria, sinopsis, descripcionExtra);
      const promptCompleto = `${estiloSeleccionado.prompt}, subject: ${escena}, vibrant rich colors, high contrast, strictly no text, no letters, no watermark`;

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
          setImagenBaseIA(img);
          renderizarPortadaEnCanvas(img);
          setGenerando(false);
          return;
        }
      }

      setImagenBaseIA(null);
      renderizarPortadaEnCanvas(null);
    } catch (err) {
      console.error(err);
      setImagenBaseIA(null);
      renderizarPortadaEnCanvas(null);
    } finally {
      setGenerando(false);
    }
  }
  return (
    <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 text-white mt-4">
      <canvas ref={canvasRef} className="hidden" />

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Estudio de Portadas con IA</h4>
            <p className="text-xs text-slate-400">
              Ilustración temática inteligente y edición instantánea del color de letras
            </p>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-amber-400" />
          <span>1. Estilo artístico de la portada:</span>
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
          2. ¿Qué imagen quieres ver en la portada? (Si lo dejas vacío, la IA lee tu título y sinopsis):
        </label>
        <input
          type="text"
          value={descripcionExtra}
          onChange={(e) => setDescripcionExtra(e.target.value)}
          placeholder="Ej. Máquina rotativa textil con tintas de colores / Paisaje al atardecer..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
        />
      </div>

      <div className="mb-4 bg-slate-900/80 border border-slate-800 rounded-xl p-3.5">
        <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
          <Type className="w-3.5 h-3.5 text-amber-400" />
          <span>3. Color de las letras (se actualiza al instante sobre tu portada):</span>
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {PALETA_LETRAS.map((color) => (
            <button
              key={color.id}
              type="button"
              onClick={() => setColorLetra(color)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                colorLetra.id === color.id
                  ? 'bg-slate-800 border-amber-400 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-700 text-slate-400 hover:text-white'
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

        <div className="flex items-center gap-3 pt-2 border-t border-slate-800/80">
          <Sliders className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="text-[11px] text-slate-400 shrink-0">Contraste del fondo:</span>
          <input
            type="range"
            min="0"
            max="70"
            value={oscurecerFondo}
            onChange={(e) => setOscurecerFondo(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <span className="text-[11px] text-amber-400 font-bold w-8">{oscurecerFondo}%</span>
        </div>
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
              <span>Creando arte acorde a tu libro...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              <span>{portadaPreview ? 'Generar Nueva Ilustración' : 'Generar Portada con IA'}</span>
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
        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-5">
          <div
            onClick={() => setModalAmpliado(true)}
            className="relative group cursor-pointer shrink-0"
            title="Haz clic para ver en tamaño grande"
          >
            <img
              src={portadaPreview}
              alt="Portada generada con IA"
              className="w-44 h-64 object-cover rounded-xl border-2 border-amber-500/70 shadow-xl group-hover:scale-[1.02] transition"
            />
            <span className="absolute bottom-2 inset-x-2 bg-slate-950/85 text-amber-400 text-[11px] font-bold py-1 px-2 rounded-lg text-center backdrop-blur-sm">
              Ampliar Portada
            </span>
          </div>

          <div className="text-center sm:text-left space-y-2.5">
            {aplicada && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full">
                <Check className="w-3.5 h-3.5" />
                Portada aplicada • Letras en {colorLetra.nombre}
              </span>
            )}
            <p className="text-xs text-slate-300 leading-relaxed">
              Haz clic en la portada o en el botón inferior para revisarla en{' '}
              <strong>tamaño grande de aprobación</strong> y comprobar el contraste de las letras.
            </p>
            <button
              type="button"
              onClick={() => setModalAmpliado(true)}
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/40 font-bold text-xs px-4 py-2 rounded-xl transition"
            >
              Ver en Tamaño Grande para Aprobar
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE ACERCAMIENTO EN ALTA RESOLUCIÓN PARA APROBACIÓN */}
      {modalAmpliado && portadaPreview && (
        <div
          onClick={() => setModalAmpliado(false)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0B1120] border border-slate-700 rounded-2xl p-5 max-w-lg w-full text-center shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Vista Previa de Aprobación (1000 × 1500 px)
              </span>
              <button
                type="button"
                onClick={() => setModalAmpliado(false)}
                className="text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded-lg bg-slate-800"
              >
                Cerrar ✕
              </button>
            </div>

            <img
              src={portadaPreview}
              alt="Aprobación de portada"
              className="max-h-[70vh] mx-auto rounded-xl border-2 border-amber-500/60 shadow-2xl"
            />

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {PALETA_LETRAS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setColorLetra(color)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                    colorLetra.id === color.id
                      ? 'bg-slate-800 border-amber-400 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.nombre}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setModalAmpliado(false)}
              className="mt-4 w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-3 rounded-xl transition"
            >
              ✓ Aprobar Portada y Continuar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
