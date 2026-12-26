import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function subirLibroASupabase({
  titulo,
  autor,
  categoria,
  subcategoria,
  idiomaObra,
  sinopsis,
  capituloMuestra,
  precioUSD,
  impresionDisponible,
  precioImpresoUSD,
  portadaFile,
  manuscritoFile,
}: {
  titulo: string;
  autor: string;
  categoria: string;
  subcategoria: string;
  idiomaObra: string;
  sinopsis: string;
  capituloMuestra?: string;
  precioUSD: number;
  impresionDisponible?: boolean;
  precioImpresoUSD?: number | null;
  portadaFile: File | null;
  manuscritoFile: File | null;
}) {
  let portadaUrl: string | null = null;
  let manuscritoUrl: string | null = null;

  if (portadaFile) {
    const ext = portadaFile.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from('portadas')
      .upload(fileName, portadaFile);

    if (uploadErr) throw uploadErr;

    const { data } = supabase.storage.from('portadas').getPublicUrl(fileName);
    portadaUrl = data.publicUrl;
  }

  if (manuscritoFile) {
  const resSign = await fetch('/api/r2', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      accion: 'upload',
      fileName: manuscritoFile.name,
      contentType: manuscritoFile.type,
    }),
  });
  const { uploadUrl, fileKey, error: r2Err } = await resSign.json();
  if (r2Err || !uploadUrl) throw new Error(r2Err || 'No se pudo obtener enlace de subida R2');

  const uploadRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': manuscritoFile.type || 'application/octet-stream' },
    body: manuscritoFile,
  });
  if (!uploadRes.ok) throw new Error('Error al subir el manuscrito a Cloudflare R2');

  manuscritoUrl = fileKey;
}

  const { data: authData } = await supabase.auth.getUser();
  const user = authData?.user;

  const { data, error } = await supabase
    .from('libros')
    .insert([
      {
        titulo,
        autor,
        categoria_principal: categoria,
        subcategoria,
        idioma_libro: idiomaObra,
        sinopsis,
      precio_usd: precioUSD,
      impresion_disponible: impresionDisponible ?? false,
      precio_impreso_usd: precioImpresoUSD ?? null,
        capitulo_muestra: capituloMuestra || null,
        portada_url: portadaUrl,
        manuscrito_url: manuscritoUrl,
        user_id: user?.id || null,
        autor_email: user?.email || null,
      },
    ])
    .select();

  if (error) throw error;
  return data;
}
