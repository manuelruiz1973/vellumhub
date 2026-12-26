import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const body = await request.json();
        const { userId, nombreAutor, tituloLibro, sinopsis, precioUsd, portadaUrl, libroId } = body;

    if ((!userId && !nombreAutor) || !tituloLibro) {
      return NextResponse.json(
        { error: 'Faltan datos obligatorios del autor o del libro.' },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      return NextResponse.json(
        { error: 'Falta configurar RESEND_API_KEY en Vercel.' },
        { status: 500 }
      );
    }

    // Usamos la Service Role Key si está disponible para leer correos protegidos por RLS,
    // o la Anon Key como respaldo.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Obtener los datos del perfil del autor por userId o por nombre_publico
    let consultaPerfil = supabase
      .from('perfiles_autores')
      .select('id, nombre_publico, slug');

    if (userId) {
      consultaPerfil = consultaPerfil.eq('user_id', userId);
    } else {
      consultaPerfil = consultaPerfil.ilike('nombre_publico', nombreAutor.trim());
    }

    const { data: perfilAutor, error: errorPerfil } = await consultaPerfil.maybeSingle();


    if (errorPerfil || !perfilAutor) {
      return NextResponse.json({
        enviados: 0,
        mensaje: 'El autor aún no tiene perfil público creado.',
      });
    }

    // 2. Obtener todos los seguidores activos de este autor
    const { data: seguidores, error: errorSeguidores } = await supabase
      .from('seguidores_autores')
      .select('lector_email, lector_nombre')
      .eq('autor_id', perfilAutor.id)
      .eq('activo', true);

    if (errorSeguidores || !seguidores || seguidores.length === 0) {
      return NextResponse.json({
        enviados: 0,
        mensaje: 'Este autor aún no tiene seguidores registrados.',
      });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://vellumhubooks.com';
    const enlaceLibro = libroId ? `${siteUrl}/?libro=${libroId}` : `${siteUrl}/autor/${perfilAutor.slug}`;
    const enlaceAutor = `${siteUrl}/autor/${perfilAutor.slug}`;

    // 3. Construir plantilla HTML editorial (Oscuro y Dorado VellumHub)
    const generarHtmlCorreo = (nombreLector: string | null) => `
      <div style="font-family: Arial, sans-serif; background-color: #f8fafc; padding: 32px 16px; color: #0f172a;">
        <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0;">
          <div style="background-color: #0B1120; padding: 24px; text-align: center;">
            <span style="color: #ffffff; font-size: 22px; font-weight: bold;">
              Vellum<span style="color: #F59E0B;">Hub</span>
            </span>
            <p style="color: #94a3b8; font-size: 12px; margin: 6px 0 0;">
              Novedad Editorial Exclusiva
            </p>
          </div>

          <div style="padding: 28px 24px;">
            <p style="font-size: 15px; color: #334155; margin-top: 0;">
              Hola${nombreLector ? ` <strong>${nombreLector}</strong>` : ''},
            </p>
            <p style="font-size: 15px; color: #334155; line-height: 1.5;">
              <strong>${perfilAutor.nombre_publico}</strong>, a quien sigues en VellumHub, acaba de publicar una nueva obra:
            </p>

            <div style="background-color: #f1f5f9; border-radius: 12px; padding: 20px; margin: 20px 0; border-left: 4px solid #F59E0B;">
              ${
                portadaUrl
                  ? `<img src="${portadaUrl}" alt="${tituloLibro}" style="width: 120px; border-radius: 8px; margin-bottom: 14px; display: block;" />`
                  : ''
              }
              <h2 style="margin: 0 0 8px; font-size: 19px; color: #0B1120;">${tituloLibro}</h2>
              <p style="margin: 0 0 12px; font-size: 14px; color: #475569; line-height: 1.5;">
                ${sinopsis ? sinopsis.slice(0, 220) + (sinopsis.length > 220 ? '...' : '') : 'Disponible ahora en formato digital con herramientas de lectura asistida por IA.'}
              </p>
              ${
                precioUsd
                  ? `<p style="margin: 0; font-size: 16px; font-weight: bold; color: #0B1120;">Precio de lanzamiento: $${Number(precioUsd).toFixed(2)} USD</p>`
                  : ''
              }
            </div>

            <div style="text-align: center; margin: 28px 0 12px;">
              <a href="${enlaceLibro}" style="background-color: #F59E0B; color: #0B1120; text-decoration: none; font-weight: bold; padding: 14px 28px; border-radius: 10px; font-size: 14px; display: inline-block;">
                Ver Libro y Vista Previa
              </a>
            </div>
          </div>

          <div style="background-color: #f1f5f9; padding: 16px 24px; text-align: center; font-size: 12px; color: #64748b;">
            Recibes este aviso porque sigues a <a href="${enlaceAutor}" style="color: #0B1120; font-weight: bold;">${perfilAutor.nombre_publico}</a> en VellumHub.
          </div>
        </div>
      </div>
    `;

    // 4. Enviar correos mediante la API REST de Resend
    // Nota: Si aún no verificas tu dominio en Resend, usa 'VellumHub <onboarding@resend.dev>'
    const remitente = process.env.RESEND_FROM_EMAIL || 'VellumHub <onboarding@resend.dev>';
    let enviados = 0;

    for (const seguidor of seguidores) {
      const urlResend = ['https://', 'api.', 'resend.com', '/emails'].join('');
const resp = await fetch(urlResend, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: remitente,
          to: [seguidor.lector_email],
          subject: `Nuevo libro de ${perfilAutor.nombre_publico}: ${tituloLibro}`,
          html: generarHtmlCorreo(seguidor.lector_nombre),
        }),
      });

      if (resp.ok) enviados++;
    }

    return NextResponse.json({
      ok: true,
      enviados,
      totalSeguidores: seguidores.length,
    });
  } catch (error) {
    console.error('Error en /api/notificar-seguidores:', error);
    return NextResponse.json(
      { error: 'Error interno al enviar notificaciones a seguidores.' },
      { status: 500 }
    );
  }
}
