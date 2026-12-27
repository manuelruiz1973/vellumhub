import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { pregunta, contextoCapitulo, textoSeleccionado, tituloLibro, autor } = await req.json();

    if (!pregunta) {
      return NextResponse.json({ error: 'Falta la pregunta del lector.' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY no configurada.' }, { status: 500 });
    }

    const promptCompleto = `Eres el Asistente Editorial Inteligente de VellumHub para el libro "${tituloLibro}" de ${autor}.
Tu función es ayudar al lector a comprender, resumir o profundizar en el contenido de la obra.
Reglas:
1. Basa tus respuestas principalmente en el contexto proporcionado del libro.
2. Si el lector seleccionó un fragmento específico, prioriza explicar ese fragmento.
3. Mantén un tono claro, didáctico y profesional. Responde en el mismo idioma en que te pregunta el lector.

${textoSeleccionado ? `FRAGMENTO SELECCIONADO POR EL LECTOR:\n"${textoSeleccionado}"\n\n` : ''}
CONTEXTO DE LA PÁGINA / CAPÍTULO ACTUAL:\n${contextoCapitulo?.slice(0, 6000) || 'No disponible'}\n\n
PREGUNTA DEL LECTOR:\n${pregunta}`;

        const url = [
      'https://generativelanguage.',
      'googleapis.com',
      '/v1beta/models/gemini-2.5-flash:generateContent?key=',
      apiKey,
    ].join('');

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptCompleto }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 800,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Error de Gemini API:', data);
      return NextResponse.json(
        { error: data.error?.message || 'Error al consultar Gemini.' },
        { status: response.status }
      );
    }

    const respuesta =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      'No pude generar una respuesta en este momento.';

    return NextResponse.json({ respuesta });
  } catch (error) {
    console.error('Error en chat-libro:', error);
    return NextResponse.json({ error: 'Error interno al consultar la IA.' }, { status: 500 });
  }
}
