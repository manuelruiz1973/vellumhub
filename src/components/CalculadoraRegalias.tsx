'use client';

import React, { useState } from 'react';
import { Calculator, Sparkles, ArrowRightLeft, Coins } from 'lucide-react';

interface CalculadoraRegaliasProps {
  categoria: string;
  precioUSD: string;
  onCambiarPrecioUSD: (nuevoPrecio: string) => void;
}

const SUGERENCIAS_CATEGORIA: Record<
  string,
  { rango: string; recomendado: string; motivo: string }
> = {
  Ficción: {
    rango: '$4.99 – $9.99 USD',
    recomendado: '6.99',
    motivo: 'Ideal para novelas, cuentos y poesía de lectura rápida y alto volumen.',
  },
  'No Ficción': {
    rango: '$8.99 – $16.99 USD',
    recomendado: '11.99',
    motivo: 'Excelente balance para desarrollo personal, biografías y ensayos.',
  },
  Técnicos: {
    rango: '$14.99 – $29.99 USD',
    recomendado: '19.99',
    motivo: 'Los manuales de ingeniería, industria y software tienen alto valor especializado.',
  },
  Negocios: {
    rango: '$9.99 – $24.99 USD',
    recomendado: '14.99',
    motivo: 'Guías prácticas de gestión, finanzas y liderazgo con retorno directo.',
  },
};

export default function CalculadoraRegalias({
  categoria,
  precioUSD,
  onCambiarPrecioUSD,
}: CalculadoraRegaliasProps) {
  // Tipo de cambio referencial editable (PEN por 1 USD)
  const [tipoCambio, setTipoCambio] = useState<number>(3.75);

  const sugerencia = SUGERENCIAS_CATEGORIA[categoria] || {
    rango: '$7.99 – $14.99 USD',
    recomendado: '9.99',
    motivo: 'Precio competitivo estándar para publicaciones digitales globales.',
  };

  const valorUSD = Math.max(0, parseFloat(precioUSD) || 0);
  const valorPEN = valorUSD * tipoCambio;

  const regaliaUSD = valorUSD * 0.8;
  const regaliaPEN = valorPEN * 0.8;

  const handleCambioSoles = (solesStr: string) => {
    const soles = parseFloat(solesStr);
    if (isNaN(soles) || soles < 0) {
      onCambiarPrecioUSD('0');
      return;
    }
    const usdCalculado = (soles / tipoCambio).toFixed(2);
    onCambiarPrecioUSD(usdCalculado);
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="bg-[#0B192C] text-amber-400 p-2 rounded-xl">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-[#0B192C] uppercase tracking-wider">
              Calculadora de Precios (USD ↔ Soles) & Regalías 80%
            </h4>
            <p className="text-[11px] text-slate-500">
              Simula cuánto pagará tu lector y cuánto ganarás neto por cada venta
            </p>
          </div>
        </div>

        {/* Selector de Tipo de Cambio */}
        <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-[11px]">
          <span className="text-slate-500 font-semibold">T.C. Ref: S/</span>
          <input
            type="number"
            step="0.01"
            min="1"
            value={tipoCambio}
            onChange={(e) => setTipoCambio(Math.max(1, parseFloat(e.target.value) || 3.75))}
            className="w-12 font-bold text-slate-800 focus:outline-none text-right"
          />
        </div>
      </div>

      {/* Sugerencia Inteligente por Categoría */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Sugerencia para {categoria}: {sugerencia.rango}
          </div>
          <p className="text-[11px] text-amber-800/90">{sugerencia.motivo}</p>
        </div>

        <button
          type="button"
          onClick={() => onCambiarPrecioUSD(sugerencia.recomendado)}
          className="shrink-0 bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold text-xs px-3.5 py-2 rounded-lg transition shadow-2xs"
        >
          Aplicar ${sugerencia.recomendado} USD
        </button>
      </div>

      {/* Conversor Bidireccional USD <-> Soles */}
      <div className="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center">
        <div className="sm:col-span-5 bg-white p-3 rounded-xl border border-slate-200">
          <label className="block text-[10px] font-bold uppercase text-slate-400">
            Precio Tienda Global (USD)
          </label>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-sm font-extrabold text-slate-500">$</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={precioUSD}
              onChange={(e) => onCambiarPrecioUSD(e.target.value)}
              className="w-full text-base font-extrabold text-[#0B192C] focus:outline-none"
            />
          </div>
        </div>

        <div className="sm:col-span-1 flex justify-center text-slate-400">
          <ArrowRightLeft className="w-4 h-4" />
        </div>

        <div className="sm:col-span-5 bg-white p-3 rounded-xl border border-slate-200">
          <label className="block text-[10px] font-bold uppercase text-slate-400">
            Equivalente Yape / Plin (Soles)
          </label>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-sm font-extrabold text-slate-500">S/</span>
            <input
              type="number"
              step="0.50"
              min="0"
              value={valorPEN.toFixed(2)}
              onChange={(e) => handleCambioSoles(e.target.value)}
              className="w-full text-base font-extrabold text-[#0B192C] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Resultado Neto para el Autor (80%) */}
      <div className="bg-[#0B192C] text-white rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Coins className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <p className="text-[11px] text-slate-300">Tu ganancia neta por cada libro vendido (80%):</p>
            <p className="text-xs text-amber-300 font-semibold">
              Liquidación directa a tu cuenta bancaria o Yape/Plin
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-base font-extrabold text-emerald-400">
            ${regaliaUSD.toFixed(2)} USD{' '}
            <span className="text-xs font-normal text-slate-300">
              (S/ {regaliaPEN.toFixed(2)})
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
