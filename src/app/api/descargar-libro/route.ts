import { NextResponse } from 'next/server';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { createClient } from '@supabase/supabase-js';
import { PDFDocument } from 'pdf-lib';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${(process.env.R2_ACCOUNT_ID || '').trim()}.r2.cloudflarestorage.com`,
  forcePathStyle: true,
  credentials: {
    accessKeyId: (process.env.R2_ACCESS_KEY_ID || '').trim(),
    secretAccessKey: (process.env.R2_SECRET_ACCESS_KEY || '').trim(),
  },
});

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function insertarPortadaEnPdf(
  pdfBuffer: Buffer,
  imgBuffer: Buffer
): Promise<Buffer> {
  const isPng =
    imgBuffer[0] === 0x89 &&
    imgBuffer[1] === 0x50 &&
    imgBuffer[2] === 0x4e &&
    imgBuffer[3] === 0x47;
  const isJpg =
    imgBuffer[0] === 0xff &&
    imgBuffer[1] === 0xd8 &&
    imgBuffer[2] === 0xff;

  if (!isPng && !isJpg) {
    return pdfBuffer;
  }

  const pdfDoc = await PDFDocument.load(pdfBuffer);
  const embeddedImg = isPng
    ? await pdfDoc.embedPng(imgBuffer)
    : await pdfDoc.embedJpg(imgBuffer);

  const firstPage = pdfDoc.getPage(0);
  const { width, height } = firstPage
    ? firstPage.getSize()
    : { width: 595, height: 842 };

  const coverPage = pdfDoc.insertPage(0, [width, height]);
  coverPage.drawImage(embeddedImg, { x: 0, y: 0, width, height });

  const savedBytes = await pdfDoc.save();
  return Buffer.from(savedBytes);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ventaId = searchParams.get('venta_id');

    if (!ventaId) {
      return NextResponse.json({ error: 'Falta venta_id' }, { status: 400 });
    }

    const { data: venta } = await supabaseAdmin
      .from('ventas')
      .select('libro_id, libro_titulo, estado')
      .eq('id', ventaId)
      .single();

    if (!venta || venta.estado !== 'pagado') {
      return NextResponse.json({ error: 'Compra no verificada' }, { status: 403 });
    }

    const { data: libro } = await supabaseAdmin
      .from('libros')
      .select('titulo, manuscrito_url, portada_url')
      .eq('id', venta.libro_id)
      .single();

    if (!libro?.manuscrito_url) {
      return NextResponse.json({ error: 'Archivo no disponible' }, { status: 404 });
    }

    let fileBuffer: Buffer;
    const rawKey = String(libro.manuscrito_url);
    let ext = 'pdf';

    if (rawKey.startsWith('r2:')) {
      const cleanKey = rawKey.replace(/^r2:/, '');
      ext = cleanKey.split('.').pop()?.toLowerCase() || 'pdf';
      const bucketName = process.env.R2_BUCKET_NAME || 'vellumhub-libros';
      const obj = await r2Client.send(
        new GetObjectCommand({ Bucket: bucketName, Key: cleanKey })
      );
      const byteArray = await obj.Body!.transformToByteArray();
      fileBuffer = Buffer.from(byteArray);
    } else {
      const res = await fetch(rawKey);
      ext = rawKey.split('?')[0].split('.').pop()?.toLowerCase() || 'pdf';
      fileBuffer = Buffer.from(await res.arrayBuffer());
    }

    if (ext === 'pdf' && libro.portada_url) {
      try {
        const imgRes = await fetch(libro.portada_url);
        if (imgRes.ok) {
          const imgBuffer = Buffer.from(await imgRes.arrayBuffer());
          fileBuffer = await insertarPortadaEnPdf(fileBuffer, imgBuffer);
        }
      } catch (err) {
        console.error('No se pudo incrustar portada en PDF, enviando original:', err);
      }
    }

    const nombreArchivo = `${(libro.titulo || 'Libro_VellumHub')
      .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ _-]/g, '')
      .trim()
      .replace(/\s+/g, '_')}.${ext}`;

    const mimeType =
      ext === 'pdf'
        ? 'application/pdf'
        : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    return new Response(new Uint8Array(fileBuffer), {
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
      },
    });
  } catch (error) {
    console.error('Error en descargar-libro:', error);
    return NextResponse.json({ error: 'Error procesando la descarga' }, { status: 500 });
  }
}
