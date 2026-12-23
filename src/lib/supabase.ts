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
    const ext = manuscritoFile.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${ext}`;
    const { error: fileErr } = await supabase.storage
      .from('manuscritos')
      .upload(fileName, manuscritoFile);

    if (fileErr) throw fileErr;
    manuscritoUrl = fileName;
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
        capitulo_muestra: capituloMuestra || null,
        precio_usd: precioUSD,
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
