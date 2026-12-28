import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const {
      libroId,
      titulo,
      autor = 'Autor VellumHub',
      precioUSD,
      descuentoPorcentaje = 0,
      codigoCupon = '',
      compradorEmail,
      metodo,
    } = await req.json();

    if (!titulo || !compradorEmail) {
      return NextResponse.json(
        { error: 'Faltan datos del libro o correo del comprador.' },
        { status: 400 }
      );
    }

    const supabase = createClient(
      (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim(),
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim()
    );

    const factorDescuento = 1 - Math.min(90, Math.max(0, Number(descuentoPorcentaje))) / 100;
    const montoOriginal = Number(precioUSD) || 0;
    const monto = Number((montoOriginal * factorDescuento).toFixed(2));
    const regaliaAutor = Number((monto * 0.8).toFixed(2));
    const comisionPlataforma = Number((monto * 0.2).toFixed(2));

    // 1. Registrar la intención de venta en Supabase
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

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://vellumhubooks.com').replace(/\/$/, '');
  if (metodo === 'yape') {
    return NextResponse.json({ ok: true, ventaId: venta.id });
  }
    // 2. Cobro automático en Soles (PEN) con Yape, Plin y Tarjetas vía MercadoPago Perú
    if (metodo === 'mercadopago') {
      const mpAccessToken = (process.env.MERCADOPAGO_ACCESS_TOKEN || '').trim();
      if (!mpAccessToken) {
        return NextResponse.json(
          { error: 'Falta configurar MERCADOPAGO_ACCESS_TOKEN en Vercel.' },
          { status: 500 }
        );
      }

      const precioPEN = Math.max(2, Number((monto * 3.75).toFixed(2)));
      const urlMP = ['https://', 'api.', 'mercadopago.com', '/checkout/preferences'].join('');

      const respMP = await fetch(urlMP, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${mpAccessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: [
            {
              id: String(libroId),
              title: `${titulo} (${autor})`,
              description: codigoCupon
                ? `VellumHub • Cupón ${codigoCupon} (-${descuentoPorcentaje}%)`
                : 'eBook Digital + Audiolibro IA • VellumHub',
              quantity: 1,
              currency_id: 'PEN',
              unit_price: precioPEN,
            },
          ],
          payer: {
            email: compradorEmail.trim(),
          },
          back_urls: {
            success: `${siteUrl}/compra-exitosa?venta_id=${venta.id}&libro=${libroId}&email=${encodeURIComponent(compradorEmail)}&metodo=mercadopago`,
            failure: `${siteUrl}/?pago=fallido`,
            pending: `${siteUrl}/compra-exitosa?venta_id=${venta.id}&libro=${libroId}&email=${encodeURIComponent(compradorEmail)}&estado=pendiente`,
          },
          auto_return: 'approved',
          external_reference: String(venta.id),
          notification_url: `${siteUrl}/api/webhooks/pagos?fuente=mercadopago`,
        }),
      });

      const dataMP = await respMP.json();

      if (!respMP.ok || !dataMP.init_point) {
        console.error('Error MercadoPago:', dataMP);
        return NextResponse.json(
          { error: dataMP.message || 'No se pudo generar el cobro con MercadoPago / Yape.' },
          { status: 500 }
        );
      }

      return NextResponse.json({ url: dataMP.init_point });
    }

    // 3. Cobro Internacional en Dólares (USD) con Stripe
    const stripeKey = (process.env.STRIPE_SECRET_KEY || '').trim();
    if (!stripeKey) {
      return NextResponse.json(
        { error: 'Falta configurar STRIPE_SECRET_KEY en Vercel.' },
        { status: 500 }
      );
    }

    const paramsStripe = new URLSearchParams();
    paramsStripe.append('mode', 'payment');
    paramsStripe.append('client_reference_id', String(venta.id));
    paramsStripe.append('customer_email', compradorEmail.trim());
    paramsStripe.append(
      'success_url',
      `${siteUrl}/compra-exitosa?venta_id=${venta.id}&libro=${libroId}&email=${encodeURIComponent(compradorEmail)}&metodo=stripe`
    );
    paramsStripe.append('cancel_url', `${siteUrl}/?pago=cancelado`);
    paramsStripe.append('line_items[0][price_data][currency]', 'usd');
    paramsStripe.append('line_items[0][price_data][product_data][name]', `${titulo} - ${autor}`);
    paramsStripe.append(
      'line_items[0][price_data][unit_amount]',
      String(Math.max(50, Math.round(monto * 100)))
    );
    paramsStripe.append('line_items[0][quantity]', '1');

    const urlStripe = ['https://', 'api.', 'stripe.com', '/v1/checkout/sessions'].join('');
    const respStripe = await fetch(urlStripe, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: paramsStripe.toString(),
    });

    const dataStripe = await respStripe.json();
    if (!respStripe.ok || !dataStripe.url) {
      return NextResponse.json(
        { error: dataStripe.error?.message || 'Error iniciando Stripe.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: dataStripe.url });
  } catch (err) {
    console.error('Error en /api/checkout:', err);
    return NextResponse.json({ error: 'Error interno en checkout.' }, { status: 500 });
  }
}
