import { useEffect, useState } from 'react';
import { Check, Minus } from 'lucide-react';
import {
  VITRIA_ADDONS,
  VITRIA_ANNUAL_DISCOUNT_RATE,
  VITRIA_AVAILABILITY_LABELS,
  VITRIA_PLANS,
  VITRIA_PLAN_COMPARISON,
  VITRIA_PRICING_DISCLOSURES,
} from '../config/vitriaConfig';
import {
  calculatePlanPriceCop,
  fetchVitriaPlans,
  formatVitriaCop,
} from '../services/vitriaApi';
import type { BillingCycle, VitriaPlan, VitriaPlanId } from '../types/vitria';

interface VitriaPricingSectionProps {
  onSelectPlan: (planId: VitriaPlanId, billingCycle: BillingCycle) => void;
}

function renderCellValue(val: string | boolean) {
  if (val === true) {
    return (
      <span className="inline-flex items-center justify-center text-[#005B52]" aria-label="Incluido">
        <Check className="w-4 h-4" />
      </span>
    );
  }
  if (val === false) {
    return (
      <span className="inline-flex items-center justify-center text-[#172B35]/35" aria-label="No incluido">
        <Minus className="w-4 h-4" />
      </span>
    );
  }
  return <span className="text-xs font-medium text-[#172B35]">{val}</span>;
}

export function VitriaPricingSection({ onSelectPlan }: VitriaPricingSectionProps) {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [plans, setPlans] = useState<VitriaPlan[]>(VITRIA_PLANS);

  useEffect(() => {
    let mounted = true;
    void fetchVitriaPlans().then((loaded) => {
      if (mounted) setPlans(loaded);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const annualDiscountPercent = Math.round(VITRIA_ANNUAL_DISCOUNT_RATE * 100);

  return (
    <section id="precios" className="bg-white py-16 lg:py-24 border-b border-[#172B35]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Encabezado + selector de facturación */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-medium text-[#005B52]">Planes y precios en pesos colombianos</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172B35] text-balance">
              Comienza gratis 15 días y escala según el tamaño de tu operación.
            </h2>
            <p className="text-base text-[#172B35]/75">
              Elige entre prueba gratuita independiente o suscripción mensual y anual con límites
              transparentes por plan.
            </p>
          </div>

          <div
            role="group"
            aria-label="Período de facturación"
            className="inline-flex items-center gap-1 p-1 bg-[#F5F7F9] border border-[#172B35]/12 rounded-lg self-start"
          >
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                billingCycle === 'monthly'
                  ? 'bg-[#005B52] text-white'
                  : 'text-[#172B35]/75 hover:text-[#172B35]'
              }`}
            >
              Facturación mensual
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                billingCycle === 'annual'
                  ? 'bg-[#005B52] text-white'
                  : 'text-[#172B35]/75 hover:text-[#172B35]'
              }`}
            >
              Facturación anual (-{annualDiscountPercent}%)
            </button>
          </div>
        </div>

        {/* 4 Tarjetas de planes: Free + Starter + Pro (Recomendado) + Business */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
          {plans.map((plan) => {
            const effectiveMonthlyCop = calculatePlanPriceCop(plan, billingCycle);
            const annualTotalCop = effectiveMonthlyCop * 12;
            const isRecommended = Boolean(plan.recommended);

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-6 flex flex-col justify-between space-y-6 border ${
                  isRecommended
                    ? 'border-[#005B52] bg-[#E6F5F2]/45 shadow-sm'
                    : 'border-[#172B35]/12 bg-white'
                }`}
              >
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-[#172B35]">
                        {plan.name}
                      </h3>
                      {isRecommended && (
                        <span className="text-xs font-semibold text-[#005B52]">Recomendado</span>
                      )}
                    </div>
                    <p className="text-xs text-[#172B35]/70 leading-relaxed min-h-[34px]">
                      {plan.tagline}
                    </p>
                  </div>

                  {/* Precio */}
                  <div className="pb-4 border-b border-[#172B35]/10 space-y-1">
                    {plan.isTrialOnly ? (
                      <>
                        <p className="text-3xl font-bold font-mono-tabular text-[#172B35]">
                          $0 COP
                        </p>
                        <p className="text-xs text-[#172B35]/70">
                          Durante {plan.trialDays || 15} días · Prueba gratuita independiente
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-3xl font-bold font-mono-tabular text-[#172B35]">
                            {formatVitriaCop(effectiveMonthlyCop)}
                          </span>
                          <span className="text-xs text-[#172B35]/65">COP / mes</span>
                        </div>
                        {billingCycle === 'annual' ? (
                          <p className="text-xs text-[#005B52] font-medium font-mono-tabular">
                            {formatVitriaCop(annualTotalCop)} COP facturados al año (-
                            {annualDiscountPercent}%)
                          </p>
                        ) : (
                          <p className="text-xs text-[#172B35]/65">
                            O {formatVitriaCop(calculatePlanPriceCop(plan, 'annual'))} COP/mes en
                            pago anual
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  {/* Límites del plan */}
                  <div className="rounded-xl bg-[#F5F7F9] p-3 space-y-1 text-xs text-[#172B35]/80">
                    <p className="font-semibold text-[#172B35]">Límites del plan</p>
                    <p className="font-mono-tabular">
                      {plan.limits.products} · {plan.limits.orders}
                    </p>
                    <p>
                      {plan.limits.users} · {plan.limits.branches} · {plan.limits.posRegisters}
                    </p>
                    {plan.limits.aiConversations && (
                      <p className="font-medium text-[#005B52]">{plan.limits.aiConversations}</p>
                    )}
                  </div>

                  {/* Incluye */}
                  <ul className="space-y-2 text-xs text-[#172B35]/85">
                    {plan.included.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* No incluye (cuando aplica) */}
                  {plan.excluded && plan.excluded.length > 0 && (
                    <div className="pt-3 border-t border-[#172B35]/10 space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#172B35]/60">No incluye:</p>
                      <ul className="space-y-1 text-xs text-[#172B35]/55">
                        {plan.excluded.map((ex) => (
                          <li key={ex} className="flex items-start gap-2">
                            <Minus className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{ex}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.id, billingCycle)}
                  className={`w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    isRecommended
                      ? 'bg-[#005B52] hover:bg-[#00463f] text-white'
                      : 'bg-[#172B35] hover:bg-[#005B52] text-white'
                  }`}
                >
                  {plan.ctaLabel}
                </button>
              </div>
            );
          })}
        </div>

        {/* Tabla comparativa de funcionalidades */}
        <div className="rounded-2xl border border-[#172B35]/12 bg-white overflow-hidden">
          <div className="px-6 py-4 bg-[#F5F7F9] border-b border-[#172B35]/10 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#172B35]">
                Tabla comparativa de funcionalidades
              </h3>
              <p className="text-xs text-[#172B35]/65">
                Cada capacidad detalla su alcance por plan y su estado real dentro de Vitria.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#172B35]/10 text-xs font-semibold text-[#172B35]/70 bg-white">
                  <th className="py-3.5 px-5">Funcionalidad</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4 text-center">Free</th>
                  <th className="py-3.5 px-4 text-center">Starter</th>
                  <th className="py-3.5 px-4 text-center text-[#005B52]">Pro</th>
                  <th className="py-3.5 px-4 text-center">Business</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#172B35]/8 text-sm">
                {VITRIA_PLAN_COMPARISON.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#F5F7F9]/60">
                    <td className="py-3 px-5">
                      <p className="font-medium text-[#172B35]">{row.feature}</p>
                      <p className="text-[11px] text-[#172B35]/55">{row.category}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#172B35]/75 whitespace-nowrap">
                      {VITRIA_AVAILABILITY_LABELS[row.availability]}
                    </td>
                    <td className="py-3 px-4 text-center font-mono-tabular">
                      {renderCellValue(row.free)}
                    </td>
                    <td className="py-3 px-4 text-center font-mono-tabular">
                      {renderCellValue(row.starter)}
                    </td>
                    <td className="py-3 px-4 text-center font-mono-tabular bg-[#E6F5F2]/35">
                      {renderCellValue(row.pro)}
                    </td>
                    <td className="py-3 px-4 text-center font-mono-tabular">
                      {renderCellValue(row.business)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Complementos adicionales y notas transparentes sobre costos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-[#172B35]/12 bg-[#F5F7F9] p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#172B35]">
                Complementos adicionales configurables
              </h3>
              <p className="text-xs text-[#172B35]/70">
                Amplía tu suscripción únicamente en los módulos operativos que tu empresa necesite.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {VITRIA_ADDONS.map((addon) => (
                <div
                  key={addon.id}
                  className="rounded-xl bg-white border border-[#172B35]/10 p-4 flex flex-col justify-between space-y-2"
                >
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-[#005B52]">
                      {VITRIA_AVAILABILITY_LABELS[addon.availability]}
                    </p>
                    <p className="text-xs font-bold text-[#172B35]">{addon.name}</p>
                    <p className="text-[11px] text-[#172B35]/70 leading-relaxed">
                      {addon.description}
                    </p>
                  </div>
                  <p className="text-[11px] text-[#172B35]/60 pt-2 border-t border-[#172B35]/8">
                    {addon.billingNote}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#172B35]/12 bg-white p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#172B35]">
              Transparencia sobre costos adicionales
            </h3>
            <ul className="space-y-2.5 text-xs text-[#172B35]/75 leading-relaxed">
              {VITRIA_PRICING_DISCLOSURES.map((note) => (
                <li key={note} className="flex items-start gap-2">
                  <span className="text-[#005B52] font-bold">·</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
