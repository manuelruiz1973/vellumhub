'use client';

import React, { useState } from 'react';
import { BookOpen, FileText, Image as ImageIcon, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

interface VistaPreviaEditorialProps {
  titulo: string;
  autor: string;
  categoria: string;
  subcategoria: string;
  idiomaObra: string;
  sinopsis: string;
  precioUSD: string;
  portadaPreview: string | null;
  colorTextoHex?: string;
  acentoTextoHex?: string;
  contrasteFondo?: number;
}

type ModoVista = 'portada' | 'libro' | 'word';

export default function VistaPreviaEditorial({
  titulo,
  autor,
  categoria,
  subcategoria,
  idiomaObra,
  sinopsis,
    precioUSD,
  portadaPreview,
  colorTextoHex,
  acentoTextoHex,
  contrasteFondo,
}: VistaPreviaEditorialProps) {

  const [modo, setModo] = useState<ModoVista>('portada');
  const [paginaLibro, setPaginaLibro] = useState<number>(1);

  const tituloMostrar = titulo.trim() || 'Título de tu Obra';
  const autorMostrar = autor.trim() || 'Nombre del Autor';
  const sinopsisMostrar =
    sinopsis.trim() ||
    'Aquí aparecerá el contenido de tu obra, la introducción y los capítulos principales formateados como un libro profesional listo para lectores globales.';

  const portadaFondo =
    portadaPreview ||
    'https://unsplash.com';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-600 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> Vista Previa Editorial
        </div>
        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          80% Royalty
        </span>
      </div>

      {/* Selector de 3 Modos de Visualización */}
      <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
        <button
          type="button"
          onClick={() => setModo('portada')}
          className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition ${
            modo === 'portada'
              ? 'bg-[#0B192C] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          Portada
        </button>

        <button
          type="button"
          onClick={() => setModo('libro')}
          className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition ${
            modo === 'libro'
              ? 'bg-[#0B192C] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Hojas Libro
        </button>

        <button
          type="button"
          onClick={() => setModo('word')}
          className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition ${
            modo === 'word'
              ? 'bg-[#0B192C] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Página Word
        </button>
      </div>
      {/* MODO 1: PORTADA CON TÍTULO Y AUTOR SUPERPUESTOS */}
      {modo === 'portada' && (
        <div className="space-y-3">
                    <div className="relative aspect-[2/3] w-full max-w-[260px] mx-auto rounded-xl overflow-hidden shadow-xl border border-slate-200 bg-[#0B192C]">
            <img
              src={portadaFondo}
              alt="Portada del libro"
              className={`w-full h-full object-cover ${portadaPreview ? 'opacity-100' : 'opacity-85'}`}
            />
            {/* Solo muestra textos superpuestos si el autor aún no ha subido/generado portada */}
            {!portadaPreview && (
               <div
          className="absolute inset-0 flex flex-col justify-between p-5"
          style={{
            background: `linear-gradient(to bottom, rgba(11,25,44,${0.55 + (contrasteFondo || 0) / 200}), rgba(0,0,0,${0.15 + (contrasteFondo || 0) / 200}), rgba(11,25,44,${0.75 + (contrasteFondo || 0) / 200}))`,
            color: colorTextoHex || '#FFFFFF',
          }}
        >
          <div>
            <span className="inline-block bg-amber-500 text-[#0B192C] text-[9px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded">
              {idiomaObra}
            </span>
            <p
              className="text-[10px] uppercase tracking-widest font-bold mt-2"
              style={{ color: acentoTextoHex || '#FBBF24' }}
            >
              {subcategoria}
            </p>
            <h3 className="text-lg font-serif font-extrabold leading-snug mt-1.5 drop-shadow">
              {tituloMostrar}
            </h3>
          </div>

          <div className="border-t border-white/25 pt-3">
            <p className="text-[10px] uppercase tracking-wider opacity-80">Escrito por</p>
            <p
              className="text-xs font-bold tracking-wide uppercase mt-0.5"
              style={{ color: acentoTextoHex || '#FBBF24' }}
            >
              {autorMostrar}
            </p>
            <p className="text-[9px] opacity-75 mt-2 tracking-widest uppercase">
              VellumHub Press
            </p>
          </div>
        </div>
        )}
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-amber-600">
                {categoria} • {subcategoria}
              </p>
              <p className="text-lg font-extrabold text-[#0B192C]">
                ${Number(precioUSD || 0).toFixed(2)} USD
              </p>
            </div>
            <span className="text-[11px] text-slate-500">Vista en catálogo</span>
          </div>
        </div>
      )}

      {/* MODO 2: HOJAS INTERIORES DE VISTA PREVIA (ESTILO LIBRO IMPRESO) */}
      {modo === 'libro' && (
        <div className="space-y-3">
          <div className="aspect-[2/3] w-full max-w-[270px] mx-auto bg-[#FAF6EE] text-[#2C241E] rounded-r-xl rounded-l-sm border border-[#E2D7C5] shadow-md p-6 flex flex-col justify-between font-serif relative">
            {/* Efecto de lomo del libro */}
            <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/15 to-transparent" />

            {paginaLibro === 1 ? (
              <div className="my-auto text-center space-y-4 px-2">
                <p className="text-[9px] uppercase tracking-[0.2em] text-amber-800 font-sans font-bold">
                  {categoria}
                </p>
                <h4 className="text-base font-extrabold leading-snug text-[#0B192C]">
                  {tituloMostrar}
                </h4>
                <div className="w-10 h-0.5 bg-amber-600 mx-auto" />
                <p className="text-xs italic text-slate-700">Por {autorMostrar}</p>
                <p className="text-[10px] text-slate-500 font-sans pt-6">
                  Edición Digital Internacional
                  <br />
                  vellumhubooks.com
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 overflow-hidden">
                <p className="text-[9px] uppercase tracking-widest text-slate-400 text-center border-b border-[#E2D7C5] pb-1 font-sans">
                  {tituloMostrar.slice(0, 32)}
                </p>
                <h5 className="text-xs font-bold text-[#0B192C] pt-1">
                  Sinopsis e Introducción
                </h5>
                <p className="text-[11px] leading-relaxed text-justify indent-4 line-clamp-[12]">
                  {sinopsisMostrar}
                </p>
              </div>
            )}

            <div className="text-center text-[10px] text-slate-400 font-sans pt-2 border-t border-[#E2D7C5]/60">
              — {paginaLibro} —
            </div>
          </div>

          {/* Controles de paginación */}
          <div className="flex items-center justify-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setPaginaLibro(1)}
              disabled={paginaLibro === 1}
              className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-100"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-bold text-slate-700">
              Hoja {paginaLibro} de 2 ({paginaLibro === 1 ? 'Portadilla' : 'Interior'})
            </span>
            <button
              type="button"
              onClick={() => setPaginaLibro(2)}
              disabled={paginaLibro === 2}
              className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-100"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* MODO 3: FORMATO DE UNA PÁGINA WORD NORMAL (HOJA A4 ESTÁNDAR) */}
      {modo === 'word' && (
        <div className="space-y-2">
          <div className="w-full max-w-[270px] mx-auto aspect-[210/297] bg-white text-slate-900 border border-slate-300 shadow-md p-6 flex flex-col justify-between font-sans">
            <div className="space-y-2.5">
              {/* Encabezado estilo documento Word */}
              <div className="flex justify-between items-center text-[8px] text-slate-400 border-b border-slate-200 pb-1">
                <span>{autorMostrar}</span>
                <span>Documento A4</span>
              </div>

              <h4 className="text-xs font-bold text-slate-900 pt-1">{tituloMostrar}</h4>
              <p className="text-[10px] text-slate-500">
                Autor: <strong className="text-slate-700">{autorMostrar}</strong> | Idioma:{' '}
                {idiomaObra}
              </p>

              <div className="pt-1 space-y-1.5 text-[10px] leading-[1.45] text-slate-800 text-justify">
                <p className="font-bold text-[10px] text-slate-900">1. Resumen Ejecutivo</p>
                <p className="line-clamp-[11]">{sinopsisMostrar}</p>
              </div>
            </div>

            {/* Pie de página estilo Word */}
            <div className="flex justify-between items-center text-[8px] text-slate-400 border-t border-slate-200 pt-1">
              <span>vellumhubooks.com</span>
              <span>Página 1 de 1</span>
            </div>
          </div>
          <p className="text-[11px] text-center text-slate-500">
            Maquetación estándar A4 (Márgenes 2.5 cm • Interlineado 1.5)
          </p>
        </div>
      )}
    </div>
  );
}
