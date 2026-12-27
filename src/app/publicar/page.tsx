'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AsistenteMarketingAutor from '@/components/AsistenteMarketingAutor';
import TraductorEditorialIA from '@/components/TraductorEditorialIA';
import VistaPreviaEditorial from '@/components/VistaPreviaEditorial';
import CalculadoraRegalias from '@/components/CalculadoraRegalias';
import GeneradorSeoAutor from '@/components/GeneradorSeoAutor';
import GeneradorPortadaIA from '@/components/GeneradorPortadaIA';
import {
  BookOpen,
  Upload,
  Image as ImageIcon,
  FileText,
  DollarSign,
  CheckCircle2,
  ArrowLeft,
  Globe,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { CATEGORIAS_AMAZON, Idioma, Libro } from '@/data/libros';
import { subirLibroASupabase } from '@/lib/supabase';

const TEXTOS_PUBLICAR: Record<
  Idioma,
  {
    back: string;
    title: string;
    subtitle: string;
    step1: string;
    bookTitle: string;
    bookTitlePh: string;
    authorName: string;
    authorNamePh: string;
    bookLang: string;
    category: string;
    subcategory: string;
    synopsis: string;
    synopsisPh: string;
    step2: string;
    uploadCover: string;
    coverHint: string;
    uploadManuscript: string;
    manuscriptHint: string;
    step3: string;
    priceLabel: string;
    royaltyCalc: string;
    publishBtn: string;
    publishingBtn: string;
    previewLabel: string;
    successTitle: string;
    successMsg: string;
    publishAnother: string;
  }
> = {
  es: {
    back: 'Volver al catálogo',
    title: 'Estudio de Autopublicación Global',
    subtitle: 'Publica tu obra en minutos y conserva el 80% de regalías en cada venta mundial.',
    step1: '1. Detalles y Categorización',
    bookTitle: 'Título del libro',
    bookTitlePh: 'Ej. Estrategia Industrial y Excelencia Operacional',
    authorName: 'Nombre del autor o seudónimo',
    authorNamePh: 'Ej. Manuel A. Ruiz',
    bookLang: 'Idioma de la obra',
    category: 'Categoría principal',
    subcategory: 'Subcategoría',
    synopsis: 'Sinopsis / Descripción comercial',
    synopsisPh: 'Describe de qué trata tu libro para atraer a lectores globales...',
    step2: '2. Portada y Manuscrito',
    uploadCover: 'Subir imagen de portada',
    coverHint: 'JPG o PNG (Recomendado: 1600 x 2560 px)',
    uploadManuscript: 'Subir archivo del libro',
    manuscriptHint: 'Formatos aceptados: PDF, EPUB o DOCX (Máx. 50 MB)',
    step3: '3. Precio y Regalías (80%)',
    priceLabel: 'Precio de venta (USD)',
    royaltyCalc: 'Tu ganancia neta por cada venta (80%):',
    publishBtn: 'Publicar Libro Ahora',
    publishingBtn: 'Subiendo obra a VellumHub...',
    previewLabel: 'Vista previa en tienda',
    successTitle: '¡Tu libro ya está publicado en la nube!',
    successMsg: 'Tu obra se guardó en la base de datos y ya está disponible en el catálogo global.',
    publishAnother: 'Publicar otro libro',
  },
  en: {
    back: 'Back to catalog',
    title: 'Global Self-Publishing Studio',
    subtitle: 'Publish your work in minutes and keep 80% royalties on every global sale.',
    step1: '1. Details & Categorization',
    bookTitle: 'Book Title',
    bookTitlePh: 'e.g. Industrial Strategy & Operational Excellence',
    authorName: 'Author Name or Pen Name',
    authorNamePh: 'e.g. Manuel A. Ruiz',
    bookLang: 'Book Language',
    category: 'Main Category',
    subcategory: 'Subcategory',
    synopsis: 'Synopsis / Book Description',
    synopsisPh: 'Describe what your book is about to attract global readers...',
    step2: '2. Cover & Manuscript',
    uploadCover: 'Upload Cover Image',
    coverHint: 'JPG or PNG (Recommended: 1600 x 2560 px)',
    uploadManuscript: 'Upload Book File',
    manuscriptHint: 'Accepted formats: PDF, EPUB, or DOCX (Max 50 MB)',
    step3: '3. Pricing & Royalties (80%)',
    priceLabel: 'List Price (USD)',
    royaltyCalc: 'Your net earnings per sale (80%):',
    publishBtn: 'Publish Book Now',
    publishingBtn: 'Uploading to VellumHub...',
    previewLabel: 'Storefront Live Preview',
    successTitle: 'Your book is now live!',
    successMsg: 'Your work has been saved and is now available in the global catalog.',
    publishAnother: 'Publish another book',
  },
  pt: {
    back: 'Voltar ao catálogo',
    title: 'Estúdio de Autopublicação Global',
    subtitle: 'Publique sua obra em minutos e fique com 80% de royalties em cada venda mundial.',
    step1: '1. Detalhes e Categorização',
    bookTitle: 'Título do livro',
    bookTitlePh: 'Ex. Estratégia Industrial e Excelência Operacional',
    authorName: 'Nome do autor ou pseudônimo',
    authorNamePh: 'Ex. Manuel A. Ruiz',
    bookLang: 'Idioma da obra',
    category: 'Categoria principal',
    subcategory: 'Subcategoria',
    synopsis: 'Sinopse / Descrição comercial',
    synopsisPh: 'Descreva sobre o que é o seu livro para atrair leitores globais...',
    step2: '2. Capa e Manuscrito',
    uploadCover: 'Enviar imagem da capa',
    coverHint: 'JPG ou PNG (Recomendado: 1600 x 2560 px)',
    uploadManuscript: 'Enviar arquivo do livro',
    manuscriptHint: 'Formatos aceitos: PDF, EPUB ou DOCX (Máx. 50 MB)',
    step3: '3. Preço e Royalties (80%)',
    priceLabel: 'Preço de venda (USD)',
    royaltyCalc: 'Seu ganho líquido por venda (80%):',
    publishBtn: 'Publicar Livro Agora',
    publishingBtn: 'Enviando obra para o VellumHub...',
    previewLabel: 'Prévia na loja',
    successTitle: 'Seu livro já está publicado!',
    successMsg: 'Sua obra foi salva no banco de dados e já está no catálogo global.',
    publishAnother: 'Publicar outro livro',
  },
};
export default function PublicarLibroPage() {
  const [idioma, setIdioma] = useState<Idioma>('es');
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [idiomaObra, setIdiomaObra] = useState<'Español' | 'Inglés' | 'Portugués'>('Español');
  const [categoria, setCategoria] = useState<Libro['categoriaPrincipal']>('Técnicos y Académicos');
  const [subcategoria, setSubcategoria] = useState<string>(
    CATEGORIAS_AMAZON['Técnicos y Académicos'].subcategorias[0]
  );
  const [sinopsis, setSinopsis] = useState('');
  const [precioUSD, setPrecioUSD] = useState<string>('14.99');
  const [impresionDisponible, setImpresionDisponible] = useState(false);
const [precioImpresoUSD, setPrecioImpresoUSD] = useState('24.90');
  const [portadaFile, setPortadaFile] = useState<File | null>(null);
  const [portadaPreview, setPortadaPreview] = useState<string | null>(null);
  const [manuscritoFile, setManuscritoFile] = useState<File | null>(null);
  const [archivoNombre, setArchivoNombre] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [publicado, setPublicado] = useState(false);

  const t = TEXTOS_PUBLICAR[idioma];

  const handleCategoriaChange = (nuevaCat: Libro['categoriaPrincipal']) => {
    setCategoria(nuevaCat);
    setSubcategoria(CATEGORIAS_AMAZON[nuevaCat].subcategorias[0]);
  };

  const handlePortadaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPortadaFile(file);
      setPortadaPreview(URL.createObjectURL(file));
    }
  };
  const [aceptoAutoria, setAceptoAutoria] = useState(false);
  const [aceptoLicencia, setAceptoLicencia] = useState(false);
  const [aceptoPoliticas, setAceptoPoliticas] = useState(false);

  const cumpleRequisitosLegales = aceptoAutoria && aceptoLicencia && aceptoPoliticas;
    const handleArchivoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxMB = 250;
    if (file.size > maxMB * 1024 * 1024) {
      alert(`El archivo supera el límite máximo permitido de ${maxMB} MB. Comprímelo e intenta nuevamente.`);
      e.target.value = '';
      setManuscritoFile(null);
      setArchivoNombre('');
      return;    }

    setManuscritoFile(file);
    const tamanoMB = (file.size / (1024 * 1024)).toFixed(1);
    setArchivoNombre(`${file.name} (${tamanoMB} MB)`);
  };

    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cumpleRequisitosLegales) {
      setErrorMsg('Debes aceptar la Declaración de Autoría, el Contrato de Licencia y las Políticas de VellumHub antes de publicar.');
      return;
    }
    setCargando(true);
    setErrorMsg(null);

    try {
      await subirLibroASupabase({
        titulo,
        autor,
        categoria,
        subcategoria,
        idiomaObra,
        sinopsis,
       precioUSD: parseFloat(precioUSD) || 0,
impresionDisponible,
precioImpresoUSD: impresionDisponible ? parseFloat(precioImpresoUSD) || 24.90 : null,
portadaFile,
manuscritoFile,
      });
       // Notificar automáticamente a los seguidores del autor
      fetch('/api/notificar-seguidores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreAutor: autor,
          tituloLibro: titulo,
          sinopsis: sinopsis,
          precioUsd: parseFloat(precioUSD) || 0,
        }),
      }).catch((err) => console.error('Aviso seguidores en segundo plano:', err));
      setPublicado(true);
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : 'Error al subir el libro a Supabase';
      setErrorMsg(mensaje);
    } finally {
      setCargando(false);
    }
  };

  const gananciaNeta = ((parseFloat(precioUSD) || 0) * 0.8).toFixed(2);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="sticky top-0 z-40 bg-[#0B192C] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-amber-400 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.back}
            </Link>
            <div className="h-5 w-px bg-slate-700" />
            <div className="flex items-center gap-2">
              <div className="bg-amber-500 text-[#0B192C] p-1 rounded-md">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold">
                Vellum<span className="text-amber-400">Hub</span>
              </span>
            </div>
          </div>

          <div className="flex items-center bg-slate-800/80 rounded-lg p-1 border border-slate-700">
            <Globe className="w-4 h-4 text-slate-400 ml-2 mr-1" />
            {(['es', 'en', 'pt'] as Idioma[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setIdioma(lang)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md uppercase transition ${
                  idioma === lang
                    ? 'bg-amber-500 text-[#0B192C]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-[#0B192C]">{t.title}</h1>
          <p className="text-slate-600 mt-1">{t.subtitle}</p>
        </div>

        {publicado ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center max-w-2xl mx-auto shadow-sm">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">{t.successTitle}</h2>
            <p className="text-slate-600 mt-2">{t.successMsg}</p>
            <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm text-left space-y-1">
              <p><strong>Título:</strong> {titulo}</p>
              <p><strong>Autor:</strong> {autor}</p>
              <p><strong>Categoría:</strong> {categoria} / {subcategoria}</p>
              <p><strong>Precio:</strong> ${parseFloat(precioUSD || '0').toFixed(2)} USD</p>
            </div>
            <div className="mt-8 flex justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setPublicado(false);
                  setTitulo('');
                  setSinopsis('');
                  setPortadaFile(null);
                  setPortadaPreview(null);
                  setManuscritoFile(null);
                  setArchivoNombre(null);
                }}
                className="px-5 py-2.5 rounded-xl border border-slate-300 font-semibold text-sm hover:bg-slate-100 transition"
              >
                {t.publishAnother}
              </button>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-xl bg-[#0B192C] text-white font-semibold text-sm hover:bg-slate-800 transition"
              >
                {t.back}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  <strong>Error:</strong> {errorMsg}
                </div>
              )}

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-[#0B192C]">{t.step1}</h2>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    {t.bookTitle} *
                  </label>
                  <input
                    type="text"
                    required
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder={t.bookTitlePh}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0B192C] focus:outline-none text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      {t.authorName} *
                    </label>
                    <input
                      type="text"
                      required
                      value={autor}
                      onChange={(e) => setAutor(e.target.value)}
                      placeholder={t.authorNamePh}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0B192C] focus:outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      {t.bookLang}
                    </label>
                    <select
                      value={idiomaObra}
                      onChange={(e) =>
                        setIdiomaObra(e.target.value as 'Español' | 'Inglés' | 'Portugués')
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
                    >
                      <option value="Español">Español</option>
                      <option value="Inglés">English</option>
                      <option value="Portugués">Português</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      {t.category}
                    </label>
                    <select
                      value={categoria}
                      onChange={(e) =>
                        handleCategoriaChange(e.target.value as Libro['categoriaPrincipal'])
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
                    >
                      {(Object.keys(CATEGORIAS_AMAZON) as Libro['categoriaPrincipal'][]).map(
                        (catKey) => (
                          <option key={catKey} value={catKey}>
                            {CATEGORIAS_AMAZON[catKey].label[idioma]}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      {t.subcategory}
                    </label>
                    <select
                      value={subcategoria}
                      onChange={(e) => setSubcategoria(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
                    >
                      {CATEGORIAS_AMAZON[categoria].subcategorias.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    {t.synopsis} *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={sinopsis}
                    onChange={(e) => setSinopsis(e.target.value)}
                    placeholder={t.synopsisPh}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0B192C] focus:outline-none text-sm"
                  />
                </div>
              </div>
                            <AsistenteMarketingAutor
                  titulo={titulo}
                  autor={autor}
                  categoria={categoria}
                  subcategoria={subcategoria}
                  idiomaObra={idiomaObra}
                  sinopsisActual={sinopsis}
                  idiomaUI={idioma}
                  onAplicarSinopsis={(nueva) => setSinopsis(nueva)}
                />

                <TraductorEditorialIA
                  titulo={titulo}
                  sinopsis={sinopsis}
                  capitulo=""
                  idiomaActual={idiomaObra}
                  onAplicarTraduccion={({ titulo: tNuevo, sinopsis: sNueva, nuevoIdioma }) => {
                    setTitulo(tNuevo);
                    setSinopsis(sNueva);
                    setIdiomaObra(nuevoIdioma as 'Español' | 'Inglés' | 'Portugués');
                  }}
                />

                <GeneradorSeoAutor
                  titulo={titulo}
                  autor={autor}
                  categoria={categoria}
                  subcategoria={subcategoria}
                  idiomaObra={idiomaObra}
                  sinopsis={sinopsis}
                  idiomaUI={idioma}
                />
             <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-[#0B192C]">{t.step2}</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="border-2 border-dashed border-slate-300 hover:border-amber-500 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50/50">
                    <ImageIcon className="w-8 h-8 text-[#0B192C] mb-2" />
                    <span className="text-sm font-bold text-slate-800">{t.uploadCover}</span>
                    <span className="text-xs text-slate-500 mt-1">{t.coverHint}</span>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handlePortadaChange}
                      className="hidden"
                    />

                  </label>

                  <label className="border-2 border-dashed border-slate-300 hover:border-amber-500 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50/50">
                    <FileText className="w-8 h-8 text-[#0B192C] mb-2" />
                    <span className="text-sm font-bold text-slate-800">
                      {archivoNombre || t.uploadManuscript}
                    </span>
<span className="text-xs text-slate-500 mt-1">{t.manuscriptHint}</span>
                    <input
                      type="file"
                      accept=".pdf,.epub,.docx"
                      onChange={handleArchivoChange}
                      className="hidden"
                    />
                  </label>
                            <GeneradorPortadaIA
            titulo={titulo}
            autor={autor}
            categoria={categoria}
            sinopsis={sinopsis}
            onPortadaGenerada={(archivo, previewUrl) => {
              setPortadaFile(archivo);
              setPortadaPreview(previewUrl);
            }}
          />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-[#0B192C]">{t.step3}</h2>

                          <CalculadoraRegalias
             categoria={categoria}
             precioUSD={precioUSD}
             onCambiarPrecioUSD={(nuevo) => setPrecioUSD(nuevo)}
           />
                     {/* OPCIÓN DE IMPRESIÓN BAJO DEMANDA (TAPA BLANDA) */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Edición Impresa Bajo Demanda (Tapa Blanda)
                </h4>
                <p className="text-xs text-slate-500">
                  Permite que los lectores soliciten tu libro impreso en papel con envío a domicilio
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={impresionDisponible}
                  onChange={(e) => setImpresionDisponible(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
              </label>
            </div>

            {impresionDisponible && (
              <div className="mt-4 bg-amber-50/70 border border-amber-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Precio Edición Impresa (USD)
                  </label>
                  <input
                    type="number"
                    step="0.50"
                    min="12"
                    value={precioImpresoUSD}
                    onChange={(e) => setPrecioImpresoUSD(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="text-xs text-slate-700 space-y-1">
                  <p>
                    Costo base de impresión estimado: <strong>$8.50 USD</strong>
                  </p>
                  <p className="text-emerald-700 font-bold text-sm">
                    Tu regalía neta por ejemplar: $
                    {Math.max(0, (parseFloat(precioImpresoUSD) || 0) - 8.5).toFixed(2)} USD
                  </p>
                </div>
              </div>
            )}
          </div>
          </div>
                      {/* Candado Legal Obligatorio */}
            <div className="rounded-2xl border border-amber-500/40 bg-amber-50/70 p-5 space-y-3 text-xs text-slate-700">
              <div className="flex items-center justify-between">
                <span className="font-extrabold uppercase tracking-wider text-[#0B192C]">
                  🛡️ Acuerdo Legal y Protección de Derechos (Obligatorio)
                </span>
                <span className="text-[11px] font-mono text-slate-500">Contrato v1.0-2026</span>
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aceptoAutoria}
                  onChange={(e) => setAceptoAutoria(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B192C] focus:ring-[#0B192C]"
                />
                <span>
                  <strong>Declaración de Autoría:</strong> Declaro bajo juramento que soy el autor legítimo o titular de los derechos de esta obra y que no infringe propiedad intelectual de terceros.{' '}
                  <a href="/legal?tab=autoria" target="_blank" rel="noreferrer" className="font-bold text-amber-700 underline">
                    Leer declaración
                  </a>
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aceptoLicencia}
                  onChange={(e) => setAceptoLicencia(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B192C] focus:ring-[#0B192C]"
                />
                <span>
                  <strong>Licencia de Distribución (80% Regalías):</strong> Conservo el 100% de mis derechos de autor y concedo a VellumHub una licencia no exclusiva y revocable de distribución digital.{' '}
                  <a href="/legal?tab=contrato" target="_blank" rel="noreferrer" className="font-bold text-amber-700 underline">
                    Leer contrato
                  </a>
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aceptoPoliticas}
                  onChange={(e) => setAceptoPoliticas(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B192C] focus:ring-[#0B192C]"
                />
                <span>
                  <strong>Reembolsos, Antipiratería e IA:</strong> Acepto la{' '}
                  <a href="/legal?tab=reembolsos" target="_blank" rel="noreferrer" className="font-bold text-amber-700 underline">
                    Política de Reembolsos
                  </a>
                  , las{' '}
                  <a href="/legal?tab=antipirateria" target="_blank" rel="noreferrer" className="font-bold text-amber-700 underline">
                    Reglas Antipiratería
                  </a>{' '}
                  y autorizo el uso técnico de la obra en las herramientas de lectura e IA de la plataforma.
                </span>
              </label>
            </div>
              <button
                type="submit"
                disabled={cargando}
                className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#0B192C] font-extrabold py-4 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-base"
              >
                {cargando ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {t.publishingBtn}
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    {t.publishBtn}
                  </>
                )}
              </button>
            </form>

          <div className="sticky top-24">
            <VistaPreviaEditorial
              titulo={titulo}
              autor={autor}
              categoria={categoria}
              subcategoria={subcategoria}
              idiomaObra={idiomaObra}
              sinopsis={sinopsis}
                          precioUSD={precioUSD}
            portadaPreview={portadaPreview}
          />
        </div>
      </div>
    )}
  </main>
</div>
  );
}

