'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Download, BookOpen, ArrowLeft, Loader2, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import NarradorLibro from '@/components/NarradorLibro';
import LectorInmersivo from '@/components/LectorInmersivo';

function ContenidoCompraExitosa() {
  const searchParams = useSearchParams();
  const ventaId = searchParams.get('venta_id');
  const [libroTitulo, setLibroTitulo] = useState<string>('');
  const [libroAutor, setLibroAutor] = useState<string>('Autor VellumHub');
  const [textoNarracion, setTextoNarracion] = useState<string>('');
  const [estadoPago, setEstadoPago] = useState<string>('pendiente');
  const [descargaUrl, setDescargaUrl] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [abrirLector, setAbrirLector] = useState(false);

  useEffect(() => {
    async function verificarYPrepararDescarga() {
      if (!ventaId) {
        setCargando(false);
        return;
      }

      const { data: venta } = await supabase
        .from('ventas')
   .select('libro_id, libro_titulo, estado, monto_usd, comprador_email')
        .eq('id', ventaId)
        .single();

      if (venta) {
        setLibroTitulo(venta.libro_titulo);
        setEstadoPago(venta.estado);

             if (venta.estado === 'pagado' && venta.libro_id) {
        // Acreditar comisión de afiliado (15%) si llegó con enlace de referido
        const refGuardado = localStorage.getItem('vh_afiliado_ref');
        const yaAcreditado = sessionStorage.getItem(`vh_comision_${ventaId}`);
        if (refGuardado && !yaAcreditado) {
          try {
            const { codigo, expira } = JSON.parse(refGuardado);
            if (Date.now() < expira && codigo) {
              sessionStorage.setItem(`vh_comision_${ventaId}`, '1');
             const montoVenta = Number(venta.monto_usd || 15);
              const comision = Number((montoVenta * 0.15).toFixed(2));

              await supabase.from('conversiones_afiliados').insert({
                codigo_referido: codigo,
                titulo_libro: venta.libro_titulo,
                monto_venta: montoVenta,
                comision_ganada: comision,
              });

              const { data: afiliado } = await supabase
                .from('afiliados_embajadores')
                .select('id, ventas_generadas, comision_acumulada')
                .eq('codigo_referido', codigo)
                .single();

              if (afiliado) {
                await supabase
                  .from('afiliados_embajadores')
                  .update({
                    ventas_generadas: (afiliado.ventas_generadas || 0) + 1,
                    comision_acumulada: Number(afiliado.comision_acumulada || 0) + comision,
                  })
                  .eq('id', afiliado.id);
              }
            }
          } catch {}
        }
             const correoEnviado = sessionStorage.getItem(`vh_mail_${ventaId}`);
     if (venta.comprador_email && !correoEnviado) {
       sessionStorage.setItem(`vh_mail_${ventaId}`, '1');
       fetch('/api/notificar', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
           tipo: 'comprobante_compra',
           destinatario: venta.comprador_email,
           datos: {
             tituloLibro: venta.libro_titulo,
            monto: venta.monto_usd || 15,
           },
         }),
       }).catch(() => {});
     }
          const { data: libro } = await supabase
            .from('libros')
            .select('autor, sinopsis, capitulo_muestra, manuscrito_url')
            .eq('id', venta.libro_id)
            .single();

          if (libro) {
            setLibroAutor(libro.autor || 'Autor VellumHub');
            setTextoNarracion(libro.capitulo_muestra || libro.sinopsis || '');

            if (libro.manuscrito_url) {
              if (libro.manuscrito_url.startsWith('r2:')) {
                const resDl = await fetch('/api/r2', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    accion: 'download',
                    fileKey: libro.manuscrito_url,
                  }),
                });
                const dlData = await resDl.json();
                if (dlData.downloadUrl) setDescargaUrl(dlData.downloadUrl);
              } else {
                const { data: signed } = await supabase.storage
                  .from('manuscritos')
                  .createSignedUrl(libro.manuscrito_url, 3600);
                if (signed?.signedUrl) setDescargaUrl(signed.signedUrl);
              }
            }
          }
        }
      }
      setCargando(false);
    }

    verificarYPrepararDescarga();
  }, [ventaId]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 max-w-xl w-full text-center shadow-lg">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="bg-amber-500 text-[#0B192C] p-1.5 rounded-lg">
            <BookOpen className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold text-[#0B192C]">
            Vellum<span className="text-amber-500">Hub</span>
          </span>
        </div>

        {cargando ? (
          <div className="py-10 flex flex-col items-center gap-3 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-[#0B192C]" />
            <p className="text-sm">Verificando estado de tu orden...</p>
          </div>
        ) : estadoPago !== 'pagado' ? (
          <>
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-9 h-9" />
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900">Pago en verificación</h1>
            <p className="text-slate-600 text-sm mt-2">
              Hemos registrado tu orden. Si ya realizaste tu transferencia por{' '}
              <strong>Yape o Plin al +51 904 017 098</strong>, el administrador la validará en
              breve.
            </p>

            {libroTitulo && (
              <div className="mt-5 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-400 uppercase font-bold">Obra solicitada</p>
                <p className="text-base font-bold text-[#0B192C] mt-0.5">{libroTitulo}</p>
              </div>
            )}

            <div className="mt-6 space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-[#0B192C] hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition text-sm"
              >
                Ya pagué • Actualizar estado
              </button>

              <Link
                href="/"
                className="w-full inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0B192C] py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver al catálogo global
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900">¡Pago aprobado con éxito!</h1>
            <p className="text-slate-600 text-sm mt-2">
              Descarga tu archivo o escúchalo directamente con el Narrador IA.
            </p>

            {libroTitulo && (
              <div className="mt-5 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-400 uppercase font-bold">Obra adquirida</p>
                <p className="text-base font-bold text-[#0B192C] mt-0.5">{libroTitulo}</p>
              </div>
            )}

            {textoNarracion && (
              <div className="mt-4 text-left space-y-3">
                <NarradorLibro
                  titulo={libroTitulo}
                  autor={libroAutor}
                  texto={textoNarracion}
                  idioma="es"
                />

                <button
                  type="button"
                  onClick={() => setAbrirLector(true)}
                  className="w-full bg-[#0B192C] hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition"
                >
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  Abrir Lector Inmersivo (Modo Sepia / Noche / Letra)
                </button>

                {abrirLector && (
                  <LectorInmersivo
                    titulo={libroTitulo}
                    autor={libroAutor}
                    contenido={textoNarracion}
                    idioma="es"
                    onCerrar={() => setAbrirLector(false)}
                  />
                )}
              </div>
            )}

            <div className="mt-6 space-y-3">
              {descargaUrl ? (
                <a
                  href={descargaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-amber-500 hover:bg-amber-400 text-[#0B192C] font-extrabold py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-sm"
                >
                  <Download className="w-5 h-5" />
                  Descargar eBook Ahora (PDF / EPUB)
                </a>
              ) : (
                <p className="text-xs text-slate-500 bg-amber-50 border border-amber-200 p-3 rounded-xl">
                  Este título de demostración no tiene un archivo adjunto en Storage.
                </p>
              )}

              <Link
                href="/"
                className="w-full inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0B192C] py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver al catálogo global
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function CompraExitosaPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Cargando...</div>}>
      <ContenidoCompraExitosa />
    </Suspense>
  );
}
