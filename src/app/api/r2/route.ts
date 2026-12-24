import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const r2 = new S3Client({
  region: 'auto',
  endpoint: (process.env.R2_ENDPOINT || '').trim(),
  credentials: {
    accessKeyId: (process.env.R2_ACCESS_KEY_ID || '').trim(),
    secretAccessKey: (process.env.R2_SECRET_ACCESS_KEY || '').trim(),
  },
});

const BUCKET = (process.env.R2_BUCKET_NAME || 'vellumhub-manuscritos').trim();

export async function POST(req: Request) {
  try {
    const { accion, fileName, contentType, fileKey } = await req.json();

    if (accion === 'upload') {
      const ext = fileName.split('.').pop();
      const key = `${Date.now()}-${Math.random().toString(36).substring(2)}.${ext}`;

      const command = new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        ContentType: contentType || 'application/octet-stream',
      });

      const uploadUrl = await getSignedUrl(r2, command, { expiresIn: 900 });
      return NextResponse.json({ uploadUrl, fileKey: `r2:${key}` });
    }

    if (accion === 'download' && fileKey) {
      const cleanKey = fileKey.replace(/^r2:/, '');
      const command = new GetObjectCommand({
        Bucket: BUCKET,
        Key: cleanKey,
      });

      const downloadUrl = await getSignedUrl(r2, command, { expiresIn: 3600 });
      return NextResponse.json({ downloadUrl });
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error conectando con Cloudflare R2';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
