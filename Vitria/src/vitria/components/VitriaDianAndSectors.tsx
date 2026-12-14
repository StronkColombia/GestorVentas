import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  FileText,
  Layers,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import {
  VITRIA_DIAN_FEATURES,
  VITRIA_ONBOARDING_STEPS,
  VITRIA_SECTORS,
} from '../config/vitriaConfig';
import type { VitriaSectorItem } from '../types/vitria';

interface VitriaDianAndSectorsProps {
  onOpenDianWaitlist: () => void;
  onStartTrial: () => void;
}

type SectorFilter = 'Todos' | VitriaSectorItem['group'];

const SECTOR_GROUPS: SectorFilter[] = [
  'Todos',
  'Moda y retail',
  'Alimentos y entretenimiento',
  'Operación y escala',
];

export function VitriaDianAndSectors({
  onOpenDianWaitlist,
  onStartTrial,
}: VitriaDianAndSectorsProps) {
  const [sectorFilter, setSectorFilter] = useState<SectorFilter>('Todos');

  const visibleSectors =
    sectorFilter === 'Todos'
      ? VITRIA_SECTORS
      : VITRIA_SECTORS.filter((s) => s.group === sectorFilter);

  return (
    <>
      {/* Sección 9: Próximamente: Facturación electrónica */}
      <section
        id="proximamente"
        className="bg-[#172B35] text-white py-16 lg:py-24 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-white/12 bg-[#005B52]/35 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#E6F5F2]">
                <span>Próximamente</span>
                <span aria-hidden="true">·</span>
                <span>Facturación electrónica</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                Vitria sigue evolucionando contigo.
              </h2>

              <p className="text-base text-white/80 leading-relaxed">
                Muy pronto podrás gestionar tus ventas y documentos electrónicos desde el mismo
                ecosistema Vitria.
              </p>

              <p className="text-xs text-white/65 leading-relaxed">
                Funcionalidad en desarrollo como próxima evolución del producto. Las características
                listadas representan el alcance previsto; la habilitación oficial ante la DIAN será
                anunciada formalmente al completar su lanzamiento.
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onOpenDianWaitlist}
                  className="min-h-[46px] px-6 py-3 text-sm font-semibold text-[#172B35] bg-white hover:bg-[#E6F5F2] rounded-lg transition-colors inline-flex items-center gap-2 max-w-full sm:whitespace-nowrap"
                >
                  <FileText className="w-4 h-4 text-[#005B52]" />
                  <span>Quiero recibir información del lanzamiento</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-white/15 bg-[#172B35]/85 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#E6F5F2]">
                <span className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#0D9488]" />
                  Alcance previsto de documentos electrónicos
                </span>
                <span>Próximamente</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                {VITRIA_DIAN_FEATURES.map((feat) => (
                  <div
                    key={feat}
                    className="rounded-lg bg-white/8 border border-white/10 px-3 py-2.5 flex items-start gap-2 text-white/90"
                  >
                    <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección 10: Sectores comerciales (12 sectores) */}
      <section className="bg-[#F5F7F9] py-16 lg:py-24 border-b border-[#172B35]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-medium text-[#005B52]">Sectores comerciales</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172B35] text-balance">
                Adaptado a la forma real en que opera cada comercio.
              </h2>
              <p className="text-base text-[#172B35]/75">
                Desde emprendimientos digitales hasta comercios con varias cajas y sucursales en
                distintas industrias.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-white border border-[#172B35]/12 rounded-lg max-w-full overflow-x-auto self-start">
              {SECTOR_GROUPS.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setSectorFilter(grp)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    sectorFilter === grp
                      ? 'bg-[#005B52] text-white'
                      : 'text-[#172B35]/70 hover:text-[#172B35]'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleSectors.map((sector) => (
              <article
                key={sector.id}
                className="rounded-2xl border border-[#172B35]/12 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {sector.imageUrl ? (
                    <div className="aspect-[4/3] bg-[#F5F7F9] border-b border-[#172B35]/10 overflow-hidden">
                      <img
                        src={sector.imageUrl}
                        alt={sector.imageAlt || sector.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] bg-[#E6F5F2]/65 border-b border-[#172B35]/10 p-6 flex flex-col justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#005B52] text-white flex items-center justify-center">
                        {sector.id === 'distribuidores' ? (
                          <Layers className="w-5 h-5" />
                        ) : sector.id === 'emprendedores' ? (
                          <Rocket className="w-5 h-5" />
                        ) : (
                          <Building2 className="w-5 h-5" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-[#005B52]">{sector.group}</p>
                        <p className="font-display text-lg font-bold text-[#172B35]">
                          {sector.name}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="p-5 space-y-2">
                    <p className="text-xs text-[#172B35]/60">{sector.group}</p>
                    <h3 className="font-display text-lg font-bold text-[#172B35]">{sector.name}</h3>
                    <p className="text-xs text-[#172B35]/70 leading-relaxed">
                      <strong className="text-[#172B35]">Necesidad:</strong> {sector.need}
                    </p>
                    <p className="text-xs text-[#005B52] leading-relaxed">
                      <strong>En Vitria:</strong> {sector.solution}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Sección 11: Cómo funciona (5 pasos) */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#172B35]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-medium text-[#005B52]">Implementación guiada</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172B35] text-balance">
                Pon en marcha tu operación comercial en cinco pasos.
              </h2>
            </div>

            <button
              type="button"
              onClick={onStartTrial}
              className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#005B52] hover:bg-[#00463f] rounded-lg transition-colors inline-flex items-center gap-2 self-start whitespace-nowrap"
            >
              <span>Comenzar ahora</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {VITRIA_ONBOARDING_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-[#172B35]/12 bg-[#F5F7F9] p-5 flex flex-col justify-between space-y-4"
              >
                <span className="font-mono-tabular text-2xl font-bold text-[#005B52]">
                  {step.number}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#172B35]">{step.title}</h3>
                  <p className="text-xs text-[#172B35]/75 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
