import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { VITRIA_BRAND, VITRIA_FAQS } from '../config/vitriaConfig';

export type FooterDrawerKind =
  | 'support'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'social'
  | null;

interface VitriaFaqAndFooterProps {
  onStartTrial: () => void;
  onRequestDemo: () => void;
  onTalkToAdvisor: () => void;
  onOpenFooterInfo: (kind: Exclude<FooterDrawerKind, null>) => void;
}

export function VitriaFaqAndFooter({
  onStartTrial,
  onRequestDemo,
  onTalkToAdvisor,
  onOpenFooterInfo,
}: VitriaFaqAndFooterProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(VITRIA_FAQS[0]?.id || null);

  return (
    <>
      {/* Sección 12: Preguntas frecuentes */}
      <section className="bg-[#F5F7F9] py-16 lg:py-24 border-b border-[#172B35]/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-3">
            <p className="text-sm font-medium text-[#005B52]">Preguntas frecuentes</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172B35]">
              Todo lo que necesitas saber antes de comenzar.
            </h2>
          </div>

          <div className="rounded-2xl border border-[#172B35]/12 bg-white divide-y divide-[#172B35]/10">
            {VITRIA_FAQS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F5F7F9]/60 transition-colors"
                  >
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-medium text-[#005B52]">{item.topic}</p>
                      <p className="text-sm sm:text-base font-semibold text-[#172B35]">
                        {item.question}
                      </p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#172B35]/60 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#005B52]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-sm text-[#172B35]/75 leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sección 13: Llamado a la acción final */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#172B35]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#005B52] text-white p-8 sm:p-12 space-y-6">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                El siguiente nivel de tu negocio comienza con Vitria.
              </h2>
              <p className="text-base text-[#E6F5F2]/90 leading-relaxed">
                Conecta tus ventas, administra tu operación y descubre nuevas oportunidades
                comerciales desde una plataforma diseñada para crecer contigo.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onStartTrial}
                className="min-h-[46px] px-6 py-3 text-sm font-semibold text-[#172B35] bg-white hover:bg-[#E6F5F2] rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Comenzar mis 15 días gratis</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onRequestDemo}
                className="min-h-[46px] px-6 py-3 text-sm font-semibold text-white bg-[#172B35] hover:bg-[#172B35]/85 rounded-lg transition-colors whitespace-nowrap"
              >
                Solicitar demostración
              </button>

              <button
                type="button"
                onClick={onTalkToAdvisor}
                className="min-h-[46px] px-6 py-3 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
              >
                Hablar con un asesor
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Sección 14: Footer */}
      <footer className="bg-[#172B35] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-2.5">
              <p className="font-display text-lg font-bold text-white">
                {VITRIA_BRAND.fullTitle}
              </p>
              <p className="text-sm text-white/75 max-w-sm leading-relaxed">
                {VITRIA_BRAND.primarySlogan}
              </p>
              <p className="text-xs text-white/60">{VITRIA_BRAND.legalFooterNote}</p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs font-semibold text-[#E6F5F2]">Plataforma</p>
              <ul className="space-y-2 text-xs text-white/75">
                <li>
                  <a href="#funcionalidades" className="hover:text-white transition-colors">
                    Funcionalidades
                  </a>
                </li>
                <li>
                  <a href="#soluciones" className="hover:text-white transition-colors">
                    Soluciones comerciales
                  </a>
                </li>
                <li>
                  <a href="#precios" className="hover:text-white transition-colors">
                    Planes y precios
                  </a>
                </li>
                <li>
                  <a href="#proximamente" className="hover:text-white transition-colors">
                    Próximos lanzamientos
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm">
              <p className="text-xs font-semibold text-[#E6F5F2]">Atención y legal</p>
              <ul className="grid grid-cols-2 gap-2 text-xs text-white/75">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenFooterInfo('support')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Soporte
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenFooterInfo('contact')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Contacto comercial
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenFooterInfo('privacy')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Política de privacidad
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenFooterInfo('terms')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Términos y condiciones
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenFooterInfo('social')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Redes sociales
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-white/60">
            <span>{VITRIA_BRAND.legalFooterNote}</span>
            <span>{VITRIA_BRAND.fullTitle}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
