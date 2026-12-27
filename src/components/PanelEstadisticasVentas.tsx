'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  BarChart3,
  BookOpen,
  Clock,
  CheckCircle2,
} from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface VentaRegistro {
  id: string;
  libro_titulo: string;
  comprador_email: string;
  metodo_pago: string;
  monto_usd: number;
  regalia_autor_usd: number;
  estado: string;
  creado_en: string;
}

interface DatoMensual {
  mes: string;
  regaliasUSD: number;
  cantidad: number;
}

interface RendimientoLibro {
  titulo: string;
  ventas: number;
  regaliasUSD: number;
}

export default function PanelEstadisticasVentas() {
  const [ventas, setVentas] = useState<VentaRegistro[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<'todas' | 'confirmadas'>('todas');
  const [cargando, setCargando] = useState(true);
const [autorEmail, setAutorEmail] = useState('');
const [autorNombre, setAutorNombre] = useState('');
const [retirosPrevios, setRetirosPrevios] = useState<any[]>([]);
const [abrirModalRetiro, setAbrirModalRetiro] = useState(false);
const [metodoRetiro, setMetodoRetiro] = useState('Yape / Plin (Perú)');
const [datosCuenta, setDatosCuenta] = useState('');
const [enviandoRetiro, setEnviandoRetiro] = useState(false);

  useEffect(() => {
    cargarVentasAutor();
  }, []);

  async function cargarVentasAutor() {
    setCargando(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) {
        setCargando(false);
        return;
      }

      // 1. Obtener nombre público del autor y títulos de sus libros
      const { data: perfil } = await supabase
        .from('perfiles_autores')
        .select('nombre_publico')
        .eq('user_id', user.id)
        .maybeSingle();

      const nombreAutor = perfil?.nombre_publico || user.user_metadata?.full_name || '';
setAutorEmail(user.email || '');
setAutorNombre(nombreAutor || user.email || 'Autor VellumHub');

if (user.email) {
  const { data: listaRetiros } = await supabase
    .from('solicitudes_retiro')
    .select('*')
    .eq('autor_email', user.email)
    .order('created_at', { ascending: false });
  if (listaRetiros) setRetirosPrevios(listaRetiros);
}
      const { data: misLibros } = await supabase
        .from('libros')
        .select('titulo')
        .ilike('autor', `%${nombreAutor}%`);

      const titulosAutor = (misLibros || []).map((l) => l.titulo.toLowerCase());

      // 2. Traer ventas y filtrar las que corresponden a las obras del autor
      const { data: todasVentas } = await supabase
        .from('ventas')
        .select('*')
        .order('creado_en', { ascending: false });

      if (todasVentas) {
        const ventasFiltradas =
          titulosAutor.length > 0
            ? todasVentas.filter((v) =>
                titulosAutor.some(
                  (t) =>
                    v.libro_titulo?.toLowerCase().includes(t) ||
                    t.includes(v.libro_titulo?.toLowerCase() || '')
                )
              )
            : todasVentas;

        setVentas(ventasFiltradas);
      }
    } catch (err) {
      console.error('Error cargando estadísticas de ventas:', err);
    } finally {
      setCargando(false);
    }
  }

  const ventasActivas =
    filtroEstado === 'confirmadas'
      ? ventas.filter((v) => v.estado === 'pagado' || v.estado === 'completado' || v.estado === 'approved')
      : ventas;
  const totalBrutoUSD = ventasActivas.reduce((acc, v) => acc + Number(v.monto_usd || 0), 0);
  const totalRegaliasUSD = ventasActivas.reduce(
    (acc, v) => acc + Number(v.regalia_autor_usd || Number(v.monto_usd || 0) * 0.8),
    0
  );

  const montoYaRetiradoOPendiente = retirosPrevios
    .filter((r) => r.estado !== 'rechazado')
    .reduce((acc, r) => acc + Number(r.monto_solicitado || 0), 0);

  const saldoDisponibleUSD = Math.max(
    0,
    Number((totalRegaliasUSD - montoYaRetiradoOPendiente).toFixed(2))
  );

  const ticketPromedioUSD =
    ventasActivas.length > 0 ? totalBrutoUSD / ventasActivas.length : 0;

      // Agrupar últimos 6 meses para el gráfico de barras
  const datosMensuales: DatoMensual[] = (() => {
    const mesesNombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const hoy = new Date();
    const lista: DatoMensual[] = [];

    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      const anio = fecha.getFullYear();
      const mesIdx = fecha.getMonth();

      const ventasMes = ventasActivas.filter((v) => {
        const f = new Date(v.creado_en);
        return f.getFullYear() === anio && f.getMonth() === mesIdx;
      });

      const sumaRegalias = ventasMes.reduce(
        (acc, v) => acc + Number(v.regalia_autor_usd || Number(v.monto_usd || 0) * 0.8),
        0
      );

      lista.push({
        mes: `${mesesNombres[mesIdx]} ${String(anio).slice(-2)}`,
        regaliasUSD: Number(sumaRegalias.toFixed(2)),
        cantidad: ventasMes.length,
      });
    }
    return lista;
  })();

  const maxRegaliaMes = Math.max(10, ...datosMensuales.map((d) => d.regaliasUSD));

  // Ranking por libro
  const rankingLibros: RendimientoLibro[] = (() => {
    const mapa: Record<string, RendimientoLibro> = {};
    ventasActivas.forEach((v) => {
      const titulo = v.libro_titulo || 'Obra VellumHub';
      if (!mapa[titulo]) {
        mapa[titulo] = { titulo, ventas: 0, regaliasUSD: 0 };
      }
      mapa[titulo].ventas += 1;
      mapa[titulo].regaliasUSD += Number(
        v.regalia_autor_usd || Number(v.monto_usd || 0) * 0.8
      );
    });
    return Object.values(mapa).sort((a, b) => b.regaliasUSD - a.regaliasUSD);
  })();
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Cabecera Oscura Editorial */}
      <div className="bg-[#0B1120] px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Estadísticas de Ventas y Regalías</h2>
            <p className="text-xs text-slate-400">
              Evolución mensual de ingresos, regalías netas (80%) y rendimiento por obra
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltroEstado('todas')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              filtroEstado === 'todas'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Todas ({ventas.length})
          </button>
          <button
            type="button"
            onClick={() => setFiltroEstado('confirmadas')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              filtroEstado === 'confirmadas'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Confirmadas
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {cargando ? (
          <p className="text-center text-sm text-slate-500 py-8">Calculando métricas financieras...</p>
        ) : (
          <>
            {/* 4 Tarjetas KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                         <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-500 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Disponible para Retiro (80%)
                  </span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-extrabold text-emerald-700">
                  ${saldoDisponibleUSD.toFixed(2)} <span className="text-xs font-semibold">USD</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  ≈ S/ {(saldoDisponibleUSD * 3.75).toFixed(2)} PEN (Total ganado: ${totalRegaliasUSD.toFixed(2)})
                </p>
              </div>

              <button
                type="button"
                disabled={saldoDisponibleUSD < 10}
                onClick={() => setAbrirModalRetiro(true)}
                className="mt-3 w-full bg-[#0B192C] hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-amber-400 font-bold py-2 px-3 rounded-lg text-[11px] transition"
              >
                {saldoDisponibleUSD >= 10 ? 'Solicitar Liquidación Ahora →' : 'Mínimo de retiro: $10.00 USD'}
              </button>
            </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                <div className="flex items-center justify-between text-slate-500 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Ventas Brutas
                  </span>
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-extrabold text-slate-900">
                  ${totalBrutoUSD.toFixed(2)} <span className="text-xs font-semibold">USD</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Total facturado en tienda
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                <div className="flex items-center justify-between text-slate-500 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Ejemplares Vendidos
                  </span>
                  <ShoppingBag className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-extrabold text-slate-900">{ventasActivas.length}</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Descargas digitales y pedidos
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                <div className="flex items-center justify-between text-slate-500 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Ticket Promedio
                  </span>
                  <BookOpen className="w-4 h-4 text-purple-600" />
                </div>
                <p className="text-2xl font-extrabold text-slate-900">
                  ${ticketPromedioUSD.toFixed(2)} <span className="text-xs font-semibold">USD</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Promedio por transacción
                </p>
              </div>
            </div>

            {/* Gráfico de Barras Mensual + Ranking por Obra */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Gráfico Últimos 6 Meses */}
              <div className="lg:col-span-2 border border-slate-200 rounded-xl p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-4">
                  Evolución de Regalías — Últimos 6 Meses (USD)
                </h3>

                <div className="h-48 flex items-end justify-between gap-3 pt-6 px-2 border-b border-slate-200">
                  {datosMensuales.map((dato, idx) => {
                    const alturaPorcentaje = Math.max(
                      6,
                      Math.round((dato.regaliasUSD / maxRegaliaMes) * 100)
                    );
                    return (
                      <div
                        key={idx}
                        className="flex-1 flex flex-col items-center justify-end h-full group"
                      >
                        <span className="text-[11px] font-bold text-slate-700 mb-1.5 opacity-90">
                          ${dato.regaliasUSD.toFixed(0)}
                        </span>
                        <div
                          style={{ height: `${alturaPorcentaje}%` }}
                          title={`${dato.mes}: $${dato.regaliasUSD.toFixed(2)} USD (${dato.cantidad} ventas)`}
                          className={`w-full max-w-[44px] rounded-t-lg transition-all ${
                            dato.regaliasUSD > 0
                              ? 'bg-gradient-to-t from-[#0B1120] to-amber-500 group-hover:brightness-110'
                              : 'bg-slate-200'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3 px-2 pt-2">
                  {datosMensuales.map((dato, idx) => (
                    <div key={idx} className="flex-1 text-center">
                      <p className="text-[11px] font-bold text-slate-600">{dato.mes}</p>
                      <p className="text-[10px] text-slate-400">{dato.cantidad} vtas</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rendimiento por Obra */}
              <div className="border border-slate-200 rounded-xl p-5 flex flex-col">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-4">
                  Top Obras por Regalías
                </h3>

                {rankingLibros.length === 0 ? (
                  <p className="text-xs text-slate-400 my-auto text-center py-6">
                    Aún no hay movimientos registrados para tus libros.
                  </p>
                ) : (
                  <div className="space-y-3.5 overflow-y-auto max-h-52">
                    {rankingLibros.map((item, idx) => (
                      <div key={idx} className="border-b border-slate-100 pb-2.5 last:border-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900 line-clamp-1">
                            {idx + 1}. {item.titulo}
                          </p>
                          <span className="text-xs font-extrabold text-emerald-700 shrink-0">
                            ${item.regaliasUSD.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.ventas} {item.ventas === 1 ? 'ejemplar' : 'ejemplares'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {/* Tabla de Últimas Transacciones */}
            {ventasActivas.length > 0 && (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Detalle de Operaciones Recientes
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <th className="py-2.5 px-4">Obra</th>
                        <th className="py-2.5 px-4">Comprador</th>
                        <th className="py-2.5 px-4">Pasarela</th>
                        <th className="py-2.5 px-4">Tu Regalía</th>
                        <th className="py-2.5 px-4">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {ventasActivas.slice(0, 10).map((v) => {
                        const confirmada =
                          v.estado === 'pagado' ||
                          v.estado === 'completado' ||
                          v.estado === 'approved';
                        return (
                          <tr key={v.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-4 font-semibold text-slate-900 max-w-xs truncate">
                              {v.libro_titulo}
                            </td>
                            <td className="py-2.5 px-4 text-slate-600">{v.comprador_email}</td>
                            <td className="py-2.5 px-4 uppercase text-[11px] font-bold text-slate-500">
                              {v.metodo_pago || 'Web'}
                            </td>
                            <td className="py-2.5 px-4 font-bold text-emerald-700">
                              $
                              {Number(
                                v.regalia_autor_usd || Number(v.monto_usd || 0) * 0.8
                              ).toFixed(2)}{' '}
                              USD
                            </td>
                            <td className="py-2.5 px-4">
                              {confirmada ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Confirmado
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
                                  <Clock className="w-3 h-3" />
                                  Pendiente
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
