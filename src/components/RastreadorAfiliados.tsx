'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function RastreadorAfiliados() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (!ref) return;

    const codigoLimpio = ref.trim().toUpperCase();
    const yaContado = sessionStorage.getItem(`vh_ref_clic_${codigoLimpio}`);

    // Guardar el código de afiliado en localStorage por 30 días
    const expira = Date.now() + 30 * 24 * 60 * 60 * 1000;
    localStorage.setItem('vh_afiliado_ref', JSON.stringify({ codigo: codigoLimpio, expira }));

    if (!yaContado) {
      sessionStorage.setItem(`vh_ref_clic_${codigoLimpio}`, '1');
      supabase
        .from('afiliados_embajadores')
        .select('id, clics_totales')
        .eq('codigo_referido', codigoLimpio)
        .single()
        .then(({ data }) => {
          if (data) {
            supabase
              .from('afiliados_embajadores')
              .update({ clics_totales: (data.clics_totales || 0) + 1 })
              .eq('id', data.id);
          }
        });
    }
  }, [searchParams]);

  return null;
}
