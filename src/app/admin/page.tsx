'use client';

import React, { useEffect, useState } from 'react';
import PanelLiquidacionesAdmin from '@/components/PanelLiquidacionesAdmin';
import Link from 'next/link';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  TrendingUp,
  Users,
  ArrowLeft,
  Lock,
  Loader2,
  Trash2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface VentaAdmin {
  id: string;
  libro_titulo: string;
  comprador_email: string;
  metodo_pago: string;
  monto_usd: number;
  regalia_autor_usd: number;
  comision_plataforma_usd: number;
  estado: string;
  created_at: string;
}

export default function AdminPanelPage() {
  const [autorizado, setAutorizado] = useState(false);
  const [claveInput, setClaveInput] = useState('');
  const [errorClave, setErrorClave] = useState(false);

  const [ventas, setVentas] = useState<VentaAdmin[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | 'pendiente' | 'pagado'>('TODOS');
  const [cargando, setCargando] = useState(false);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  const CLAVE_ADMIN = process.env.NEXT_PUBLIC_ADMIN_PIN || '2026';

  const handleLoginAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (claveInput === CLAVE_ADMIN) {
      setAutorizado(true);
      setErrorClave(false);
      cargarVentas();
    } else {
      setErrorClave(true);
    }
  };

  async function cargarVentas() {
    setCargando(true);
    const { data, error } = await supabase
      .from('ventas')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setVentas(data);
    }
    setCargando(false);
  }

  useEffect(() => {
    if (autorizado) {
      cargarVentas();
    }
  }, [autorizado]);

  const aprobarPago = async (id: string) => {
    setProcesandoId(id);
    const { error } = await supabase
      .from('ventas')
      .update({ estado: 'pagado' })
      .eq('id', id);

    if (!error) {
      setVentas((prev) =>
        prev.map((v) => (v.id === id ? { ...v, estado: 'pagado' } : v))
      );
    }
  
    const ventaAprobada = ventas.find((item) => item.id === id);
    if (ventaAprobada?.comprador_email) {
      fetch('/api/notificar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'comprobante_compra',
          destinatario: ventaAprobada.comprador_email,
                   datos: {
            ventaId: id,
            tituloLibro: ventaAprobada.libro_titulo,
            monto: ventaAprobada.monto_usd || 15,
          },
        }),
      }).catch(() => {});
    } // <--- Esta es la llave que faltaba para cerrar el if

    setProcesandoId(null);
  };

  const eliminarOrden = async (id: string) => {
    if (!confirm('¿Eliminar este registro de orden?')) return;
    await supabase.from('ventas').delete().eq('id', id);
    setVentas((prev) => prev.filter((v) => v.id !== id));
  };

  const ventasPagadas = ventas.filter((v) => v.estado === 'pagado');
  const ventasPendientes = ventas.filter((v) => v.estado === 'pendiente');
  const ingresosBrutosUSD = ventasPagadas.reduce((acc, v) => acc + Number(v.monto_usd || 0), 0);
  const comisionVellumHubUSD = ventasPagadas.reduce(
    (acc, v) => acc + Number(v.comision_plataforma_usd || 0),
    0
  );
  const regaliasAutoresUSD = ventasPagadas.reduce(
    (acc, v) => acc + Number(v.regalia_autor_usd || 0),
    0
  );

  const ventasFiltradas = ventas.filter((v) =>
    filtroEstado === 'TODOS' ? true : v.estado === filtroEstado
  );

  if (!autorizado) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center">
          <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#0B192C]">Acceso Administrativo</h1>
          <p className="text-xs text-slate-500 mt-1">
            Ingresa el PIN de administrador de VellumHub (por defecto: <strong>2026</strong>)
          </p>

          <form onSubmit={handleLoginAdmin} className="mt-5 space-y-3">
            <input
              type="password"
              value={claveInput}
              onChange={(e) => setClaveInput(e.target.value)}
              placeholder="PIN de seguridad"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center font-bold tracking-widest focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
            />
            {errorClave && (
              <p className="text-xs text-red-600 font-semibold">PIN incorrecto. Intenta de nuevo.</p>
            )}
            <button
              type="submit"
              className="w-full bg-[#0B192C] hover:bg-slate-800 text-white font-bold py-3 rounded-xl transition text-sm"
            >
              Ingresar al Panel
            </button>
          </form>

          <Link
            href="/"
            className="mt-4 inline-block text-xs text-slate-500 hover:text-[#0B192C]"
          >
            ← Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-[#0B192C] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-amber-400 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Tienda
            </Link>
            <div className="h-5 w-px bg-slate-700" />
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-amber-400" />
              <span className="text-lg font-bold">
                Vellum<span className="text-amber-400">Hub</span>{' '}
                <span className="text-xs font-normal text-slate-400">| Administración</span>
              </span>
            </div>
          </div>

          <button
            onClick={cargarVentas}
            className="text-xs bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-lg font-semibold transition"
          >
            Actualizar datos
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Tarjetas de Ingresos Totales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
              <span>Ventas Confirmadas</span>
              <TrendingUp className="w-5 h-5 text-[#0B192C]" />
            </div>
            <p className="text-2xl font-extrabold text-[#0B192C] mt-2">
              ${ingresosBrutosUSD.toFixed(2)} USD
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Ref: S/ {(ingresosBrutosUSD * 3.75).toFixed(2)} PEN
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
              <span>Tu Comisión (20%)</span>
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-2xl font-extrabold text-emerald-600 mt-2">
              ${comisionVellumHubUSD.toFixed(2)} USD
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Ingreso neto plataforma</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
              <span>Regalías Autores (80%)</span>
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-extrabold text-blue-700 mt-2">
              ${regaliasAutoresUSD.toFixed(2)} USD
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Por liquidar a escritores</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
              <span>Pendientes Yape/Plin</span>
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl font-extrabold text-amber-600 mt-2">
              {ventasPendientes.length}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Órdenes por verificar</p>
          </div>
        </div>

        {/* Filtros de Estado */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: 'TODOS', label: `Todas (${ventas.length})` },
            { id: 'pendiente', label: `Pendientes (${ventasPendientes.length})` },
            { id: 'pagado', label: `Aprobadas (${ventasPagadas.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFiltroEstado(tab.id as 'TODOS' | 'pendiente' | 'pagado')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                filtroEstado === tab.id
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tabla de Órdenes y Aprobación */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {cargando ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-[#0B192C]" />
            </div>
          ) : ventasFiltradas.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No hay órdenes en esta categoría.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                    <th className="py-3.5 px-4">Libro / Comprador</th>
                    <th className="py-3.5 px-4">Método</th>
                    <th className="py-3.5 px-4">Monto</th>
                    <th className="py-3.5 px-4">Estado</th>
                    <th className="py-3.5 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {ventasFiltradas.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/70">
                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-900">{v.libro_titulo}</p>
                        <p className="text-xs text-slate-500">{v.comprador_email}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-purple-50 text-purple-800 uppercase">
                          {v.metodo_pago === 'mercadopago' ? 'Yape / Plin' : 'Tarjeta Global'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-extrabold text-[#0B192C]">
                          ${Number(v.monto_usd).toFixed(2)} USD
                        </p>
                        <p className="text-xs text-slate-500">
                          S/ {(Number(v.monto_usd) * 3.75).toFixed(2)} PEN
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        {v.estado === 'pagado' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Aprobado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                            <Clock className="w-3.5 h-3.5" /> Pendiente
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right space-x-2">
                        {v.estado !== 'pagado' && (
                          <button
                            onClick={() => aprobarPago(v.id)}
                            disabled={procesandoId === v.id}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition"
                          >
                            {procesandoId === v.id ? 'Aprobando...' : 'Aprobar Pago'}
                          </button>
                        )}
                        <button
                          onClick={() => eliminarOrden(v.id)}
                          className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg transition"
                          title="Eliminar registro"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <PanelLiquidacionesAdmin />
      </main>
      </div>
    );
  }
