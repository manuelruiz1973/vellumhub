import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const { libroId, titulo, precioUSD, compradorEmail, metodo } = await req.json();

    const supabase = createClient(
      (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim(),
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim()
    );

    const monto = Number(precioUSD) || 0;
    const regaliaAutor = Number((monto * 0.8).toFixed(2));
    const comisionPlataforma = Number((monto * 0.2).toFixed(2));

    const { data: venta, error } = await supabase
      .from('ventas')
      .insert([
        {
          libro_id: libroId && String(libroId).length > 10 ? libroId : null,
          libro_titulo: titulo,
          comprador_email: compradorEmail,
          metodo_pago: metodo,
          monto_usd: monto,
          regalia_autor_usd: regaliaAutor,
          comision_plataforma_usd: comisionPlataforma,
          estado: 'pendiente',
        },
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').trim();
    return NextResponse.json({ url: `${siteUrl}/compra-exitosa?venta_id=${venta.id}` });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error procesando orden';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
