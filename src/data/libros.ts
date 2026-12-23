export type Idioma = 'es' | 'en' | 'pt';

export interface Libro {
  id: string;
  titulo: string;
  autor: string;
  categoriaPrincipal: 'Ficción' | 'No Ficción' | 'Técnicos y Académicos' | 'Negocios y Finanzas' | 'Infantil y Juvenil';
  subcategoria: string;
  idiomaLibro: 'Español' | 'Inglés' | 'Portugués';
  precioUSD: number;
  calificacion: number;
  resenas: number;
  portadaColor: string;
  sinopsis: Record<Idioma, string>;
}

export const CATEGORIAS_AMAZON: Record<
  Libro['categoriaPrincipal'],
  { label: Record<Idioma, string>; subcategorias: string[] }
> = {
  'Ficción': {
    label: { es: 'Ficción', en: 'Fiction', pt: 'Ficção' },
    subcategorias: ['Ciencia Ficción', 'Fantasía', 'Thriller y Misterio', 'Romance', 'Novela Histórica'],
  },
  'No Ficción': {
    label: { es: 'No Ficción', en: 'Non-Fiction', pt: 'Não Ficção' },
    subcategorias: ['Biografías', 'Historia', 'Desarrollo Personal', 'Salud y Bienestar', 'Psicología'],
  },
  'Técnicos y Académicos': {
    label: { es: 'Técnicos y Académicos', en: 'Technical & Academic', pt: 'Técnicos e Acadêmicos' },
    subcategorias: ['Ingeniería e Industria', 'Programación e IA', 'Ciencias', 'Medicina', 'Derecho'],
  },
  'Negocios y Finanzas': {
    label: { es: 'Negocios y Finanzas', en: 'Business & Finance', pt: 'Negócios e Finanças' },
    subcategorias: ['Estrategia y Gestión', 'Inversiones', 'Emprendimiento', 'Marketing', 'Economía'],
  },
  'Infantil y Juvenil': {
    label: { es: 'Infantil y Juvenil', en: 'Children & YA', pt: 'Infantil e Juvenil' },
    subcategorias: ['Cuentos Ilustrados', 'Fantasía Juvenil', 'Educativos'],
  },
};

export const LIBROS_INICIALES: Libro[] = [
  {
    id: '1',
    titulo: 'Lean & Operational Excellence in Modern Industry',
    autor: 'M. A. Ruiz',
    categoriaPrincipal: 'Técnicos y Académicos',
    subcategoria: 'Ingeniería e Industria',
    idiomaLibro: 'Inglés',
    precioUSD: 19.99,
    calificacion: 4.9,
    resenas: 142,
    portadaColor: 'from-slate-800 to-blue-950',
    sinopsis: {
      es: 'Guía práctica de ingeniería para eliminar cuellos de botella, optimizar costos ocultos y escalar la rentabilidad industrial.',
      en: 'Practical engineering guide to eliminating bottlenecks, optimizing hidden costs, and scaling industrial profitability.',
      pt: 'Guia prático de engenharia para eliminar gargalos, otimizar custos ocultos e escalar a rentabilidade industrial.',
    },
  },
  {
    id: '2',
    titulo: 'Las Crónicas del Horizonte Silencioso',
    autor: 'Elena Valdivia',
    categoriaPrincipal: 'Ficción',
    subcategoria: 'Ciencia Ficción',
    idiomaLibro: 'Español',
    precioUSD: 9.99,
    calificacion: 4.8,
    resenas: 318,
    portadaColor: 'from-indigo-900 to-purple-950',
    sinopsis: {
      es: 'En el año 2140, una expedición descubre una señal proveniente de los confines del sistema solar.',
      en: 'In the year 2140, an expedition uncovers a signal from the edge of the solar system.',
      pt: 'No ano de 2140, uma expedição descobre um sinal vindo dos confins do sistema solar.',
    },
  },
  {
    id: '3',
    titulo: 'Arquitetura de Sistemas Escaláveis com IA',
    autor: 'Lucas Mendes',
    categoriaPrincipal: 'Técnicos y Académicos',
    subcategoria: 'Programación e IA',
    idiomaLibro: 'Portugués',
    precioUSD: 24.50,
    calificacion: 4.9,
    resenas: 89,
    portadaColor: 'from-emerald-900 to-teal-950',
    sinopsis: {
      es: 'Domina el diseño de aplicaciones modernas integrando modelos de inteligencia artificial en producción.',
      en: 'Master the design of modern applications integrating artificial intelligence models in production.',
      pt: 'Domine o design de aplicações modernas integrando modelos de inteligência artificial em produção.',
    },
  },
];
