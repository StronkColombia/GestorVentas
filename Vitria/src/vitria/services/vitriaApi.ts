import type {
  VitriaApiActionResult,
  VitriaLeadPayload,
  VitriaPlan,
} from '../types/vitria';
import { VITRIA_ANNUAL_DISCOUNT_RATE, VITRIA_PLANS } from '../config/vitriaConfig';

const VITRIA_API_BASE = (import.meta.env.VITE_VITRIA_API_URL as string | undefined)?.replace(/\/+$/, '') || '';

export function formatVitriaCop(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);
}

export function calculatePlanPriceCop(plan: VitriaPlan, billingCycle: 'monthly' | 'annual'): number {
  if (plan.monthlyPriceCop <= 0) return 0;
  if (billingCycle === 'annual') {
    return Math.round(plan.monthlyPriceCop * (1 - VITRIA_ANNUAL_DISCOUNT_RATE));
  }
  return plan.monthlyPriceCop;
}

/**
 * Obtiene la configuración de planes preparada para API REST .NET 10 + MySQL.
 * Si VITE_VITRIA_API_URL no está configurada, utiliza la configuración centralizada local.
 */
export async function fetchVitriaPlans(): Promise<VitriaPlan[]> {
  if (!VITRIA_API_BASE) {
    return VITRIA_PLANS;
  }
  try {
    const res = await fetch(`${VITRIA_API_BASE}/api/v1/public/plans`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return VITRIA_PLANS;
    const data = (await res.json()) as { plans?: VitriaPlan[] };
    return Array.isArray(data.plans) && data.plans.length > 0 ? data.plans : VITRIA_PLANS;
  } catch {
    return VITRIA_PLANS;
  }
}

export async function submitVitriaLead(payload: VitriaLeadPayload): Promise<VitriaApiActionResult> {
  if (VITRIA_API_BASE) {
    const endpoint =
      payload.intent === 'dian_waitlist'
        ? `${VITRIA_API_BASE}/api/v1/public/electronic-invoicing/waitlist`
        : `${VITRIA_API_BASE}/api/v1/public/leads/demo`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error('No fue posible registrar la solicitud en el servidor comercial.');
    }
    const json = (await res.json()) as { referenceCode?: string; message?: string };
    return {
      submitted: true,
      mode: 'rest_api',
      referenceCode: json.referenceCode || `VIT-${Date.now().toString().slice(-6)}`,
      message:
        json.message ||
        'Tu solicitud quedó registrada correctamente. Nuestro equipo comercial se pondrá en contacto.',
    };
  }

  return {
    submitted: true,
    mode: 'prepared_local',
    referenceCode: `VIT-${Date.now().toString().slice(-6)}`,
    message:
      payload.intent === 'dian_waitlist'
        ? 'Tu registro de interés para el lanzamiento de facturación electrónica fue preparado correctamente.'
        : 'Tu solicitud de información comercial quedó validada y lista para envío a nuestra API .NET 10.',
  };
}
