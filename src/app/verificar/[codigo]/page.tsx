import React, { Suspense } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import { CheckCircle2, XCircle, Award, BookOpen, Calendar, ShieldCheck, Loader2 } from 'lucide-react';

async function ContenidoCertificado({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  const codigoLimpio = decodeURIComponent(codigo).trim().toUpperCase();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  );

  const { data: cert } = await supabase
    .from('certificados')
    .select('*')
    .eq('codigo', codigoLimpio)
    .single();

  return (
    <div className="max-w-xl w-full bg-white text-slate-900 rounded-3xl p-8 shadow-2xl border-4 border-amber-500/80">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
        <div className="flex items-center gap-2">
          <Award className="w-7 h-7 text-amber-600" />
          <span className="font-extrabold tracking-wider text-sm text-[#0B192C]">
            VELLUMHUB CREDENTIAL VERIFIER
          </span>
        </div>
        <span className="text-xs font-mono bg-slate-100 px-3 py-1 rounded-full font-bold text-slate-700">
          {codigoLimpio}
        </span>
      </div>

      {cert ? (
        <div className="space-y-6">
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
            <div>
              <h1 className="font-extrabold text-base">Certificado Auténtico y Verificado</h1>
              <p className="text-xs text-emerald-700">
                Esta credencial digital fue emitida oficialmente por VellumHub tras aprobar la evaluación de comprensión lectora.
              </p>
            </div>
          </div>

          <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Otorgado a</p>
              <p className="text-2xl font-serif font-bold text-[#0B192C]">{cert.nombre_lector}</p>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Obra Aprobada</p>
              <p className="text-base font-bold text-slate-800 flex items-center gap-2 mt-0.5">
                <BookOpen className="w-4 h-4 text-amber-600 shrink-0" />
                {cert.titulo_libro}
              </p>
              <p className="text-xs text-slate-500 ml-6">Autor: {cert.autor_libro}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200 text-xs">
              <div>
                <p className="text-slate-400 font-semibold">Calificación Mentor IA</p>
                <p className="font-bold text-slate-800 mt-0.5 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  {cert.puntaje} / {cert.total_preguntas} aciertos
                </p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Fecha de Emisión</p>
                <p className="font-bold text-slate-800 mt-0.5 flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-amber-600" />
                  {new Date(cert.fecha_emision).toLocaleDateString('es-PE', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 space-y-3">
          <XCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h1 className="text-lg font-extrabold text-slate-900">Código de Certificado No Encontrado</h1>
          <p className="text-xs text-slate-500">
            No existe ninguna credencial registrada con el identificador <strong>{codigoLimpio}</strong>.
          </p>
        </div>
      )}

      <div className="mt-8 pt-4 border-t border-slate-200 flex justify-between items-center text-xs">
        <span className="text-slate-400">vellumhubooks.com</span>
        <Link href="/" className="font-bold text-[#0B192C] hover:underline">
          Explorar Catálogo →
        </Link>
      </div>
    </div>
  );
}

export default function VerificarCertificadoPage({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#0B192C] text-slate-100 flex flex-col items-center justify-center p-6">
      <Suspense
        fallback={
          <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
            <Loader2 className="w-5 h-5 animate-spin" />
            Verificando credencial en VellumHub...
          </div>
        }
      >
        <ContenidoCertificado params={params} />
      </Suspense>
    </div>
  );
}
