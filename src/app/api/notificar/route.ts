import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { tipo, destinatario, datos } = body;

    if (!destinatario || !tipo) {
      return NextResponse.json({ error: 'Faltan parámetros de envío' }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const remitente =
      process.env.EMAIL_REMITENTE ||
      process.env.RESEND_FROM_EMAIL ||
      'VellumHub <ventas@vellumhubooks.com>'


    if (!apiKey) {
      console.warn('RESEND_API_KEY no configurada; omitiendo envío:', tipo, destinatario);
      return NextResponse.json({ ok: true, simulado: true });
    }

    const sitioBase = ['https://', 'vellumhubooks.com'].join('');
    let asunto = '';
    let contenidoHtml = '';

      if (tipo === 'comprobante_compra') {
    const urlAcceso = datos.ventaId
      ? `${sitioBase}/compra-exitosa?venta_id=${datos.ventaId}`
      : sitioBase;
    asunto = `✅ Tu acceso a "${datos.tituloLibro}" está listo — VellumHub`;
    contenidoHtml = `
      <h2 style="color:#0B192C;margin:0 0 12px;">¡Gracias por tu compra en VellumHub!</h2>
      <p style="color:#334155;font-size:14px;line-height:1.6;">
        Tu pago ha sido confirmado. Ya tienes acceso inmediato a la lectura inmersiva con IA y audio de tu obra:
      </p>
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:16px;margin:16px 0;">
        <p style="margin:0;font-weight:bold;color:#0B192C;font-size:15px;">${datos.tituloLibro}</p>
        <p style="margin:6px 0 0;color:#64748B;font-size:13px;">Monto pagado: <strong>$${Number(datos.monto || 0).toFixed(2)} USD</strong></p>
      </div>
      <a href="${urlAcceso}" style="display:inline-block;background:#0B192C;color:#FBBF24;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px;font-size:14px;">
        Abrir mi Biblioteca en VellumHub →
      </a>
      `;
    } else if (tipo === 'alerta_venta_autor') {
      const regalia80 = (Number(datos.monto || 0) * 0.8).toFixed(2);
      asunto = `🎉 ¡Nueva venta! Ganaste $${regalia80} USD por "${datos.tituloLibro}"`;
      contenidoHtml = `
        <h2 style="color:#0B192C;margin:0 0 12px;">¡Felicitaciones, ${datos.nombreAutor || 'Autor'}!</h2>
        <p style="color:#334155;font-size:14px;line-height:1.6;">
          Un nuevo lector acaba de adquirir tu obra en <strong>VellumHub</strong>:
        </p>
        <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;padding:16px;margin:16px 0;">
          <p style="margin:0;font-weight:bold;color:#065F46;font-size:15px;">${datos.tituloLibro}</p>
          <p style="margin:6px 0 0;color:#047857;font-size:14px;">Tu regalía neta (80%): <strong>+$${regalia80} USD</strong></p>
        </div>
        <a href="${sitioBase}/panel-autor" style="display:inline-block;background:#0B192C;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px;font-size:13px;">
          Ver mis Estadísticas y Retiros →
        </a>
      `;
    } else if (tipo === 'liquidacion_pagada') {
      asunto = `💸 Transferencia confirmada: $${Number(datos.monto || 0).toFixed(2)} USD de tus regalías — VellumHub`;
      contenidoHtml = `
        <h2 style="color:#0B192C;margin:0 0 12px;">¡Tu liquidación de regalías ha sido abonada!</h2>
        <p style="color:#334155;font-size:14px;line-height:1.6;">
          Hola <strong>${datos.nombreAutor}</strong>, hemos procesado exitosamente el pago de tus regalías acumuladas (80%):
        </p>
        <div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:16px;margin:16px 0;">
          <p style="margin:0;color:#92400E;font-size:14px;">Monto transferido: <strong>$${Number(datos.monto || 0).toFixed(2)} USD</strong> (≈ S/ ${(Number(datos.monto || 0) * 3.75).toFixed(2)} PEN)</p>
          <p style="margin:6px 0 0;color:#78350F;font-size:13px;">Método: ${datos.metodo}</p>
          <p style="margin:6px 0 0;color:#0B192C;font-size:13px;">N° de Operación / Comprobante: <strong>${datos.operacion}</strong></p>
        </div>
        <p style="color:#64748B;font-size:12px;">Gracias por publicar tu conocimiento con VellumHub.</p>
      `;
    }

    const htmlPlantilla = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">
        <div style="background:#0B192C;padding:20px 24px;color:#FFFFFF;font-weight:bold;font-size:18px;">
          Vellum<span style="color:#F59E0B;">Hub</span> <span style="font-size:11px;font-weight:normal;color:#94A3B8;margin-left:8px;">Global Digital Publishing</span>
        </div>
        <div style="padding:24px;">${contenidoHtml}</div>
        <div style="background:#F8FAFC;padding:14px 24px;border-top:1px solid #E2E8F0;font-size:11px;color:#94A3B8;text-align:center;">
          VellumHub • Plataforma de Autopublicación y Lectura Inmersiva • vellumhubooks.com
        </div>
      </div>
    `;

    const urlResend = ['https://', 'api.', 'resend.com', '/emails'].join('');
    const res = await fetch(urlResend, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: remitente,
        to: [destinatario],
        subject: asunto,
        html: htmlPlantilla,
      }),
    });

    const data = await res.json();
    return NextResponse.json({ ok: res.ok, data });
  } catch (error) {
    console.error('Error enviando notificación:', error);
    return NextResponse.json({ error: 'Error interno al enviar correo' }, { status: 500 });
  }
}
