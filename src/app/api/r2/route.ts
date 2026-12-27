import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${(process.env.R2_ACCOUNT_ID || '').trim()}.r2.cloudflarestorage.com`,
  forcePathStyle: true,
  credentials: {
    accessKeyId: (process.env.R2_ACCESS_KEY_ID || '').trim(),
    secretAccessKey: (process.env.R2_SECRET_ACCESS_KEY || '').trim(),
  },
});

export async function POST(request: Request) {
  try {
    const { fileName, fileType } = await request.json();

    if (!fileName) {
      return NextResponse.json({ error: 'Falta fileName' }, { status: 400 });
    }

    const nombreLimpio = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const bucketName = process.env.R2_BUCKET_NAME || 'vellumhub-libros';

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: nombreLimpio,
      ContentType: fileType || 'application/octet-stream',
    });

    const uploadUrl = await getSignedUrl(r2Client, command, { expiresIn: 3600 });
    const publicBaseUrl = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '').replace(/\/$/, '');
    const publicUrl = publicBaseUrl ? `${publicBaseUrl}/${nombreLimpio}` : nombreLimpio;

    return NextResponse.json({ uploadUrl, publicUrl });
  } catch (error) {
    console.error('Error generando URL prefirmada R2:', error);
    return NextResponse.json({ error: 'Error conectando con Cloudflare R2' }, { status: 500 });
  }
}
