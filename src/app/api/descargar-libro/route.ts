import { NextResponse } from 'next/server';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { createClient } from '@supabase/supabase-js';
import JSZip from 'jszip';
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

async function insertarPortadaEnDocx(
  docxBuffer: Buffer,
  imgBuffer: Buffer,
  imgExt: 'png' | 'jpeg'
): Promise<Buffer> {
  const zip = await JSZip.loadAsync(docxBuffer);
  const mediaName = `cover_auto.${imgExt}`;
  zip.file(`word/media/${mediaName}`, imgBuffer);

  // 1. Registrar tipo MIME en [Content_Types].xml
  let contentTypes = await zip.file('[Content_Types].xml')?.async('string');
  if (contentTypes && !contentTypes.includes(`Extension="${imgExt}"`)) {
    const mime = imgExt === 'png' ? 'image/png' : 'image/jpeg';
    contentTypes = contentTypes.replace(
      '</Types>',
      `<Default Extension="${imgExt}" ContentType="${mime}"/></Types>`
    );
    zip.file('[Content_Types].xml', contentTypes);
  }

  // 2. Registrar relación de imagen en word/_rels/document.xml.rels
  let rels = await zip.file('word/_rels/document.xml.rels')?.async('string');
  const rId = 'rIdCoverAuto999';
  if (rels) {
    rels = rels.replace(
      '</Relationships>',
      `<Relationship Id="${rId}" Type="http://openxmlformats.org" Target="media/${mediaName}"/></Relationships>`
    );
    zip.file('word/_rels/document.xml.rels', rels);
  }

  // 3. Insertar imagen a página completa + salto de página al inicio de word/document.xml
  let docXml = await zip.file('word/document.xml')?.async('string');
  if (docXml) {
    if (!docXml.includes('xmlns:wp=')) {
      docXml = docXml.replace(
        '<w:document',
        '<w:document xmlns:wp="http://openxmlformats.org" xmlns:a="http://openxmlformats.org" xmlns:pic="http://openxmlformats.org"'
      );
    }

    const coverXml = `
      <w:p>
        <w:pPr><w:jc w:val="center"/></w:pPr>
        <w:r>
          <w:drawing>
            <wp:inline distT="0" distB="0" distL="0" distR="0">
              <wp:extent cx="5486400" cy="7772400"/>
              <wp:docPr id="99999" name="Portada"/>
              <a:graphic>
                <a:graphicData uri="http://openxmlformats.org">
                  <pic:pic>
                    <pic:nvPicPr>
                      <pic:cNvPr id="0" name="${mediaName}"/>
                      <pic:cNvPicPr/>
                    </pic:nvPicPr>
                    <pic:blipFill>
                      <a:blip r:embed="${rId}"/>
                      <a:stretch><a:fillRect/></a:stretch>
                    </pic:blipFill>
                    <pic:spPr>
                      <a:xfrm><a:off x="0" y="0"/><a:ext cx="5486400" cy="7772400"/></a:xfrm>
                      <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                    </pic:spPr>
                  </pic:pic>
                </a:graphicData>
              </a:graphic>
            </wp:inline>
          </w:drawing>
        </w:r>
      </w:p>
      <w:p><w:r><w:br w:type="page"/></w:r></w:p>
    `;

    docXml = docXml.replace(/<w:body[^>]*>/, (match) => `${match}${coverXml}`);
    zip.file('word/document.xml', docXml);
  }

  return await zip.generateAsync({ type: 'nodebuffer' });
}

async function insertarPortadaEnPdf(
  pdfBuffer: Buffer,
  imgBuffer: Buffer,
  imgExt: 'png' | 'jpeg'
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  const embeddedImg =
    imgExt === 'png'
      ? await pdfDoc.embedPng(imgBuffer)
      : await pdfDoc.embedJpg(imgBuffer);

  const firstPage = pdfDoc.getPage(0);
  const { width, height } = firstPage ? firstPage.getSize() : { width: 595, height: 842 };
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

    // Descargar manuscrito desde R2 o URL pública
    let fileBuffer: Buffer;
    let ext = 'docx';
    const rawKey = String(libro.manuscrito_url);

    if (rawKey.startsWith('r2:')) {
      const cleanKey = rawKey.replace(/^r2:/, '');
      ext = cleanKey.split('.').pop()?.toLowerCase() || 'docx';
      const bucketName = process.env.R2_BUCKET_NAME || 'vellumhub-libros';
      const obj = await r2Client.send(new GetObjectCommand({ Bucket: bucketName, Key: cleanKey }));
      const byteArray = await obj.Body!.transformToByteArray();
      fileBuffer = Buffer.from(byteArray);
    } else {
      const res = await fetch(rawKey);
      ext = rawKey.split('?')[0].split('.').pop()?.toLowerCase() || 'pdf';
      fileBuffer = Buffer.from(await res.arrayBuffer());
    }

    // Descargar portada e insertarla como primera página
    if (libro.portada_url) {
      try {
        const imgRes = await fetch(libro.portada_url);
        if (imgRes.ok) {
          const contentType = imgRes.headers.get('content-type') || '';
          const imgBuffer = Buffer.from(await imgRes.arrayBuffer());
          const imgExt: 'png' | 'jpeg' = contentType.includes('png') ? 'png' : 'jpeg';

          if (ext === 'docx') {
            fileBuffer = await insertarPortadaEnDocx(fileBuffer, imgBuffer, imgExt);
          } else if (ext === 'pdf') {
            fileBuffer = await insertarPortadaEnPdf(fileBuffer, imgBuffer, imgExt);
          }
        }
      } catch (err) {
        console.error('No se pudo incrustar portada, enviando archivo original:', err);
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
