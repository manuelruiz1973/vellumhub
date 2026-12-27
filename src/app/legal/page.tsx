'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck, FileText, Scale, RefreshCw, Lock, ArrowLeft } from 'lucide-react';

type TabLegal = 'contrato' | 'autoria' | 'reembolsos' | 'antipirateria';

function ContenidoLegal() {
  const searchParams = useSearchParams();
  const [tabActiva, setTabActiva] = useState<TabLegal>('contrato');

  useEffect(() => {
    const tabParam = searchParams.get('tab') as TabLegal | null;
    if (tabParam && ['contrato', 'autoria', 'reembolsos', 'antipirateria'].includes(tabParam)) {
      setTabActiva(tabParam);
    }
  }, [searchParams]);

  const pestanas: { id: TabLegal; titulo: string; icono: React.ReactNode }[] = [
    { id: 'contrato', titulo: '1. Contrato de Licencia (80%)', icono: <FileText className="w-4 h-4" /> },
    { id: 'autoria', titulo: '2. Declaración de Autoría e IA', icono: <Scale className="w-4 h-4" /> },
    { id: 'reembolsos', titulo: '3. Política de Reembolsos', icono: <RefreshCw className="w-4 h-4" /> },
    { id: 'antipirateria', titulo: '4. Reglas Antipiratería', icono: <Lock className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex items-center justify-between border-b border-slate-200 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-600">
            <ShieldCheck className="w-4 h-4" /> Marco Legal y Propiedad Intelectual
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-1">
            Centro Legal de VellumHub
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Versión vigente: v1.0-2026 • Última actualización: Diciembre de 2026
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B192C] bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" /> Volver al inicio
        </Link>
      </div>

      {/* Selector de pestañas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {pestanas.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTabActiva(tab.id)}
            className={`flex items-center gap-2 p-3.5 rounded-2xl border text-left text-xs font-bold transition ${
              tabActiva === tab.id
                ? 'bg-[#0B192C] text-white border-[#0B192C] shadow-md'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.icono}
            <span>{tab.titulo}</span>
          </button>
        ))}
      </div>

      {/* Documento activo */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6 text-sm text-slate-700 leading-relaxed">
        {tabActiva === 'contrato' && (
          <article className="space-y-5">
            <h2 className="text-xl font-extrabold text-[#0B192C]">
              Contrato de Licencia de Distribución Digital (No Exclusiva)
            </h2>
            <p>
              El presente Contrato regula los términos bajo los cuales el creador o titular de derechos (en adelante, el <strong>&quot;Autor&quot;</strong>) autoriza a <strong>VellumHub</strong> (<code>vellumhubooks.com</code>) a comercializar y distribuir digitalmente sus obras.
            </p>

            <h3 className="font-bold text-[#0B192C] text-base">Cláusula 1. Conservación Íntegra de Derechos de Autor</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>El Autor <strong>conserva el cien por ciento (100%) de la titularidad de los derechos morales y patrimoniales</strong> sobre su obra.</li>
              <li>La publicación en VellumHub <strong>no constituye cesión ni transferencia de propiedad intelectual</strong>. El Autor conserva plena libertad para comercializar su obra en otras plataformas o editoriales físicas.</li>
            </ul>

            <h3 className="font-bold text-[#0B192C] text-base">Cláusula 2. Alcance de la Licencia Delimitada</h3>
            <p>
              El Autor otorga a VellumHub una licencia <strong>no exclusiva, mundial, revocable y limitada</strong> exclusivamente para alojar el archivo digital, exhibir vistas previas gratuitas, distribuir copias digitales mediante el lector en la nube (<em>VellumHub Cloud Reader</em>) y generar metadatos promocionales dentro del catálogo.
            </p>

            <h3 className="font-bold text-[#0B192C] text-base">Cláusula 3. Reparto de Regalías (80% Autor / 20% Plataforma)</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Por cada venta neta completada, el Autor recibirá el <strong>ochenta por ciento (80%)</strong> del importe neto (descontando impuestos aplicables y comisiones directas de pasarelas externas).</li>
              <li>VellumHub retiene el <strong>veinte por ciento (20%)</strong> restante por infraestructura tecnológica, almacenamiento seguro, soporte y herramientas de inteligencia artificial.</li>
              <li>Las liquidaciones estarán disponibles tras un período de seguridad de siete (7) días calendario posteriores a cada venta.</li>
            </ul>

            <h3 className="font-bold text-[#0B192C] text-base">Cláusula 4. Plazo y Retiro Voluntario</h3>
            <p>
              El Autor puede solicitar el retiro de su obra en cualquier momento. VellumHub retirará la obra de la venta pública en un plazo máximo de <strong>cinco (5) días hábiles</strong>, respetando el acceso personal de los lectores que ya hubieran adquirido legítimamente su copia.
            </p>
          </article>
        )}

        {tabActiva === 'autoria' && (
          <article className="space-y-5">
            <h2 className="text-xl font-extrabold text-[#0B192C]">
              Declaración Jurada de Autoría y Autorización de Uso de la Obra
            </h2>
            <p>
              Antes de cargar cualquier manuscrito o portada en <strong>VellumHub</strong>, el Autor declara bajo responsabilidad civil y penal:
            </p>

            <h3 className="font-bold text-[#0B192C] text-base">1. Garantía de Originalidad y Titularidad</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Ser el creador original de la obra o contar con las cesiones y licencias escritas de todos los coautores, ilustradores o titulares de material incluido.</li>
              <li>Garantizar que la obra no constituye plagio total ni parcial y no infringe derechos de autor, marcas registradas ni secretos industriales de terceros.</li>
            </ul>

            <h3 className="font-bold text-[#0B192C] text-base">2. Cláusula de Indemnidad</h3>
            <p>
              El Autor asume plena responsabilidad por el contenido publicado y mantendrá indemne a VellumHub frente a cualquier reclamo, demanda o sanción derivada de infracciones de propiedad intelectual cometidas en su obra.
            </p>

            <h3 className="font-bold text-[#0B192C] text-base">3. Autorización Específica para Herramientas de Lectura e IA</h3>
            <p>
              El Autor autoriza a VellumHub a procesar técnicamente el texto exclusivamente dentro del entorno cerrado de la Plataforma para brindar al lector: asistente contextual (<em>Preguntar al Libro</em>), traducción bajo demanda en tiempo real y evaluación de comprensión lectora. <strong>VellumHub garantiza que no utilizará ni venderá los manuscritos para entrenar modelos públicos de IA externos.</strong>
            </p>
          </article>
        )}

        {tabActiva === 'reembolsos' && (
          <article className="space-y-5">
            <h2 className="text-xl font-extrabold text-[#0B192C]">
              Política de Reembolsos (Contenidos Digitales)
            </h2>
            <p>
              Debido a la naturaleza digital e inmediata de los libros electrónicos y accesos en la nube ofrecidos en <strong>VellumHub</strong>:
            </p>

            <h3 className="font-bold text-[#0B192C] text-base">1. Regla General</h3>
            <p>
              Todas las compras son <strong>finales y no reembolsables</strong> una vez confirmado el pago e iniciado el acceso al <em>VellumHub Cloud Reader</em> o descarga. Los usuarios disponen de vistas previas gratuitas antes de comprar.
            </p>

            <h3 className="font-bold text-[#0B192C] text-base">2. Excepciones Válidas (Plazo de 7 Días)</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Fallo técnico grave:</strong> El archivo impide la lectura y soporte técnico no logra resolverlo en 48 horas hábiles.</li>
              <li><strong>Cobro duplicado:</strong> Error comprobado de la pasarela que generó dos cargos idénticos por la misma obra.</li>
              <li><strong>Obra incompleta o distinta a la descrita</strong> en la ficha editorial.</li>
            </ul>

            <h3 className="font-bold text-[#0B192C] text-base">3. Efecto sobre Regalías</h3>
            <p>
              En caso de reembolso aprobado o contracargo bancario (<em>chargeback</em>), el acceso del comprador será revocado y el importe se descontará del saldo de regalías del Autor correspondiente.
            </p>
          </article>
        )}

                {tabActiva === 'antipirateria' && (
          <article className="space-y-5">
            <h2 className="text-xl font-extrabold text-[#0B192C]">
              Reglas Contra la Piratería y Protección de Derechos de Autor
            </h2>
            <p>
              VellumHub aplica una política de <strong>tolerancia cero frente a la piratería editorial</strong> para proteger tanto a los autores independientes como a las editoriales.
            </p>

            <h3 className="font-bold text-[#0B192C] text-base">1. Prohibiciones para Usuarios y Lectores</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Copiar, redistribuir, revender o compartir públicamente el contenido total o parcial de las obras.</li>
              <li>Utilizar bots, <em>scraping</em> o herramientas automatizadas para extraer texto del lector en la nube.</li>
              <li>Compartir credenciales de cuenta para eludir la compra individual.</li>
            </ul>

            <h3 className="font-bold text-[#0B192C] text-base">2. Prohibiciones para Publicadores y Sanciones</h3>
            <p>
              Queda estrictamente prohibida la subida de obras protegidas de terceros sin autorización expresa. Ante cualquier denuncia fundamentada de infracción de derechos de autor, VellumHub <strong>suspenderá la obra en menos de 24 horas</strong>, retendrá las regalías vinculadas a la infracción y cancelará permanentemente la cuenta del infractor.
            </p>
          </article>
        )}
      </div>
    </div>
  );
}

export default function LegalPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Cargando documentos legales...</div>}>
      <ContenidoLegal />
    </Suspense>
  );
}
