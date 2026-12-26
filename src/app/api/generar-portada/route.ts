import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Falta el prompt' }, { status: 400 });
    }

    const seed = Math.floor(Math.random() * 999999);
    const urlBase = ['https://', 'image.', 'pollinations.ai', '/prompt/'].join('');
    const urlCompleta = `${urlBase}${encodeURIComponent(
      prompt
    )}?width=800&height=1200&seed=${seed}&nologo=true&model=flux`;

    const respuesta = await fetch(urlCompleta, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });

    if (!respuesta.ok) {
      return NextResponse.json({ error: 'Servicio ocupado' }, { status: 502 });
    }

    const arrayBuffer = await respuesta.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const dataUrl = `data:image/jpeg;base64,${base64}`;

    return NextResponse.json({ imagenBase64: dataUrl });
  } catch (error) {
    console.error('Error generando portada en servidor:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
