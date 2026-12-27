'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import EditorPerfilAutor from '@/components/EditorPerfilAutor';
import PanelLeadsYSeguidores from '@/components/PanelLeadsYSeguidores';
import GestorPromocionesAutor from '@/components/GestorPromocionesAutor';
import PanelEstadisticasVentas from '@/components/PanelEstadisticasVentas';
import AnaliticasRetencionAutor from '@/components/AnaliticasRetencionAutor';

import {
  BookOpen,
  Feather,
  LogOut,
  DollarSign,
  BookMarked,
  Trash2,
  TrendingUp,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface LibroAutor {
  id: string;
  titulo: string;
  categoria_principal: string;
  subcategoria: string;
  idioma_libro: string;
  precio_usd: number;
  portada_url: string | null;
  created_at: string;
}

interface VentaAutor {
  id: string;
  libro_titulo: string;
  comprador_email: string;
  metodo_pago: string;
  monto_usd: number;
  regalia_autor_usd: number;
  estado: string;
  created_at: string;
}

export default function PanelAutorPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string>('');
  const [nombreAutor, setNombreAutor] = useState<string>('');
  const [libros, setLibros] = useState<LibroAutor[]>([]);
  const [ventas, setVentas] = useState<VentaAutor[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function cargarDatosAutor() {
      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;

      if (!user) {
        router.push('/acceso');
        return;
      }

      setUserEmail(user.email || '');
      setNombreAutor(user.user_metadata?.nombre_autor || user.email?.split('@')[0] || 'Autor');

      // Cargar libros del autor (por user_id o autor_email)
      const { data: misLibros } = await supabase
        .from('libros')
        .select('*')
        .or(`user_id.eq.${user.id},autor_email.eq.${user.email}`)
        .order('created_at', { ascending: false });

      const listaLibros = misLibros || [];
      setLibros(listaLibros);

      // Cargar ventas asociadas a los libros del autor
      if (listaLibros.length > 0) {
        const ids = listaLibros.map((l) => l.id);
        const { data: misVentas } = await supabase
          .from('ventas')
          .select('*')
          .in('libro_id', ids)
          .order('created_at', { ascending: false });

        setVentas(misVentas || []);
      }

      setCargando(false);
    }

    cargarDatosAutor();
  }, [router]);

  const handleCerrarSesion = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const handleEliminarLibro = async (id: string, titulo: string) => {
    if (!confirm(`¿Seguro que deseas retirar "${titulo}" del catálogo?`)) return;
    await supabase.from('libros').delete().eq('id', id);
    setLibros((prev) => prev.filter((item) => item.id !== id));
  };

  const totalRegaliasUSD = ventas
    .filter((v) => v.estado === 'pagado')
    .reduce((acc, v) => acc + Number(v.regalia_autor_usd || 0), 0);

  if (cargando) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0B192C]" />
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-[#0B192C] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-amber-400 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Tienda
            </Link>
            <div className="h-5 w-px bg-slate-700" />
            <div className="flex items-center gap-2">
              <div className="bg-amber-500 text-[#0B192C] p-1 rounded-md">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold">
                Vellum<span className="text-amber-400">Hub</span>{' '}
                <span className="text-xs font-normal text-slate-400">| Estudio</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-300">{userEmail}</span>
            <button
              onClick={handleCerrarSesion}
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold px-3 py-2 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C]">
              Hola, {nombreAutor}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Gestiona tus publicaciones globales y monitorea tus regalías en tiempo real.
            </p>
          </div>

          <Link
            href="/publicar"
            className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-bold px-6 py-3 rounded-xl shadow-md transition text-sm"
          >
            <Feather className="w-4 h-4" />
            Publicar Nuevo Libro
          </Link>
        </div>

        {/* Métricas del Autor */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
              <span>Libros Publicados</span>
              <BookMarked className="w-5 h-5 text-[#0B192C]" />
            </div>
            <p className="text-3xl font-extrabold text-[#0B192C] mt-2">{libros.length}</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
              <span>Ventas Confirmadas</span>
              <TrendingUp className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-3xl font-extrabold text-[#0B192C] mt-2">
              {ventas.filter((v) => v.estado === 'pagado').length}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
              <span>Regalías Acumuladas (80%)</span>
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-extrabold text-emerald-600 mt-2">
              ${totalRegaliasUSD.toFixed(2)} <span className="text-xs font-normal">USD</span>
            </p>
          </div>
        </div>

        {/* Lista de Libros del Autor */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-10">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-lg text-[#0B192C]">Mis Obras Publicadas</h2>
          </div>

          {libros.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Aún no has publicado libros con esta cuenta. ¡Haz clic en{' '}
              <strong>Publicar Nuevo Libro</strong> para empezar!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {libros.map((libro) => (
                <div
                  key={libro.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase text-amber-600">
                      {libro.categoria_principal} • {libro.subcategoria} ({libro.idioma_libro})
                    </span>
                    <h3 className="font-bold text-slate-900 text-base">{libro.titulo}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Precio lista: <strong>${Number(libro.precio_usd).toFixed(2)} USD</strong> • Tu
                      regalía: <strong>${(Number(libro.precio_usd) * 0.8).toFixed(2)} USD</strong>
                    </p>
                  </div>

                  <button
                    onClick={() => handleEliminarLibro(libro.id, libro.titulo)}
                    className="self-start sm:self-center inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    Retirar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
            {/* Perfil Público del Autor */}
    <div className="mt-10">
        <div className="mt-8">
  <PanelEstadisticasVentas />
  <AnaliticasRetencionAutor />
</div>
      <EditorPerfilAutor />
    </div>
    <div className="mt-8">
  <PanelLeadsYSeguidores />
</div>
     {/* Promociones, Cupones y Series */}
     <div className="mt-8">
       <GestorPromocionesAutor />
     </div>
      </main>
    </div>
  );
}
