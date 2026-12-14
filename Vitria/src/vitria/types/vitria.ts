export type FeatureAvailabilityStatus =
  | 'disponible'
  | 'beta'
  | 'en_desarrollo'
  | 'proximamente';

export type BillingCycle = 'monthly' | 'annual';

export type VitriaPlanId = 'free' | 'starter' | 'pro' | 'business';

export interface VitriaPlan {
  id: VitriaPlanId;
  name: string;
  tagline: string;
  monthlyPriceCop: number;
  isTrialOnly?: boolean;
  trialDays?: number;
  recommended?: boolean;
  ctaLabel: string;
  limits: {
    products: string;
    orders: string;
    users: string;
    branches: string;
    posRegisters: string;
    aiConversations?: string;
  };
  included: string[];
  excluded?: string[];
}

export interface VitriaAddon {
  id: string;
  name: string;
  description: string;
  availability: FeatureAvailabilityStatus;
  billingNote: string;
}

export interface VitriaComparisonRow {
  feature: string;
  category: string;
  availability: FeatureAvailabilityStatus;
  free: string | boolean;
  starter: string | boolean;
  pro: string | boolean;
  business: string | boolean;
}

export interface VitriaModuleSpec {
  id: string;
  number: string;
  title: string;
  commercialHeadline: string;
  description: string;
  availability: FeatureAvailabilityStatus;
  highlights: string[];
}

export interface VitriaSectorItem {
  id: string;
  name: string;
  group: 'Moda y retail' | 'Alimentos y entretenimiento' | 'Operación y escala';
  need: string;
  solution: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface VitriaFaqItem {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export interface VitriaOnboardingStep {
  number: string;
  title: string;
  description: string;
}

export interface VitriaLeadPayload {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  sector: string;
  city: string;
  message?: string;
  intent: 'demo' | 'advisor' | 'dian_waitlist';
}

export interface VitriaRegistrationDraft {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  city: string;
  sector: string;
  planId: VitriaPlanId;
  billingCycle: BillingCycle;
}

export interface VitriaLoginDraft {
  tenantId: string;
  email: string;
  password: string;
}

export interface VitriaApiActionResult {
  submitted: boolean;
  mode: 'rest_api' | 'prepared_local' | 'demo_tenant';
  referenceCode: string;
  tenantId?: string;
  accessToken?: string;
  message: string;
}
