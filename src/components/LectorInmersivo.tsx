'use client';

import React, { useState, useRef } from 'react';
import { Quote } from 'lucide-react';
import TarjetaCitaModal from './TarjetaCitaModal';
import { Award } from 'lucide-react';
import MentorCertificadoModal from './MentorCertificadoModal';
import ChatContextualLibro from './ChatContextualLibro';
import { supabase } from '@/lib/supabase';
import ClubLecturaForoModal from './ClubLecturaForoModal';
import {
  X,
  Type,
  Sun,
  Moon,
  BookOpen,
  Minus,
  Plus,
  Headphones,
  Bookmark,
} from 'lucide-react';
import NarradorLibro from './NarradorLibro';
import { Idioma } from '@/data/libros';

interface LectorInmersivoProps {
  titulo: string;
  autor: string;
  contenido: string;
  idioma?: Idioma;
  identificadorLector?: string;
  onCerrar: () => void;
}

type TemaLectura = 'dia' | 'sepia' | 'noche';
type TipoFuente = 'serif' | 'sans' | 'mono';

export default function LectorInmersivo({
  titulo,
  autor,
  contenido,
  idioma = 'es',
  identificadorLector = 'Lector Verificado VellumHub',
  onCerrar,
}: LectorInmersivoProps) {
  const [tema, setTema] = useState<TemaLectura>('sepia');
  const [fuente, setFuente] = useState<TipoFuente>('serif');
  const [tamanoLetra, setTamanoLetra] = useState<number>(18);
  const [mostrarAudio, setMostrarAudio] = useState<boolean>(false);
  const [progreso, setProgreso] = useState<number>(0);
  const [marcadorGuardado, setMarcadorGuardado] = useState<boolean>(false);
  const [textoSeleccionado, setTextoSeleccionado] = useState<string>('');
const [citaParaTarjeta, setCitaParaTarjeta] = useState<string | null>(null);
const [abrirMentor, setAbrirMentor] = useState<boolean>(false);
const [abrirClub, setAbrirClub] = useState<boolean>(false);
  const contenedorRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = contenedorRef.current;
    if (!el) return;
    const totalScroll = el.scrollHeight - el.clientHeight;
    if (totalScroll <= 0) {
      setProgreso(100);
      return;
    }
    const porcentaje = Math.min(100, Math.round((el.scrollTop / totalScroll) * 100));
    setProgreso(porcentaje);
  };

  const estilosTema: Record<TemaLectura, { fondo: string; texto: string; barra: string }> = {
    dia: {
      fondo: 'bg-white',
      texto: 'text-slate-900',
      barra: 'bg-slate-100 border-slate-200 text-slate-800',
    },
    sepia: {
      fondo: 'bg-[#F8F1E3]',
      texto: 'text-[#3B2F2F]',
      barra: 'bg-[#EFE4CE] border-[#DFD1B5] text-[#3B2F2F]',
    },
    noche: {
      fondo: 'bg-[#0F172A]',
      texto: 'text-slate-200',
      barra: 'bg-[#1E293B] border-slate-700 text-slate-200',
    },
  };

  const claseFuente: Record<TipoFuente, string> = {
    serif: 'font-serif',
    sans: 'font-sans',
    mono: 'font-mono',
  };

    const parrafos = contenido
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const indiceAproximado = Math.floor((progreso / 100) * contenido.length);
  const contextoCercano = contenido.slice(
    Math.max(0, indiceAproximado - 2000),
    Math.min(contenido.length, indiceAproximado + 4000)
  );
  const PARRAFOS_POR_SECCION = 25;
  const [idiomaLectura, setIdiomaLectura] = useState<'Original' | 'Español' | 'Inglés' | 'Portugués'>('Original');
  const [traduciendoBloque, setTraduciendoBloque] = useState(false);
  const [seccionTraduccion, setSeccionTraduccion] = useState(0);
  const [cacheTraducciones, setCacheTraducciones] = useState<Record<string, string>>({});

  const totalSecciones = Math.max(1, Math.ceil(parrafos.length / PARRAFOS_POR_SECCION));

  const traducirSeccion = async (
    nuevoIdioma: 'Original' | 'Español' | 'Inglés' | 'Portugués',
    indiceSeccion: number
  ) => {
    setIdiomaLectura(nuevoIdioma);
    setSeccionTraduccion(indiceSeccion);
    if (nuevoIdioma === 'Original') return;

    const claveCache = `${nuevoIdioma}-seccion-${indiceSeccion}`;
    if (cacheTraducciones[claveCache]) return;

    const inicio = indiceSeccion * PARRAFOS_POR_SECCION;
    const fragmentoAEnviar = parrafos.slice(inicio, inicio + PARRAFOS_POR_SECCION).join('\n\n');
    if (!fragmentoAEnviar.trim()) return;

    setTraduciendoBloque(true);
    try {
      const res = await fetch('/api/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'traducir_bloque_lector',
          libro: {
            tituloLibro: titulo,
            textoBloque: fragmentoAEnviar,
            idiomaDestino: nuevoIdioma,
          },
        }),
      });
      const data = await res.json();
      if (data.respuesta) {
        setCacheTraducciones((prev) => ({
          ...prev,
          [claveCache]: data.respuesta,
        }));
      }
    } catch (e) {
      console.error('Error traduciendo sección:', e);
    } finally {
      setTraduciendoBloque(false);
    }
  };
    const manejarCopiadoProtegido = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const seleccion = window.getSelection()?.toString() || '';
    if (seleccion.length > 80) {
      e.preventDefault();
      const sello = `\n\n[Copia con licencia personal de ${identificadorLector} • VellumHub (vellumhubooks.com) - Prohibida su redistribución]`;
      e.clipboardData.setData('text/plain', seleccion + sello);
    }
  };
    const inicioLecturaRef = useRef<number>(Date.now());

  const cerrarYRegistrarAnalitica = async () => {
    const segundosLeidos = Math.max(1, Math.round((Date.now() - inicioLecturaRef.current) / 1000));
    if (segundosLeidos >= 5 || progreso > 0) {
      await supabase.from('analiticas_lectura').insert({
        titulo_libro: titulo,
        autor_libro: autor,
        progreso_maximo: progreso,
        segundos_leidos: segundosLeidos,
        cita_subrayada: textoSeleccionado || null,
      });
    }
    onCerrar();
  };
    return (
    <div
      className={`fixed inset-0 z-[60] flex flex-col ${estilosTema[tema].fondo} ${estilosTema[tema].texto} transition-colors duration-300`}
      onContextMenu={(e) => e.preventDefault()}
      onCopy={manejarCopiadoProtegido}
      onMouseUp={() => {
        const sel = window.getSelection()?.toString().trim() || '';
        setTextoSeleccionado(sel.length > 10 ? sel : '');
      }}
      onTouchEnd={() => {
        const sel = window.getSelection()?.toString().trim() || '';
        setTextoSeleccionado(sel.length > 10 ? sel : '');
      }}
    >
      {/* Marca de agua forense invisible por sesión */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[65] overflow-hidden select-none opacity-[0.025] flex flex-wrap gap-16 p-8 rotate-[-18deg] scale-125"
      >
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i} className="text-xs font-mono whitespace-nowrap">
            {identificadorLector} • VELLUMHUB PROTECTED
          </span>
        ))}
      </div>
      {/* Barra Superior de Herramientas */}
      <header
        className={`px-4 sm:px-8 py-3 border-b ${estilosTema[tema].barra} flex flex-wrap items-center justify-between gap-3 shadow-xs`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <BookOpen className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="truncate">
            <h2 className="text-sm font-extrabold truncate">{titulo}</h2>
            <p className="text-[11px] opacity-75 truncate">{autor}</p>
          </div>
        </div>

        {/* Controles Tipográficos y de Tema */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Selector de Tipografía */}
          <div className="flex items-center rounded-lg border border-current/20 overflow-hidden text-xs">
            <span className="px-2 opacity-60 hidden sm:inline">
              <Type className="w-3.5 h-3.5" />
            </span>
            {(
              [
                { id: 'serif', label: 'Editorial' },
                { id: 'sans', label: 'Moderna' },
                { id: 'mono', label: 'Técnica' },
              ] as { id: TipoFuente; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFuente(f.id)}
                className={`px-2.5 py-1.5 font-semibold transition ${
                  fuente === f.id ? 'bg-amber-500 text-[#0B192C]' : 'hover:bg-black/5'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Control de Tamaño de Letra */}
          <div className="flex items-center gap-1 rounded-lg border border-current/20 px-2 py-1">
            <button
              type="button"
              onClick={() => setTamanoLetra((prev) => Math.max(14, prev - 2))}
              className="p-1 hover:opacity-70"
              title="Reducir letra"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold w-7 text-center">{tamanoLetra}</span>
            <button
              type="button"
              onClick={() => setTamanoLetra((prev) => Math.min(28, prev + 2))}
              className="p-1 hover:opacity-70"
              title="Aumentar letra"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Selector de Tema (Día / Sepia / Noche) */}
          <div className="flex items-center gap-1 rounded-lg border border-current/20 p-1">
            <button
              type="button"
              onClick={() => setTema('dia')}
              className={`p-1.5 rounded-md transition ${
                tema === 'dia' ? 'bg-amber-500 text-[#0B192C]' : 'opacity-70 hover:opacity-100'
              }`}
              title="Modo Día"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTema('sepia')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition ${
                tema === 'sepia' ? 'bg-amber-500 text-[#0B192C]' : 'opacity-70 hover:opacity-100'
              }`}
              title="Modo Sepia"
            >
              Sepia
            </button>
            <button
              type="button"
              onClick={() => setTema('noche')}
              className={`p-1.5 rounded-md transition ${
                tema === 'noche' ? 'bg-amber-500 text-[#0B192C]' : 'opacity-70 hover:opacity-100'
              }`}
              title="Modo Noche"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Botón Alternar Narrador de Voz */}
          <button
            type="button"
            onClick={() => setMostrarAudio(!mostrarAudio)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              mostrarAudio
                ? 'bg-amber-500 text-[#0B192C]'
                : 'border border-current/20 hover:bg-black/5'
            }`}
          >
            <Headphones className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Narrador IA</span>
          </button>
          {/* Selector de Traducción por Secciones (~5 páginas) */}
          <select
            value={idiomaLectura}
            onChange={(e) => {
              const idiomaElegido = e.target.value as 'Original' | 'Español' | 'Inglés' | 'Portugués';
              const seccionActual = Math.min(
                totalSecciones - 1,
                Math.floor((progreso / 100) * totalSecciones)
              );
              traducirSeccion(idiomaElegido, seccionActual);
            }}
            disabled={traduciendoBloque}
            className="rounded-lg border border-current/20 bg-transparent px-2.5 py-1.5 text-xs font-bold focus:outline-none cursor-pointer"
            title="Traducir sección actual (~5 páginas) con IA"
          >
            <option value="Original" className="text-slate-900">🌐 Original</option>
            <option value="Español" className="text-slate-900">🇪🇸 Español</option>
            <option value="Inglés" className="text-slate-900">🇺🇸 English</option>
            <option value="Portugués" className="text-slate-900">🇧🇷 Português</option>
          </select>
          {/* Marcador */}
          <button
            type="button"
            onClick={() => {
              localStorage.setItem(`vellum_progreso_${titulo}`, String(progreso));
              setMarcadorGuardado(true);
              setTimeout(() => setMarcadorGuardado(false), 2000);
            }}
            className="p-2 rounded-lg border border-current/20 hover:bg-black/5 transition"
            title="Guardar marcador"
          >
            <Bookmark
              className={`w-4 h-4 ${marcadorGuardado ? 'fill-amber-500 text-amber-500' : ''}`}
            />
          </button>

          {/* Cerrar Lector */}
            <button
    type="button"
    onClick={cerrarYRegistrarAnalitica}
    className="p-2 rounded-lg bg-red-500/15 text-red-600 hover:bg-red-500/25 transition"
    title="Cerrar lector"
  >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Barra de Progreso */}
      <div className="w-full h-1 bg-black/10">
        <div
          className="h-full bg-amber-500 transition-all duration-150"
          style={{ width: `${progreso}%` }}
        />
      </div>

      {/* Panel Flotante de Audiolibro si está activo */}
      {mostrarAudio && (
        <div className="max-w-2xl w-full mx-auto px-4 pt-4">
          <NarradorLibro titulo={titulo} autor={autor} texto={contenido} idioma={idioma} />
        </div>
      )}

      {/* Área Principal de Lectura */}
      <div
        ref={contenedorRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-5 sm:px-10 py-10"
      >
        <article
          style={{ fontSize: `${tamanoLetra}px`, lineHeight: 1.8 }}
          className={`max-w-2xl mx-auto ${claseFuente[fuente]} space-y-6`}
        >
          <div className="border-b border-current/15 pb-6 mb-8 text-center">
            <p className="text-xs uppercase tracking-widest opacity-60 font-sans">
              VellumHub Cloud Reader
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">{titulo}</h1>
            <p className="text-sm opacity-75 mt-1 font-sans">Por {autor}</p>
          </div>

                  {traduciendoBloque ? (
            <div className="py-16 text-center text-sm opacity-75 animate-pulse font-sans">
              Traduciendo sección {seccionTraduccion + 1} de {totalSecciones} al {idiomaLectura} con IA...
            </div>
          ) : idiomaLectura !== 'Original' ? (
            (() => {
              const textoTraducido = cacheTraducciones[`${idiomaLectura}-seccion-${seccionTraduccion}`];
              const inicio = seccionTraduccion * PARRAFOS_POR_SECCION;
              const parrafosMostrar = textoTraducido
                ? textoTraducido.split(/\n+/)
                : parrafos.slice(inicio, inicio + PARRAFOS_POR_SECCION);

              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-500/15 px-3 py-2 text-xs font-sans text-amber-600 dark:text-amber-400">
                    <span>
                      Traducción IA ({idiomaLectura}) • Bloque {seccionTraduccion + 1} de {totalSecciones} (~5 págs.)
                    </span>
                    <button
                      type="button"
                      onClick={() => traducirSeccion('Original', seccionTraduccion)}
                      className="font-bold underline"
                    >
                      Ver original
                    </button>
                  </div>

                  {parrafosMostrar.map((parrafo, idx) => (
                    <p key={idx} className="text-justify">
                      {parrafo}
                    </p>
                  ))}

                  <div className="flex items-center justify-between border-t border-current/15 pt-6 text-xs font-sans">
                    <button
                      type="button"
                      disabled={seccionTraduccion === 0}
                      onClick={() => traducirSeccion(idiomaLectura, seccionTraduccion - 1)}
                      className="rounded-lg border border-current/20 px-4 py-2 font-semibold disabled:opacity-40 hover:bg-black/5"
                    >
                      ← Bloque anterior
                    </button>
                    <span className="opacity-70">
                      Sección {seccionTraduccion + 1} / {totalSecciones}
                    </span>
                    <button
                      type="button"
                      disabled={seccionTraduccion >= totalSecciones - 1}
                      onClick={() => traducirSeccion(idiomaLectura, seccionTraduccion + 1)}
                      className="rounded-lg bg-amber-500 px-4 py-2 font-bold text-[#0B192C] disabled:opacity-40 hover:bg-amber-400"
                    >
                      Siguiente bloque (~5 págs.) →
                    </button>
                  </div>
                </>
              );
            })()
          ) : (
            parrafos.map((parrafo, idx) => (
              <p key={idx} className="text-justify">
                {parrafo}
              </p>
            ))
          )}

          <div className="pt-10 pb-6 text-center text-xs opacity-60 font-sans">
            — Fin del fragmento disponible • Progreso: {progreso}% —
                 <div className="mt-4">
           <button
             type="button"
             onClick={() => setAbrirMentor(true)}
             className="inline-flex items-center gap-2 bg-[#0B192C] hover:bg-slate-800 text-amber-400 font-extrabold text-xs px-5 py-3 rounded-xl shadow-md transition"
           >
             <Award className="w-4 h-4" />
             Evaluación Mentor IA y Certificado de Lectura
           </button>
           <button
  type="button"
  onClick={() => setAbrirClub(true)}
  className="inline-flex items-center gap-2 bg-[#0B192C] hover:bg-slate-800 text-amber-400 font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition"
>
  💬 Club de Lectura y Foro
</button>
         </div>
          </div>
             </article>
   </div>
            {abrirMentor && (
        <MentorCertificadoModal
          titulo={titulo}
          autor={autor}
          contenido={contenido}
          idioma={idioma}
          onCerrar={() => setAbrirMentor(false)}
        />
      )}

      {abrirClub && (
        <ClubLecturaForoModal
          tituloLibro={titulo}
          autorLibro={autor}
          onCerrar={() => setAbrirClub(false)}
        />
      )}
                  {textoSeleccionado && !citaParaTarjeta && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <button
            type="button"
            onClick={() => {
              setCitaParaTarjeta(textoSeleccionado);
              setTextoSeleccionado('');
            }}
            className="bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold text-xs sm:text-sm px-5 py-3 rounded-full shadow-2xl border-2 border-[#0B192C] flex items-center gap-2 transition transform hover:scale-105"
          >
            <Quote className="w-4 h-4 fill-current" />
            Crear Tarjeta Social con esta cita
          </button>
        </div>
      )}

      {citaParaTarjeta && (
        <TarjetaCitaModal
          cita={citaParaTarjeta}
          titulo={titulo}
          autor={autor}
          onCerrar={() => setCitaParaTarjeta(null)}
        />
      )}
            <ChatContextualLibro
        tituloLibro={titulo}
        autor={autor}
        textoPaginaActual={contextoCercano}
        textoSeleccionadoExterno={textoSeleccionado}
        onLimpiarSeleccion={() => setTextoSeleccionado('')}
      />
    </div>
  );
}
