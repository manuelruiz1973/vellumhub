import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
    const supabaseServiceKey = (
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      ''
    ).trim();

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const url = new URL(req.url);
    const fuente = url.searchParams.get('fuente'); // 'mercadopago' | 'stripe'
    const rawBody = await req.text();

    // =========================================================================
    // 1. WEBHOOK DE MERCADOPAGO PERÚ (YAPE, PLIN, TARJETAS LOCALES)
    // =========================================================================
    if (fuente === 'mercadopago' || !fuente) {
      let bodyMP: any = {};
      try {
        bodyMP = JSON.parse(rawBody || '{}');
      } catch {
        bodyMP = {};
      }

      const tipoEvento = bodyMP.type || url.searchParams.get('topic');
      const paymentId = bodyMP.data?.id || url.searchParams.get('id');

      if (tipoEvento === 'payment' && paymentId) {
        const mpAccessToken = (process.env.MERCADOPAGO_ACCESS_TOKEN || '').trim();
        if (!mpAccessToken) {
          return NextResponse.json({ error: 'Falta MERCADOPAGO_ACCESS_TOKEN' }, { status: 500 });
        }

        // Consultar directamente a la API de MercadoPago para verificar autenticidad del pago
        const urlConsultaMP = `${['https://', 'api.', 'mercadopago.com', '/v1/payments/'].join('')}${paymentId}`;
        const respPago = await fetch(urlConsultaMP, {
          headers: {
            Authorization: `Bearer ${mpAccessToken}`,
          },
        });

        if (respPago.ok) {
          const pagoInfo = await respPago.json();

          // Si el pago fue aprobado (Yape, tarjeta, etc.), actualizamos la venta en Supabase
          if (pagoInfo.status === 'approved' && pagoInfo.external_reference) {
            const ventaId = String(pagoInfo.external_reference).trim();

            await supabase
              .from('ventas')
              .update({
                estado: 'pagado',
                metodo_pago: `mercadopago_${pagoInfo.payment_method_id || 'yape_tarjeta'}`,
              })
              .eq('id', ventaId);
          }
        }
      }

      return NextResponse.json({ received: true }, { status: 200 });
    }
    // =========================================================================
    // 2. WEBHOOK DE STRIPE INTERNACIONAL (USD)
    // =========================================================================
    if (fuente === 'stripe') {
      let eventoStripe: any = {};
      try {
        eventoStripe = JSON.parse(rawBody || '{}');
      } catch {
        return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
      }

      if (eventoStripe.type === 'checkout.session.completed') {
        const sesion = eventoStripe.data?.object;
        const ventaId = sesion?.client_reference_id || sesion?.metadata?.venta_id;

        if (sesion?.payment_status === 'paid' && ventaId) {
          await supabase
            .from('ventas')
            .update({
              estado: 'pagado',
              metodo_pago: 'stripe',
            })
            .eq('id', String(ventaId).trim());
        }
      }

      return NextResponse.json({ received: true }, { status: 200 });
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Error en webhook de pagos:', error);
    return NextResponse.json({ error: 'Error procesando webhook' }, { status: 500 });
  }
}

// MercadoPago también puede enviar peticiones GET de prueba al configurar la URL
export async function GET() {
  return NextResponse.json({ status: 'Webhook VellumHub activo' }, { status: 200 });
}
