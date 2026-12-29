'use client';
import AsistenteIA from '@/components/AsistenteIA';
import { Volume2, Square, Sparkles as SparklesIcon } from 'lucide-react';
import NarradorLibro from '@/components/NarradorLibro';
import LectorInmersivo from '@/components/LectorInmersivo';
import ChatConLibro from '@/components/ChatConLibro';
import ResenasLibro from '@/components/ResenasLibro';
import React, { useState, useMemo, useEffect } from 'react';
import PodcastLibroIA from '@/components/PodcastLibroIA';
import LectorMuestraGratis from '@/components/LectorMuestraGratis';
import VitrinaCrowdfundingEditorial from '@/components/VitrinaCrowdfundingEditorial';
import {
  BookOpen,
  Search,
  Globe,
  Feather,
  Star,
  Sparkles,
  CheckCircle2,
  X,
  ArrowRight,
  Layers,
  CreditCard,
  Smartphone,
  Loader2,
} from 'lucide-react';
import {
  LIBROS_INICIALES,
  CATEGORIAS_AMAZON,
  Idioma,
  Libro,
} from '@/data/libros';
import { supabase } from '@/lib/supabase';

interface LibroConPortada extends Libro {
  portadaUrl?: string | null;
}

const TEXTOS: Record<
  Idioma,
  {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaPublish: string;
    ctaExplore: string;
    searchPlaceholder: string;
    allCategories: string;
    allLanguages: string;
    featuredTitle: string;
    royaltyBanner: string;
    royaltyDesc: string;
    previewBtn: string;
    buyBtn: string;
    reviews: string;
    noResults: string;
    modalSample: string;
    emailLabel: string;
    emailPh: string;
    payGlobalBtn: string;
    payLocalBtn: string;
    writersBtn: string;
adminBtn: string;
myPurchasesBtn: string;
  }
> = {
  es: {
    badge: 'Plataforma Global de Autopublicación • 80% Regalías',
    heroTitle: 'Publica tu libro sin fronteras. Llega a lectores de todo el mundo.',
    heroSubtitle:
      'Ficción, no ficción, manuales técnicos y todas las categorías globales en un solo lugar. Sube tu manuscrito en minutos y conserva el control total de tu obra.',
    ctaPublish: 'Publicar mi Libro Gratis',
    ctaExplore: 'Explorar Catálogo',
    searchPlaceholder: 'Buscar por título, autor o tema técnico...',
    allCategories: 'Todas las categorías',
    allLanguages: 'Todos los idiomas',
    featuredTitle: 'Catálogo Global Destacado',
    royaltyBanner: '¿Eres escritor, investigador o especialista?',
    royaltyDesc:
      'Publica gratis en español, inglés o portugués y gana hasta el 80% de regalías netas por cada venta mundial.',
    previewBtn: 'Vista previa',
    buyBtn: 'Comprar eBook',
    reviews: 'reseñas',
    noResults: 'No se encontraron libros con esos filtros.',
    modalSample: 'Fragmento de lectura gratuita (Capítulo 1)',
    emailLabel: 'Correo electrónico para recibir tu eBook:',
    emailPh: 'tu-correo@ejemplo.com',
    payGlobalBtn: 'Tarjeta Global (USD)',
    payLocalBtn: 'Yape / Plin / Mercado Pago',
    writersBtn: 'Portal Escritores',
adminBtn: 'Admin',
myPurchasesBtn: 'Mis Compras',
},
  en: {
    badge: 'Global Self-Publishing Platform • 80% Royalties',
    heroTitle: 'Publish your book without borders. Reach readers worldwide.',
    heroSubtitle:
      'Fiction, non-fiction, technical manuals, and every global category in one place. Upload your manuscript in minutes and keep full control of your work.',
    ctaPublish: 'Publish My Book Free',
    ctaExplore: 'Explore Catalog',
    searchPlaceholder: 'Search by title, author, or technical topic...',
    allCategories: 'All Categories',
    allLanguages: 'All Languages',
    featuredTitle: 'Featured Global Catalog',
    royaltyBanner: 'Are you an author, researcher, or specialist?',
    royaltyDesc:
      'Publish for free in English, Spanish, or Portuguese and earn up to 80% net royalties on every global sale.',
    previewBtn: 'Preview',
    buyBtn: 'Buy eBook',
    reviews: 'reviews',
    noResults: 'No books found matching your filters.',
    modalSample: 'Free Reading Sample (Chapter 1)',
    emailLabel: 'Email address to receive your eBook:',
    emailPh: 'you@example.com',
    payGlobalBtn: 'Global Card (USD)',
    payLocalBtn: 'LatAm / Mercado Pago',
    writersBtn: 'Authors Portal',
adminBtn: 'Admin',
myPurchasesBtn: 'My Purchases',
  },
  pt: {
    badge: 'Plataforma Global de Autopublicação • 80% de Royalties',
    heroTitle: 'Publique seu livro sem fronteiras. Alcance leitores no mundo todo.',
    heroSubtitle:
      'Ficção, não ficção, manuais técnicos e todas as categorias globais em um só lugar. Envie seu manuscrito em minutos e mantenha controle total da sua obra.',
    ctaPublish: 'Publicar Meu Livro Grátis',
    ctaExplore: 'Explorar Catálogo',
    searchPlaceholder: 'Buscar por título, autor ou tema técnico...',
    allCategories: 'Todas as categorias',
    allLanguages: 'Todos os idiomas',
    featuredTitle: 'Catálogo Global em Destaque',
    royaltyBanner: 'Você é escritor, pesquisador ou especialista?',
    royaltyDesc:
      'Publique gratuitamente em português, espanhol ou inglês e ganhe até 80% de royalties líquidos em cada venda mundial.',
    previewBtn: 'Prévia',
    buyBtn: 'Comprar eBook',
    reviews: 'avaliações',
    noResults: 'Nenhum livro encontrado com esses filtros.',
    modalSample: 'Amostra de leitura gratuita (Capítulo 1)',
    emailLabel: 'E-mail para receber seu eBook:',
    emailPh: 'seu-email@exemplo.com',
    payGlobalBtn: 'Cartão Global (USD)',
    payLocalBtn: 'Mercado Pago / Local',
    writersBtn: 'Portal Escritores',
adminBtn: 'Admin',
myPurchasesBtn: 'Minhas Compras',
  },
};
export default function VellumHubHome() {
  const [resumenIA, setResumenIA] = useState<string | null>(null);
const [cargandoResumen, setCargandoResumen] = useState(false);
const [leyendoAudio, setLeyendoAudio] = useState(false);
const [libroLeyendo, setLibroLeyendo] = useState<LibroConPortada | null>(null);
const generarResumenIA = async (libro: LibroConPortada) => {
  setCargandoResumen(true);
  setResumenIA(null);
  try {
    const res = await fetch('/api/ia', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accion: 'resumen',
        idioma,
        libro: {
          titulo: libro.titulo,
          autor: libro.autor,
          categoria: libro.categoriaPrincipal,
          subcategoria: libro.subcategoria,
          sinopsis: libro.sinopsis[idioma],
        },
      }),
    });
    const data = await res.json();
    setResumenIA(data.respuesta);
  } finally {
    setCargandoResumen(false);
  }
};

const leerEnVozAlta = (texto: string) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const voz = new SpeechSynthesisUtterance(texto);
  voz.lang = idioma === 'en' ? 'en-US' : idioma === 'pt' ? 'pt-BR' : 'es-ES';
  voz.onend = () => setLeyendoAudio(false);
  setLeyendoAudio(true);
  window.speechSynthesis.speak(voz);
};

const detenerAudio = () => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  setLeyendoAudio(false);
};
  const [idioma, setIdioma] = useState<Idioma>('es');
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState<string>('ALL');
  const [subcategoriaActiva, setSubcategoriaActiva] = useState<string>('ALL');
  const [idiomaLibroFiltro, setIdiomaLibroFiltro] = useState<string>('ALL');
  const [librosSupabase, setLibrosSupabase] = useState<LibroConPortada[]>([]);
  const [libroSeleccionado, setLibroSeleccionado] = useState<LibroConPortada | null>(null);
  const [formatoCompra, setFormatoCompra] = useState<'digital' | 'impreso'>('digital');
const [direccionEnvio, setDireccionEnvio] = useState('');
const [ciudadPaisEnvio, setCiudadPaisEnvio] = useState('Lima, Perú');
  const [compradorEmail, setCompradorEmail] = useState('');
 const [procesandoPago, setProcesandoPago] = useState<'stripe' | 'mercadopago' | 'yape' | null>(null);
  const [autoresSlugs, setAutoresSlugs] = useState<Record<string, string>>({});
  const [libroMuestra, setLibroMuestra] = useState<any>(null);
  const [paquetesLibros, setPaquetesLibros] = useState<any[]>([]);
const [codigoCuponInput, setCodigoCuponInput] = useState('');
const [descuentoAplicado, setDescuentoAplicado] = useState<number>(0);
const [mensajeCupon, setMensajeCupon] = useState<string | null>(null);
  const [modalMisCompras, setModalMisCompras] = useState(false);
  const [emailBiblioteca, setEmailBiblioteca] = useState('');
  const [misComprasLista, setMisComprasLista] = useState<any[]>([]);
  const [buscandoCompras, setBuscandoCompras] = useState(false);
  const [busquedaRealizada, setBusquedaRealizada] = useState(false);

  const buscarMisCompras = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!emailBiblioteca.trim() || !emailBiblioteca.includes('@')) {
      alert('Por favor ingresa un correo electrónico válido.');
      return;
    }
    setBuscandoCompras(true);
    setBusquedaRealizada(false);
    try {
      const res = await fetch('/api/mis-compras', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailBiblioteca.trim() }),
      });
      const data = await res.json();
      setMisComprasLista(data.compras || []);
      setBusquedaRealizada(true);
    } catch {
      alert('Error de conexión al consultar tus compras.');
    } finally {
      setBuscandoCompras(false);
    }
  };
  const t = TEXTOS[idioma];

  useEffect(() => {
    async function cargarLibrosReales() {
      const { data, error } = await supabase
        .from('libros')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const mapeados: LibroConPortada[] = data.map((row) => ({
          id: row.id,
          titulo: row.titulo,
          autor: row.autor,
          categoriaPrincipal: row.categoria_principal as Libro['categoriaPrincipal'],
          subcategoria: row.subcategoria,
          idiomaLibro: row.idioma_libro as Libro['idiomaLibro'],
          precioUSD: Number(row.precio_usd),
          calificacion: Number(row.calificacion || 5.0),
          resenas: Number(row.resenas || 1),
          portadaColor: 'from-slate-800 to-blue-950',
          portadaUrl: row.portada_url,
                    capituloGratis: row.capitulo_muestra,
          sinopsis: {
            es: row.sinopsis,
            en: row.sinopsis,
            pt: row.sinopsis,
          },
        }));
        setLibrosSupabase(mapeados);
      }
          const { data: perfilesData } = await supabase
        .from('perfiles_autores')
        .select('user_id, nombre_publico, slug');

      if (perfilesData) {
        const mapaSlugs: Record<string, string> = {};
        perfilesData.forEach((p) => {
          if (p.user_id) mapaSlugs[p.user_id] = p.slug;
          if (p.nombre_publico) mapaSlugs[p.nombre_publico.toLowerCase()] = p.slug;
        });
        setAutoresSlugs(mapaSlugs);
        const { data: paquetesData } = await supabase
  .from('paquetes_libros')
  .select('*')
  .eq('activo', true)
  .order('creado_en', { ascending: false });

if (paquetesData) setPaquetesLibros(paquetesData);
      }
    }
    cargarLibrosReales();
  }, []);

  const todosLosLibros: LibroConPortada[] = useMemo(() => {
    return [...librosSupabase, ...LIBROS_INICIALES];
  }, [librosSupabase]);

  const librosFiltrados = useMemo(() => {
    return todosLosLibros.filter((libro) => {
      const coincideTexto =
        libro.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
        libro.autor.toLowerCase().includes(busqueda.toLowerCase()) ||
        libro.subcategoria.toLowerCase().includes(busqueda.toLowerCase());

      const coincideCat =
        categoriaActiva === 'ALL' || libro.categoriaPrincipal === categoriaActiva;

      const coincideSub =
        subcategoriaActiva === 'ALL' || libro.subcategoria === subcategoriaActiva;

      const coincideIdioma =
        idiomaLibroFiltro === 'ALL' || libro.idiomaLibro === idiomaLibroFiltro;

      return coincideTexto && coincideCat && coincideSub && coincideIdioma;
    });
  }, [todosLosLibros, busqueda, categoriaActiva, subcategoriaActiva, idiomaLibroFiltro]);

  const handleSeleccionarCategoria = (cat: string) => {
    setCategoriaActiva(cat);
    setSubcategoriaActiva('ALL');
  };

    const iniciarCompra = async (metodo: 'stripe' | 'mercadopago' | 'yape') => {
    if (!libroSeleccionado) return;
    if (!compradorEmail || !compradorEmail.includes('@')) {
      alert('Por favor ingresa un correo electrónico válido para enviarte el libro.');
      return;
    }

    setProcesandoPago(metodo);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          libroId: libroSeleccionado.id,
          titulo: libroSeleccionado.titulo,
          autor: libroSeleccionado.autor,
          precioUSD: libroSeleccionado.precioUSD,
          descuentoPorcentaje: descuentoAplicado,
          codigoCupon: codigoCuponInput,
          compradorEmail,
          metodo,
        }),
      });
      const data = await res.json();
            if (data.ok && data.ventaId) {
        window.location.href = `/compra-exitosa?venta_id=${data.ventaId}`;
      } else if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'No se pudo iniciar el pago.');
      }
    } catch {
      alert('Error de conexión con la pasarela de pago.');
    } finally {
      setProcesandoPago(null);
    }
  };
    const validarCuponCompra = async () => {
    if (!codigoCuponInput.trim()) return;
    const { data } = await supabase
      .from('cupones_autores')
      .select('porcentaje_descuento, codigo')
      .eq('codigo', codigoCuponInput.trim().toUpperCase())
      .eq('activo', true)
      .maybeSingle();

    if (data) {
      setDescuentoAplicado(data.porcentaje_descuento);
      setMensajeCupon(`¡Cupón ${data.codigo} aplicado (-${data.porcentaje_descuento}%)!`);
    } else {
      setDescuentoAplicado(0);
      setMensajeCupon('Cupón no válido o expirado.');
    }
  }
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="sticky top-0 z-40 bg-[#0B192C] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-amber-500 text-[#0B192C] p-1.5 rounded-lg">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Vellum<span className="text-amber-400">Hub</span>
            </span>
          </div>

                    <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center bg-slate-800/80 rounded-lg p-1 border border-slate-700">
              <Globe className="w-4 h-4 text-slate-400 ml-1.5 mr-1 hidden sm:block" />
              {(['es', 'en', 'pt'] as Idioma[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setIdioma(lang)}
                  className={`px-2 py-1 text-xs font-semibold rounded-md uppercase transition ${
                    idioma === lang
                      ? 'bg-amber-500 text-[#0B192C]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

                        <button
                onClick={() => setModalMisCompras(true)}
                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                {t.myPurchasesBtn}
              </button>

              <a
                href="/acceso"
                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium px-3 py-1.5 rounded-lg text-xs transition"
              >
                {t.writersBtn}
              </a>
            <a
              href="/admin"
              className="inline-flex items-center gap-1.5 bg-slate-800/60 hover:bg-slate-700 text-amber-300 border border-slate-700 font-semibold text-xs sm:text-sm px-3 py-2 rounded-lg transition"
            >
              {t.adminBtn}
            </a>

            <a
              href="/publicar"
              className="hidden md:inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-semibold text-sm px-4 py-2 rounded-lg transition"
            >
              <Feather className="w-4 h-4" />
              {t.ctaPublish}
            </a>
          </div>
        </div>
      </header>
      <section className="bg-gradient-to-br from-[#0B192C] via-[#102542] to-[#1B3B6F] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-1.5 rounded-full text-amber-300 text-xs sm:text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            {t.badge}
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            {t.heroTitle}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
            {t.heroSubtitle}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="/publicar"
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-bold px-7 py-3.5 rounded-xl shadow-lg transition"
            >
              <Feather className="w-5 h-5" />
              {t.ctaPublish}
            </a>
            <a
              href="#catalogo"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-7 py-3.5 rounded-xl border border-white/20 transition"
            >
              {t.ctaExplore}
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
      <main id="catalogo" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B192C] text-sm"
            />
          </div>

          <select
            value={idiomaLibroFiltro}
            onChange={(e) => setIdiomaLibroFiltro(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0B192C]"
          >
            <option value="ALL">{t.allLanguages}</option>
            <option value="Español">Español</option>
            <option value="Inglés">English</option>
            <option value="Portugués">Português</option>
          </select>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => handleSeleccionarCategoria('ALL')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
              categoriaActiva === 'ALL'
                ? 'bg-[#0B192C] text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {t.allCategories}
          </button>

          {(Object.keys(CATEGORIAS_AMAZON) as Libro['categoriaPrincipal'][]).map((catKey) => (
            <button
              key={catKey}
              onClick={() => handleSeleccionarCategoria(catKey)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                categoriaActiva === catKey
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {CATEGORIAS_AMAZON[catKey].label[idioma]}
            </button>
          ))}
        </div>

        {categoriaActiva !== 'ALL' && (
          <div className="mt-4 p-3 bg-slate-100 rounded-xl flex flex-wrap items-center gap-2">
            <Layers className="w-4 h-4 text-slate-500 ml-1" />
            <button
              onClick={() => setSubcategoriaActiva('ALL')}
              className={`px-3 py-1 rounded-lg text-xs transition ${
                subcategoriaActiva === 'ALL'
                  ? 'bg-amber-500 text-[#0B192C] font-bold'
                  : 'bg-white text-slate-700 hover:bg-slate-200'
              }`}
            >
              Todas
            </button>
            {CATEGORIAS_AMAZON[categoriaActiva as Libro['categoriaPrincipal']].subcategorias.map(
              (sub) => (
                <button
                  key={sub}
                  onClick={() => setSubcategoriaActiva(sub)}
                  className={`px-3 py-1 rounded-lg text-xs transition ${
                    subcategoriaActiva === sub
                      ? 'bg-amber-500 text-[#0B192C] font-bold'
                      : 'bg-white text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sub}
                </button>
              )
            )}
          </div>
        )}

        <div className="mt-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.featuredTitle}</h2>

          {librosFiltrados.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 text-slate-500">
              {t.noResults}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {librosFiltrados.map((libro) => (
                          <div
            key={libro.id}
            onClick={() =>
              setLibroMuestra({
                id: libro.id,
                titulo: libro.titulo,
                autor: libro.autor,
                precioUSD: libro.precioUSD,
                categoria: libro.categoriaPrincipal,
                capituloGratis: (libro as any).capituloGratis,
                sinopsis:
                  typeof libro.sinopsis === 'string'
                    ? libro.sinopsis
                    : libro.sinopsis?.[idioma] || libro.sinopsis?.es || '',
              })
            }
            className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col cursor-pointer"
          >
                  {libro.portadaUrl ? (
                    <div className="h-52 relative bg-slate-900">
                      <img
                        src={libro.portadaUrl}
                        alt={libro.titulo}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 text-[11px] font-semibold uppercase tracking-wider bg-black/60 text-white px-2.5 py-1 rounded-md">
                        {libro.subcategoria}
                      </span>
                      <span className="absolute top-3 right-3 text-xs font-medium bg-black/60 text-white px-2.5 py-1 rounded-md">
                        {libro.idiomaLibro}
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`h-52 bg-gradient-to-br ${libro.portadaColor} p-6 text-white flex flex-col justify-between`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-md">
                          {libro.subcategoria}
                        </span>
                        <span className="text-xs font-medium bg-black/30 px-2.5 py-1 rounded-md">
                          {libro.idiomaLibro}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold leading-snug line-clamp-2">
                          {libro.titulo}
                        </h3>
                        {autoresSlugs[libro.autor?.toLowerCase() || ''] ? (
  <a
    href={`/autor/${autoresSlugs[libro.autor?.toLowerCase() || '']}`}
    onClick={(e) => e.stopPropagation()}
    className="text-xs text-slate-300 hover:text-amber-400 hover:underline mt-1 inline-block transition"
  >
    {libro.autor}
  </a>
) : (
  <p className="text-xs text-slate-300 mt-1">{libro.autor}</p>
)}
                      </div>
                    </div>
                  )}

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {libro.portadaUrl && (
                        <div className="mb-2">
                          <h3 className="text-base font-bold text-slate-900 line-clamp-1">
                            {libro.titulo}
                          </h3>
                          {autoresSlugs[libro.autor?.toLowerCase() || ''] ? (
  <a
    href={`/autor/${autoresSlugs[libro.autor?.toLowerCase() || '']}`}
    onClick={(e) => e.stopPropagation()}
    className="text-xs font-medium text-slate-500 hover:text-amber-600 hover:underline inline-block transition"
  >
    {libro.autor}
  </a>
) : (
  <p className="text-xs text-slate-500">{libro.autor}</p>
)}
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 text-sm mb-2">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-slate-800">{libro.calificacion}</span>
                        <span className="text-slate-400 text-xs">
                          ({libro.resenas} {t.reviews})
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 line-clamp-3">
                        {libro.sinopsis[idioma]}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xl font-extrabold text-[#0B192C]">
                          ${libro.precioUSD.toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-400 ml-1">USD</span>
                      </div>

                      <div className="flex gap-2">
                        <button
                                              onClick={(e) => {
                      e.stopPropagation();
                      setLibroMuestra({
                        id: libro.id,
                        titulo: libro.titulo,
                        autor: libro.autor,
                        precioUSD: libro.precioUSD,
                        categoria: libro.categoriaPrincipal,
                        sinopsis:
                          typeof libro.sinopsis === 'string'
                            ? libro.sinopsis
                            : libro.sinopsis?.[idioma] || libro.sinopsis?.es || '',
                      });
                    }}
                          className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                        >
                          {t.previewBtn}
                        </button>
                        <button
                          onClick={() => setLibroSeleccionado(libro)}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition"
                        >
                          {t.buyBtn}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* VITRINA DE PAQUETES Y SERIES EDITORIALES */}
        {paquetesLibros.length > 0 && (
          <section className="mt-14">
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Ofertas Especiales por Serie
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
                Paquetes y Colecciones de Autor
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paquetesLibros.map((paquete) => (
                <div
                  key={paquete.id}
                  className="bg-[#0B1120] text-white rounded-2xl border border-slate-800 p-6 flex flex-col justify-between shadow-lg"
                >
                  <div>
                    <span className="inline-block bg-amber-500/20 border border-amber-500/40 text-amber-400 text-[11px] font-bold px-3 py-1 rounded-full mb-3">
                      Colección • {paquete.libros_titulos?.length || 2} Obras Incluidas
                    </span>
                    <h3 className="text-xl font-bold text-white mb-1">
                      {paquete.titulo_paquete}
                    </h3>
                    <p className="text-xs text-slate-400 mb-4">Por {paquete.autor_nombre}</p>

                    <ul className="space-y-1.5 text-xs text-slate-300 mb-6 border-t border-slate-800 pt-3">
                      {(paquete.libros_titulos || []).map((t: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-400 font-bold">✓</span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-slate-400 line-through block">
                        ${Number(paquete.precio_regular_usd).toFixed(2)} USD
                      </span>
                      <span className="text-2xl font-extrabold text-amber-400">
                        ${Number(paquete.precio_paquete_usd).toFixed(2)} USD
                      </span>
                    </div>

                    <a
                      href={`${['https://', 'wa.me/', '51904017098', '?text='].join('')}${encodeURIComponent(
                        `Hola VellumHub, deseo adquirir el Paquete Editorial "${paquete.titulo_paquete}" de ${paquete.autor_nombre} por $${Number(paquete.precio_paquete_usd).toFixed(2)} USD (S/ ${(Number(paquete.precio_paquete_usd) * 3.75).toFixed(2)} PEN).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-3 rounded-xl transition"
                    >
                      Adquirir Paquete
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        <VitrinaCrowdfundingEditorial />
        <section className="mt-16 bg-[#0B192C] rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h3 className="text-2xl sm:text-3xl font-bold">{t.royaltyBanner}</h3>
            <p className="text-slate-300 mt-3 text-base">{t.royaltyDesc}</p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm text-amber-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> ISBN Gratuito
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> EPUB / PDF / DOCX
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Distribución Mundial
              </span>
            </div>
          </div>

          <a
            href="/publicar"
            className="shrink-0 inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-bold px-8 py-4 rounded-xl text-base transition"
          >
            <Feather className="w-5 h-5" />
            {t.ctaPublish}
          </a>
        </section>
      </main>
      {libroSeleccionado && (
                  <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setLibroSeleccionado(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-6 h-6" />
            </button>

            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              {libroSeleccionado.categoriaPrincipal} • {libroSeleccionado.subcategoria}
            </span>

            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {libroSeleccionado.titulo}
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Por <strong className="text-slate-700">{libroSeleccionado.autor}</strong> •{' '}
              {libroSeleccionado.idiomaLibro}
            </p>

            <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-xs font-bold text-slate-400 uppercase mb-1">
                {t.modalSample}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {libroSeleccionado.sinopsis[idioma]}
              </p>
            </div>
                     {/* Reproductor de Audiolibro IA */}
         <div className="mt-3">
           <NarradorLibro
             titulo={libroSeleccionado.titulo}
             autor={libroSeleccionado.autor}
             texto={resumenIA || libroSeleccionado.sinopsis[idioma]}
             idioma={idioma}
           />
         </div>
         <div className="mt-3">
           <PodcastLibroIA
             titulo={libroSeleccionado.titulo}
             autor={libroSeleccionado.autor}
             categoria={libroSeleccionado.categoriaPrincipal}
             subcategoria={libroSeleccionado.subcategoria}
             sinopsis={libroSeleccionado.sinopsis[idioma]}
             idioma={idioma}
           />
         </div>
         <div className="mt-3">
           <button
             type="button"
             onClick={() => generarResumenIA(libroSeleccionado)}
             disabled={cargandoResumen}
             className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-2 rounded-xl transition"
           >
             <SparklesIcon className="w-4 h-4 text-amber-600" />
             {cargandoResumen ? 'Resumiendo con IA...' : 'Generar Resumen Ejecutivo IA'}
           </button>
         </div>
                        <button
              type="button"
              onClick={() => setLibroLeyendo(libroSeleccionado)}
              className="mt-3 w-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[#0B192C] font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition"
            >
              <BookOpen className="w-4 h-4 text-amber-600" />
              Abrir Lector Inmersivo (Modo Sepia / Noche / Letra)
            </button>
                        <div className="mt-4">
              <ChatConLibro
                titulo={libroSeleccionado.titulo}
                autor={libroSeleccionado.autor}
                categoria={libroSeleccionado.categoriaPrincipal}
                subcategoria={libroSeleccionado.subcategoria}
                sinopsis={libroSeleccionado.sinopsis[idioma]}
                idioma={idioma}
              />
            </div>
            {resumenIA && (
              <div className="mt-3 p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                <p className="font-extrabold text-amber-900 mb-1">Resumen IA:</p>
                {resumenIA}
              </div>
            )}
            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.emailLabel}
              </label>
              <input
                type="email"
                value={compradorEmail}
                onChange={(e) => setCompradorEmail(e.target.value)}
                placeholder={t.emailPh}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0B192C] focus:outline-none text-sm"
              />
            </div>
            {/* SELECTOR DE FORMATO: DIGITAL VS IMPRESO */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormatoCompra('digital')}
                className={`p-3 rounded-xl border text-left transition ${
                  formatoCompra === 'digital'
                    ? 'border-amber-500 bg-amber-50/70'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-bold text-slate-900">Edición Digital + IA</p>
                <p className="text-sm font-extrabold text-amber-600 mt-0.5">
                  ${libroSeleccionado.precioUSD.toFixed(2)} USD
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Descarga inmediata</p>
              </button>

              <button
                type="button"
                onClick={() => setFormatoCompra('impreso')}
                className={`p-3 rounded-xl border text-left transition ${
                  formatoCompra === 'impreso'
                    ? 'border-amber-500 bg-amber-50/70'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-bold text-slate-900">Libro Impreso (Tapa Blanda)</p>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                  ${((libroSeleccionado as any).precioImpresoUSD || 24.9).toFixed(2)} USD
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Impresión bajo demanda</p>
              </button>
            </div>

            {formatoCompra === 'impreso' && (
              <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <p className="text-xs font-bold text-slate-800">
                  Datos para impresión y envío a domicilio:
                </p>
                <input
                  type="text"
                  value={ciudadPaisEnvio}
                  onChange={(e) => setCiudadPaisEnvio(e.target.value)}
                  placeholder="Ciudad y País (Ej. Lima, Perú)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  value={direccionEnvio}
                  onChange={(e) => setDireccionEnvio(e.target.value)}
                  placeholder="Dirección exacta y referencia de entrega"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <a
                                                                     href={`${['https://', 'wa.me/', '51904017098', '?text='].join('')}${encodeURIComponent(
                    `Hola VellumHub, quiero mandar a imprimir el libro "${libroSeleccionado.titulo}" de ${libroSeleccionado.autor} (Edición Tapa Blanda - $${((libroSeleccionado as any).precioImpresoUSD || 24.9).toFixed(2)} USD / S/ ${(((libroSeleccionado as any).precioImpresoUSD || 24.9) * 3.75).toFixed(2)} PEN).\nCiudad/País: ${ciudadPaisEnvio}\nDirección: ${direccionEnvio || 'Por confirmar'}\nCorreo: ${compradorEmail || 'Por confirmar'}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition shadow-sm"
                >
                  Solicitar Impresión y Envío por WhatsApp →
                </a>
              </div>
            )}
                        {/* CANJE DE CUPÓN DE DESCUENTO */}
            <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1.5">
                ¿Tienes un cupón de descuento del autor?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={codigoCuponInput}
                  onChange={(e) => setCodigoCuponInput(e.target.value.toUpperCase())}
                  placeholder="Ej. LANZAMIENTO20"
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold uppercase bg-white"
                />
                <button
                  type="button"
                  onClick={validarCuponCompra}
                  className="px-4 py-2 rounded-lg bg-[#0B1120] hover:bg-slate-800 text-amber-400 font-bold text-xs transition"
                >
                  Aplicar
                </button>
              </div>
              {mensajeCupon && (
                <p
                  className={`text-xs font-semibold mt-1.5 ${
                    descuentoAplicado > 0 ? 'text-emerald-600' : 'text-red-500'
                  }`}
                >
                  {mensajeCupon}
                </p>
              )}
              {descuentoAplicado > 0 && (
                <p className="text-xs font-extrabold text-slate-900 mt-1">
                  Precio con descuento: $
                  {(libroSeleccionado.precioUSD * (1 - descuentoAplicado / 100)).toFixed(2)} USD (S/{' '}
                  {(libroSeleccionado.precioUSD * (1 - descuentoAplicado / 100) * 3.75).toFixed(2)}{' '}
                  PEN)
                </p>
              )}
            </div>
            {/* Datos directos Yape / Plin */}
            <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-purple-900">
                  Pago directo Perú (Yape / Plin)
                </span>
                <span className="text-sm font-extrabold text-purple-900">
                  S/ {(libroSeleccionado.precioUSD * 3.75).toFixed(2)} PEN
                </span>
              </div>
              <p className="text-xs text-purple-800 mt-1.5">
                Número Yape / Plin: <strong className="text-sm">+51 904 017 098</strong>
              </p>
                            <a
                href={`https://wa.me/51904017098?text=${encodeURIComponent(
                  `Hola, acabo de pagar S/ ${(libroSeleccionado.precioUSD * 3.75).toFixed(2)} por Yape/Plin por el libro "${libroSeleccionado.titulo}". Mi correo es: ${compradorEmail || ''}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 underline"
              >
                Enviar constancia de pago por WhatsApp →
              </a>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total Internacional:</span>
              <span className="text-2xl font-extrabold text-[#0B192C]">
                ${libroSeleccionado.precioUSD.toFixed(2)} USD
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => iniciarCompra('stripe')}
                disabled={procesandoPago !== null}
                className="bg-[#0B192C] hover:bg-slate-800 disabled:opacity-60 text-white font-semibold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 text-xs sm:text-sm"
              >
                {procesandoPago === 'stripe' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4" />
                )}
                {t.payGlobalBtn}
              </button>
              <button
                onClick={() => iniciarCompra('yape')}
                disabled={procesandoPago !== null}
                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#0B192C] font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm shadow-sm cursor-pointer"
              >
                {procesandoPago === 'yape' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Smartphone className="w-4 h-4" />
                )}
                Confirmar Pago Yape / Plin
              </button>

            </div>
          </div>
        </div>
      )}
              {libroLeyendo && (
          <LectorInmersivo
            titulo={libroLeyendo.titulo}
            autor={libroLeyendo.autor}
            contenido={libroLeyendo.sinopsis[idioma]}
            idioma={idioma}
            identificadorLector="Lector Verificado VellumHub"
            onCerrar={() => setLibroLeyendo(null)}
          />
        )}
      <AsistenteIA idioma={idioma} />
       <LectorMuestraGratis
        isOpen={!!libroMuestra}
        onClose={() => setLibroMuestra(null)}
        libro={libroMuestra}
        onComprarClick={() => {
          if (libroMuestra) {
            const libroOriginal = todosLosLibros.find((l) => l.id === libroMuestra.id);
            if (libroOriginal) setLibroSeleccionado(libroOriginal);
          }
        }}
      />
            {modalMisCompras && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setModalMisCompras(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer"
            >
              ✕
            </button>

            <h3 className="text-xl font-serif font-extrabold text-[#0B192C]">
              📚 {t.myPurchasesBtn} · VellumHub
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Ingresa el correo con el que realizaste tu compra para leer o descargar tus libros.
            </p>

            <form onSubmit={buscarMisCompras} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={emailBiblioteca}
                onChange={(e) => setEmailBiblioteca(e.target.value)}
                placeholder={t.emailPh}
                className="flex-1 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                disabled={buscandoCompras}
                className="bg-[#0B192C] hover:bg-slate-800 text-amber-400 font-bold px-4 py-2.5 rounded-xl text-sm transition cursor-pointer disabled:opacity-60"
              >
                {buscandoCompras ? 'Buscando...' : 'Buscar'}
              </button>
            </form>

            {busquedaRealizada && (
              <div className="mt-5 max-h-72 overflow-y-auto space-y-2.5 pr-1">
                {misComprasLista.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-6 bg-slate-50 rounded-xl border border-slate-200">
                    No encontramos compras registradas con este correo.
                  </p>
                ) : (
                  misComprasLista.map((compra) => (
                    <div
                      key={compra.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#0B192C] line-clamp-1">
                          {compra.libro_titulo}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          ${Number(compra.monto_usd || 0).toFixed(2)} USD ·{' '}
                          {compra.estado === 'pagado' ? (
                            <span className="text-emerald-600 font-bold">Aprobado</span>
                          ) : (
                            <span className="text-amber-600 font-bold">En verificación</span>
                          )}
                        </p>
                      </div>

                      {compra.estado === 'pagado' ? (
                        <a
                          href={`/compra-exitosa?venta_id=${compra.id}`}
                          className="shrink-0 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition"
                        >
                          Abrir / Descargar
                        </a>
                      ) : (
                        <a
                          href={`/compra-exitosa?venta_id=${compra.id}`}
                          className="shrink-0 bg-amber-100 text-amber-800 text-xs font-bold px-3 py-2 rounded-lg"
                        >
                          Ver estado
                        </a>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
