import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { accion, mensaje, libro, idioma } = await req.json();
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    // Prompt según la tarea solicitada
    let prompt = '';
    if (accion === 'resumen') {
      prompt = `Eres un editor literario experto de VellumHub. Genera un resumen atractivo y conciso en idioma "${idioma}" para el libro "${libro.titulo}" del autor ${libro.autor} (Categoría: ${libro.categoria} - ${libro.subcategoria}). Sinopsis base: "${libro.sinopsis}". Estructura tu respuesta en 3 viñetas muy breves: 1) Idea central, 2) Lo que aprenderás o vivirás, 3) Ideal para qué tipo de lector. Máximo 90 palabras en total.`;
    } else {
      prompt = `Eres el Asistente Oficial de VellumHub, una plataforma global de autopublicación donde los autores ganan el 80% de regalías y los lectores compran eBooks con tarjeta global o Yape/Plin (+51 904 017 098). Responde de forma amable, clara y breve (máximo 70 palabras) en idioma "${idioma}" a esta consulta del usuario: "${mensaje}". Si pregunta cómo publicar, guíalo a /publicar o /acceso. Si busca libros, recomiéndale explorar las categorías Ficción, No Ficción, Técnicos o Negocios.`;
    }

    if (!apiKey) {
      // Respuesta inteligente de respaldo si aún no se configura GEMINI_API_KEY
      if (accion === 'resumen') {
        return NextResponse.json({
          respuesta: `• Idea central: "${libro.titulo}" ofrece una perspectiva profunda dentro de ${libro.subcategoria}.\n• Qué encontrarás: Conceptos prácticos y narrativa envolvente desarrollada por ${libro.autor}.\n• Ideal para: Lectores apasionados por ${libro.categoria} que buscan contenido directo y aplicable.`,
        });
      }
      return NextResponse.json({
        respuesta:
          '¡Hola! Soy tu guía de VellumHub. Si eres autor, haz clic en "Publicar mi Libro Gratis" para subir tu obra y ganar el 80% de regalías. Si buscas lectura, filtra por categoría o idioma en el catálogo y escucha los resúmenes con nuestro narrador IA.',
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
      { respuesta: 'Ocurrió un error al consultar el asistente IA.' },
      { status: 500 }
    );
  }
}
