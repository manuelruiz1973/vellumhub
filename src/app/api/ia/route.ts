import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { accion, mensaje, libro, idioma } = await req.json();
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    let prompt = '';
    if (accion === 'resumen') {
      prompt = `Eres un editor literario experto de VellumHub. Genera un resumen atractivo y conciso en idioma "${idioma}" para el libro "${libro.titulo}" del autor ${libro.autor} (Categoría: ${libro.categoria} - ${libro.subcategoria}). Sinopsis base: "${libro.sinopsis}". Estructura tu respuesta en 3 viñetas muy breves: 1) Idea central, 2) Lo que aprenderás o vivirás, 3) Ideal para qué tipo de lector. Máximo 90 palabras en total.`;
    } else if (accion === 'chat_libro') {
      prompt = `Eres la voz inteligente del libro "${libro.titulo}", escrito por ${libro.autor} (${libro.categoria} - ${libro.subcategoria}). Responde en idioma "${idioma}" a la pregunta del lector basándote en el siguiente contexto oficial de la obra:
Sinopsis: "${libro.sinopsis}"
Fragmento / Capítulo 1: "${libro.capitulo || 'No disponible aún'}"
Pregunta del lector: "${mensaje}"
Reglas: Responde en primera persona como la obra o como su guía experto, de forma clara, didáctica y sin inventar datos fuera del contexto (máximo 85 palabras).`;
    } else {
      prompt = `Eres el Asistente Oficial de VellumHub, una plataforma global de autopublicación donde los autores ganan el 80% de regalías y los lectores compran eBooks con tarjeta global o Yape/Plin (+51 904 017 098). Responde de forma amable, clara y breve (máximo 70 palabras) en idioma "${idioma}" a esta consulta del usuario: "${mensaje}".`;
    }

    if (!apiKey) {
      if (accion === 'resumen') {
        return NextResponse.json({
          respuesta: `• Idea central: "${libro.titulo}" ofrece una perspectiva profunda dentro de ${libro.subcategoria}.\n• Qué encontrarás: Conceptos prácticos y narrativa envolvente desarrollada por ${libro.autor}.\n• Ideal para: Lectores apasionados por ${libro.categoria} que buscan contenido directo y aplicable.`,
        });
      }
      if (accion === 'chat_libro') {
        return NextResponse.json({
          respuesta: `Sobre "${libro.titulo}" (${libro.autor}): ${libro.sinopsis} Si deseas profundizar en los capítulos completos y aplicar cada concepto, puedes adquirir el eBook o escucharlo en nuestro Lector Inmersivo.`,
        });
      }
      return NextResponse.json({
        respuesta:
          '¡Hola! Soy tu guía de VellumHub. Si eres autor, haz clic en "Publicar mi Libro Gratis" para subir tu obra y ganar el 80% de regalías. Si buscas lectura, filtra por categoría o idioma en el catálogo.',
      });
    }

    const geminiRes = await fetch(
      `https://googleapis.com{apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await geminiRes.json();
    const textoIA =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'No se pudo generar la respuesta en este momento.';

    return NextResponse.json({ respuesta: textoIA });
  } catch {
    return NextResponse.json(
      { respuesta: 'Ocurrió un error al consultar la IA del libro.' },
      { status: 500 }
    );
  }
}
