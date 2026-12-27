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
    } else if (accion === 'marketing_autor') {
      prompt = `Eres un director de marketing editorial y estratega de BookTok. El autor "${libro.autor || 'Autor Independiente'}" va a publicar el libro "${libro.titulo}" en la categoría "${libro.categoria} - ${libro.subcategoria}" (Idioma: ${libro.idiomaObra}). Idea base del autor: "${libro.sinopsis || 'Obra original de alto impacto'}".
Devuelve ÚNICAMENTE un JSON válido sin bloques markdown con exactamente estas 3 claves de texto en idioma "${idioma}":
{
  "sinopsisComercial": "Sinopsis persuasiva de 3 párrafos cortos lista para vender en tienda (máx 110 palabras)",
  "guionBookTok": "Guion viral de 30 segundos para TikTok/Reels con gancho inicial fuerte, desarrollo y llamado a la acción a VellumHub",
  "postRedes": "Publicación lista para Instagram y LinkedIn con 5 hashtags estratégicos"
}`;
    } else if (accion === 'podcast_libro') {
      prompt = `Eres el productor del podcast oficial de VellumHub. Crea un diálogo dinámico, natural y entretenido entre dos presentadores: "Sofia" (entusiasta, analítica) y "Mateo" (práctico, curioso) debatiendo sobre el libro "${libro.titulo}" de ${libro.autor} (Categoría: ${libro.categoria} - ${libro.subcategoria}). Sinopsis: "${libro.sinopsis}".
Devuelve ÚNICAMENTE un JSON válido sin bloques markdown con un arreglo "dialogo" de exactamente 6 intervenciones cortas (alternando Sofia y Mateo) en idioma "${idioma}":
{
  "dialogo": [
    { "locutor": "Sofia", "texto": "..." },
    { "locutor": "Mateo", "texto": "..." },
    { "locutor": "Sofia", "texto": "..." },
    { "locutor": "Mateo", "texto": "..." },
    { "locutor": "Sofia", "texto": "..." },
    { "locutor": "Mateo", "texto": "..." }
  ]
}`;
    } else if (accion === 'quiz_mentor') {
      prompt = `Eres un mentor académico y técnico de VellumHub. Crea un quiz de evaluación de exactamente 3 preguntas de opción múltiple basado en el libro "${libro.titulo}" de ${libro.autor}. Contexto: "${libro.sinopsis}".
Devuelve ÚNICAMENTE un JSON válido sin bloques markdown en idioma "${idioma}" con esta estructura:
{
  "preguntas": [
    {
      "pregunta": "...",
      "opciones": ["Opción A", "Opción B", "Opción C"],
      "correcta": 0
    }
  ]
}`;
    } else if (accion === 'traducir_obra') {
      prompt = `Eres un traductor literario y técnico profesional de VellumHub. Traduce con estilo editorial natural al idioma "${libro.idiomaDestino}" los siguientes textos del libro:
Título original: "${libro.titulo}"
Sinopsis original: "${libro.sinopsis}"
Fragmento / Capítulo 1: "${libro.capitulo || ''}"
Devuelve ÚNICAMENTE un JSON válido sin bloques markdown con estas 3 claves exactas:
{
  "tituloTraducido": "...",
  "sinopsisTraducida": "...",
  "capituloTraducido": "..."
}`; 
    } else if (accion === 'seo_autor') {
      prompt = `Eres un especialista en SEO editorial y posicionamiento en Amazon KDP y Google. Analiza el libro "${libro.titulo}" de ${libro.autor || 'Autor'} (Categoría: ${libro.categoria} - ${libro.subcategoria}, Idioma: ${libro.idiomaObra}). Sinopsis: "${libro.sinopsis || ''}".
Devuelve ÚNICAMENTE un JSON válido sin bloques markdown en idioma "${idioma}" con esta estructura:
{
  "keywords": ["palabra clave 1", "palabra clave 2", "palabra clave 3", "palabra clave 4", "palabra clave 5", "palabra clave 6", "palabra clave 7"],
       "metaDescripcion": "Descripción SEO persuasiva de máximo 150 caracteres para aparecer en Google",
      "publicoObjetivo": "Ej. Profesionales, emprendedores y estudiantes universitarios"
    }`;
    } else if (accion === 'traducir_bloque_lector') {
      prompt = `Eres un traductor editorial profesional. Traduce el siguiente fragmento del libro "${libro?.tituloLibro || 'Obra'}" al idioma ${libro?.idiomaDestino}.
Reglas estrictas:
1. Mantén exactamente los saltos de párrafo originales (\n\n).
2. Conserva el tono literario o terminología técnica según corresponda.
3. Devuelve ÚNICAMENTE el texto traducido, sin introducciones, comillas ni comentarios adicionales.

TEXTO A TRADUCIR:
${libro?.textoBloque}`;
    } else {
      prompt = `Eres el Asistente Oficial de VellumHub, una plataforma global de autopublicación donde los autores ganan el 80% de regalías. Responde de manera amable, clara y útil en idioma "${idioma}".`;
    }

    if (!apiKey) {
              if (accion === 'seo_autor') {
        return NextResponse.json({
          keywords: [
            libro.titulo.toLowerCase(),
            libro.subcategoria.toLowerCase(),
            `${libro.categoria.toLowerCase()} en ${libro.idiomaObra.toLowerCase()}`,
            'ebook recomendado',
            'libro digital',
            'vellumhub',
            'guia practica',
          ],
          metaDescripcion: `Lee "${libro.titulo}" de ${libro.autor || 'VellumHub'}. Obra destacada en ${libro.subcategoria} disponible en formato digital y audiolibro IA.`,
          publicoObjetivo: `Lectores interesados en ${libro.categoria} y ${libro.subcategoria}`,
        });
      }
              if (accion === 'traducir_obra') {
        const prefijo =
          libro.idiomaDestino === 'Inglés'
            ? '[EN Edition]'
            : libro.idiomaDestino === 'Portugués'
            ? '[Edição PT]'
            : '[Edición ES]';
        return NextResponse.json({
          tituloTraducido: `${prefijo} ${libro.titulo}`,
          sinopsisTraducida: `${prefijo} ${libro.sinopsis}`,
          capituloTraducido: libro.capitulo ? `${prefijo} ${libro.capitulo}` : '',
        });
      }
      if (accion === 'quiz_mentor') {
        return NextResponse.json({
          preguntas: [
            {
              pregunta: `¿Cuál es el enfoque principal propuesto en "${libro.titulo}" por ${libro.autor}?`,
              opciones: [
                'Aplicar metodologías estructuradas y prácticas de alto impacto',
                'Evitar el análisis técnico y depender únicamente de la intuición',
                'Limitar la mejora continua a procesos administrativos aislados',
              ],
              correcta: 0,
            },
            {
              pregunta: 'Según los principios de la obra, ¿qué factor resulta clave para lograr resultados sostenibles?',
              opciones: [
                'La improvisación diaria sin indicadores claros',
                'La disciplina operativa, medición y optimización constante',
                'Aumentar costos fijos sin validar el retorno',
              ],
              correcta: 1,
            },
            {
              pregunta: `¿Cómo se recomienda llevar a la práctica los conceptos de "${libro.titulo}"?`,
              opciones: [
                'Implementando pasos accionables medibles desde el primer día',
                'Esperando condiciones ideales antes de iniciar cualquier mejora',
                'Aplicando únicamente teoría sin seguimiento de resultados',
              ],
              correcta: 0,
            },
          ],
        });
      }
      if (accion === 'podcast_libro') {
        return NextResponse.json({
          dialogo: [
            {
              locutor: 'Sofia',
              texto: `¡Bienvenidos a VellumHub Podcast! Hoy analizamos una obra fascinante: "${libro.titulo}", escrita por ${libro.autor}.`,
            },
            {
              locutor: 'Mateo',
              texto: `Así es, Sofía. Me llamó mucho la atención su enfoque dentro de ${libro.subcategoria}. ¿Cuál dirías que es el gancho principal del libro?`,
            },
            {
              locutor: 'Sofia',
              texto: `Sin duda cómo aborda la esencia de la obra: ${libro.sinopsis} Lo hace de manera directa y atrapante.`,
            },
            {
              locutor: 'Mateo',
              texto: `Totalmente. Además, para quienes buscan lecturas de ${libro.categoria} que realmente aporten valor sin rodeos, este título da en el clavo.`,
            },
            {
              locutor: 'Sofia',
              texto: `Y lo mejor es que pueden leer el primer capítulo en el Lector Inmersivo o descargarlo al instante aquí en VellumHub.`,
            },
            {
              locutor: 'Mateo',
              texto: `Una recomendación imperdible de la semana. ¡No dejen de darle un vistazo!`,
            },
          ],
        });
      }
      if (accion === 'marketing_autor') {
        return NextResponse.json({
          sinopsisComercial: `Descubre "${libro.titulo}", la nueva obra de ${libro.autor || 'un autor visionario'} dentro de ${libro.subcategoria}. Diseñada para transformar tu perspectiva con ideas claras, ritmo envolvente y herramientas aplicables desde la primera página.`,
          guionBookTok: `🎬 GANCHO (0-3s): "Si te interesa ${libro.subcategoria}, detente y mira este libro..."\n📖 DESARROLLO (3-20s): "Acabo de publicar '${libro.titulo}' donde revelo paso a paso cómo dominar este tema."\n🚀 CIERRE (20-30s): "Encuéntralo hoy en VellumHub y lee el primer capítulo gratis."`,
          postRedes: `✨ ¡Ya disponible en todo el mundo! Te presento mi nuevo libro: "${libro.titulo}". Consíguelo hoy en VellumHub. 📚🚀 #VellumHub #BookTok #NuevosLibros`,
        });
      }
      if (accion === 'resumen') {
        return NextResponse.json({
          respuesta: `• Idea central: "${libro.titulo}" ofrece una perspectiva profunda dentro de ${libro.subcategoria}.\n• Qué encontrarás: Conceptos prácticos y narrativa envolvente desarrollada por ${libro.autor}.\n• Ideal para: Lectores apasionados por ${libro.categoria} que buscan contenido directo y aplicable.`,
        });
      }
      if (accion === 'chat_libro') {
        return NextResponse.json({
          respuesta: `Sobre "${libro.titulo}" (${libro.autor}): ${libro.sinopsis} Si deseas profundizar en los capítulos completos, puedes adquirir el eBook o escucharlo en nuestro Lector Inmersivo.`,
        });
      }
      return NextResponse.json({
        respuesta:
          '¡Hola! Soy tu guía de VellumHub. Haz clic en "Publicar mi Libro Gratis" para subir tu obra y ganar el 80% de regalías, o explora el catálogo global.',
      });
    }
    const url = [
      'https://generativelanguage.',
      'googleapis.com',
      '/v1beta/models/gemini-2.5-flash:generateContent?key=',
      apiKey,
    ].join('');

        const esJson = [
      'marketing_autor',
      'podcast_libro',
      'quiz_mentor',
      'traducir_obra',
      'seo_autor',
    ].includes(accion);

    const geminiRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        ...(esJson && {
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.3,
          },
        }),
      }),
    });

    const data = await geminiRes.json();
    const textoIA = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (
      accion === 'marketing_autor' ||
      accion === 'podcast_libro' ||
      accion === 'quiz_mentor' ||
      accion === 'traducir_obra' ||
      accion === 'seo_autor'
    ) {
      const limpio = textoIA.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(limpio);
      return NextResponse.json(parsed);
    }

    return NextResponse.json({
      respuesta: textoIA || 'No se pudo generar la respuesta en este momento.',
    });
  } catch (error) {
    console.error('Error en /api/ia:', error);
    return NextResponse.json(
      { respuesta: 'Ocurrió un error al consultar la IA.' },
      { status: 500 }
    );
  }
}
