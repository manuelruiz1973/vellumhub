'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, Download, Share2, Palette } from 'lucide-react';

interface TarjetaCitaProps {
  cita: string;
  titulo: string;
  autor: string;
  onCerrar: () => void;
}

type EstiloTarjeta = 'ejecutivo' | 'papel' | 'dorado';

export default function TarjetaCitaModal({
  cita,
  titulo,
  autor,
  onCerrar,
}: TarjetaCitaProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [estilo, setEstilo] = useState<EstiloTarjeta>('ejecutivo');
  const [imagenUrl, setImagenUrl] = useState<string>('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = 1080;
    canvas.width = width;
    canvas.height = height;

    // 1. Fondo según el estilo elegido
    if (estilo === 'ejecutivo') {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#0B192C');
      grad.addColorStop(1, '#1E3A5F');
      ctx.fillStyle = grad;
    } else if (estilo === 'papel') {
      ctx.fillStyle = '#F8F1E3';
    } else {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#1C1917');
      grad.addColorStop(1, '#451A03');
      ctx.fillStyle = grad;
    }
    ctx.fillRect(0, 0, width, height);

    // 2. Marco interior sutil
    ctx.strokeStyle = estilo === 'papel' ? 'rgba(59, 47, 47, 0.2)' : 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(65, 65, width - 130, height - 130);

    // 3. Comillas decorativas superiores
    ctx.fillStyle = estilo === 'papel' ? '#D97706' : '#F59E0B';
    ctx.font = 'bold 140px Georgia, serif';
    ctx.fillText('“', 110, 230);

    // 4. Texto de la cita con ajuste automático de líneas
    ctx.fillStyle = estilo === 'papel' ? '#292524' : '#FFFFFF';
    const textoLimpio = cita.length > 340 ? `${cita.slice(0, 337)}...` : cita;
    const fontSize = textoLimpio.length > 200 ? 38 : textoLimpio.length > 110 ? 44 : 52;
    ctx.font = `italic ${fontSize}px Georgia, serif`;

    const palabras = textoLimpio.split(' ');
    const lineas: string[] = [];
    let lineaActual = '';
    const maxAncho = width - 220;

    for (const palabra of palabras) {
      const prueba = lineaActual ? `${lineaActual} ${palabra}` : palabra;
      if (ctx.measureText(prueba).width > maxAncho) {
        lineas.push(lineaActual);
        lineaActual = palabra;
      } else {
        lineaActual = prueba;
      }
    }
    if (lineaActual) lineas.push(lineaActual);

    let y = 310;
    const altoLinea = fontSize * 1.42;
    for (const linea of lineas.slice(0, 9)) {
      ctx.fillText(linea, 115, y);
      y += altoLinea;
    }

    // 5. Línea separadora y datos del libro
    ctx.fillStyle = estilo === 'papel' ? '#D97706' : '#F59E0B';
    ctx.fillRect(115, height - 245, 90, 6);

    ctx.fillStyle = estilo === 'papel' ? '#1C1917' : '#F8FAFC';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(titulo.slice(0, 42), 115, height - 190);

    ctx.fillStyle = estilo === 'papel' ? '#57534E' : '#CBD5E1';
    ctx.font = '26px sans-serif';
    ctx.fillText(`Por ${autor}`, 115, height - 145);

    // 6. Marca de agua vellumhubooks.com
    ctx.fillStyle = estilo === 'papel' ? '#B45309' : '#FBBF24';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('vellumhubooks.com', width - 355, height - 100);

    setImagenUrl(canvas.toDataURL('image/png'));
  }, [cita, titulo, autor, estilo]);

  const descargarTarjeta = () => {
    if (!imagenUrl) return;
    const link = document.createElement('a');
    link.download = `cita-${titulo.toLowerCase().replace(/\s+/g, '-').slice(0, 25)}.png`;
    link.href = imagenUrl;
    link.click();
  };

  const compartirWhatsApp = () => {
    const texto = `“${cita}”\n— ${titulo} (${autor})\n\nLéelo y escúchalo en https://vellumhubooks.com`;
    window.open(`https://wa.me{encodeURIComponent(texto)}`, '_blank');
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 select-auto">
      <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
        <button
          type="button"
          onClick={onCerrar}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
        >
          <X className="w-6 h-6" />
        </button>

        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600">
            Subrayado Social • VellumHub
          </span>
          <h3 className="text-lg font-extrabold text-[#0B192C]">
            Comparte tu frase favorita
          </h3>
        </div>

        {/* Selector de Estilo */}
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-slate-500" />
          {(
            [
              { id: 'ejecutivo', label: 'Azul Editorial' },
              { id: 'papel', label: 'Papel Clásico' },
              { id: 'dorado', label: 'Noche Ámbar' },
            ] as { id: EstiloTarjeta; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setEstilo(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                estilo === item.id
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Vista previa de la tarjeta generada */}
        <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-100">
          <canvas ref={canvasRef} className="hidden" />
          {imagenUrl && (
            <img
              src={imagenUrl}
              alt="Tarjeta de cita"
              className="w-full h-auto block"
            />
          )}
        </div>

        {/* Botones de Descarga y Compartir */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={descargarTarjeta}
            className="bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            Descargar Imagen
          </button>

          <button
            type="button"
            onClick={compartirWhatsApp}
            className="bg-[#0B192C] hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition"
          >
            <Share2 className="w-4 h-4" />
            Enviar por WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
