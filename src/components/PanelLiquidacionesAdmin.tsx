'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Banknote, CheckCircle2, Clock, Loader2 } from 'lucide-react';

interface SolicitudRetiro {
  id: string;
  autor_email: string;
  autor_nombre: string;
  monto_solicitado: number;
  metodo_retiro: string;
  datos_cuenta: string;
  estado: string;
  comprobante_operacion?: string;
  created_at: string;
}

export default function PanelLiquidacionesAdmin() {
  const [solicitudes, setSolicitudes] = useState<SolicitudRetiro[]>([]);
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  const cargarSolicitudes = async () => {
    setCargando(true);
    const { data } = await supabase
      .from('solicitudes_retiro')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setSolicitudes(data);
    setCargando(false);
  };

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  const marcarComoPagado = async (id: string) => {
    const nroOperacion = window.prompt(
      'Ingresa el número de operación bancaria, Yape/Plin o ID de PayPal para el comprobante del autor:'
    );
    if (!nroOperacion || !nroOperacion.trim()) return;

    setProcesandoId(id);
    try {
      const { error } = await supabase
        .from('solicitudes_retiro')
        .update({
          estado: 'pagado',
          comprobante_operacion: nroOperacion.trim(),
          fecha_pago: new Date().toISOString(),
        })
        .eq('id', id);

      if (!error) {
           const solicitudActual = solicitudes.find((s) => s.id === id);
        if (solicitudActual?.autor_email) {
          fetch('/api/notificar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tipo: 'liquidacion_pagada',
              destinatario: solicitudActual.autor_email,
              datos: {
                nombreAutor: solicitudActual.autor_nombre,
                monto: solicitudActual.monto_solicitado,
                metodo: solicitudActual.metodo_retiro,
                operacion: nroOperacion.trim(),
              },
            }),
          }).catch(() => {});
        }
        setSolicitudes((prev) =>
          prev.map((s) =>
            s.id === id
              ? { ...s, estado: 'pagado', comprobante_operacion: nroOperacion.trim() }
              : s
          )
        );
      }
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <div className="mt-10 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="bg-[#0B192C] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-white">
          <Banknote className="w-5 h-5 text-amber-400" />
          <div>
            <h2 className="text-base font-bold">Liquidaciones de Regalías a Autores (80%)</h2>
            <p className="text-xs text-slate-400">
              Solicitudes de retiro pendientes de transferencia y comprobantes pagados
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300">
          {solicitudes.filter((s) => s.estado === 'pendiente').length} pendientes
        </span>
      </div>

      <div className="p-6">
        {cargando ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" /> Cargando solicitudes de retiro...
          </div>
        ) : solicitudes.length === 0 ? (
          <p className="text-center text-xs text-slate-500 py-6">
            Aún no hay solicitudes de retiro de regalías registradas por los autores.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                  <th className="py-3 px-4">Autor</th>
                  <th className="py-3 px-4">Método y Cuenta</th>
                  <th className="py-3 px-4">Monto (80%)</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {solicitudes.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{s.autor_nombre}</p>
                      <p className="text-[11px] text-slate-500">{s.autor_email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-[#0B192C] block">{s.metodo_retiro}</span>
                      <span className="text-[11px] text-slate-600">{s.datos_cuenta}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-extrabold text-emerald-700">
                        ${Number(s.monto_solicitado).toFixed(2)} USD
                      </p>
                      <p className="text-[11px] text-slate-500">
                        S/ {(Number(s.monto_solicitado) * 3.75).toFixed(2)} PEN
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      {s.estado === 'pagado' ? (
                        <div>
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Pagado
                          </span>
                          {s.comprobante_operacion && (
                            <p className="text-[10px] font-mono text-slate-500 mt-1">
                              Op: {s.comprobante_operacion}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                          <Clock className="w-3.5 h-3.5" /> Pendiente
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {s.estado === 'pendiente' && (
                        <button
                          type="button"
                          disabled={procesandoId === s.id}
                          onClick={() => marcarComoPagado(s.id)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-2 rounded-lg transition"
                        >
                          {procesandoId === s.id ? 'Guardando...' : 'Registrar Pago'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
