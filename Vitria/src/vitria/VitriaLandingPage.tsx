import { useState } from 'react';
import { VitriaAiAndOmnichannel } from './components/VitriaAiAndOmnichannel';
import {
  VitriaConversionModals,
  type VitriaModalMode,
} from './components/VitriaConversionModals';
import { VitriaDianAndSectors } from './components/VitriaDianAndSectors';
import { VitriaEcosystemSection } from './components/VitriaEcosystemSection';
import {
  VitriaFaqAndFooter,
  type FooterDrawerKind,
} from './components/VitriaFaqAndFooter';
import { VitriaHeader } from './components/VitriaHeader';
import { VitriaHero } from './components/VitriaHero';
import { VitriaPricingSection } from './components/VitriaPricingSection';
import type { BillingCycle, VitriaPlanId } from './types/vitria';

interface VitriaLandingPageProps {
  onNavigateRegister: (planId?: VitriaPlanId, billingCycle?: BillingCycle) => void;
  onNavigateLogin: () => void;
  onNavigateDemoPanel: () => void;
}

export function VitriaLandingPage({
  onNavigateRegister,
  onNavigateLogin,
  onNavigateDemoPanel,
}: VitriaLandingPageProps) {
  const [modal, setModal] = useState<VitriaModalMode>(null);

  function handleOpenLead(intent: 'demo' | 'advisor' | 'dian_waitlist') {
    setModal({ type: 'lead', intent });
  }

  function handleOpenFooterInfo(kind: Exclude<FooterDrawerKind, null>) {
    setModal({ type: 'info', kind });
  }

  return (
    <div className="min-h-screen bg-white text-[#172B35] flex flex-col">
      <VitriaHeader
        onOpenRegister={() => onNavigateRegister('free', 'monthly')}
        onOpenLogin={onNavigateLogin}
      />

      <main className="flex-1">
        <VitriaHero
          onStartTrial={() => onNavigateRegister('free', 'monthly')}
          onRequestDemo={() => handleOpenLead('demo')}
          onExploreDemoPanel={onNavigateDemoPanel}
        />

        <VitriaEcosystemSection />

        <VitriaAiAndOmnichannel />

        <VitriaPricingSection
          onSelectPlan={(planId, billingCycle) => onNavigateRegister(planId, billingCycle)}
        />

        <VitriaDianAndSectors
          onOpenDianWaitlist={() => handleOpenLead('dian_waitlist')}
          onStartTrial={() => onNavigateRegister('free', 'monthly')}
        />

        <VitriaFaqAndFooter
          onStartTrial={() => onNavigateRegister('free', 'monthly')}
          onRequestDemo={() => handleOpenLead('demo')}
          onTalkToAdvisor={() => handleOpenLead('advisor')}
          onOpenFooterInfo={handleOpenFooterInfo}
        />
      </main>

      <VitriaConversionModals
        modal={modal}
        onClose={() => setModal(null)}
        onSwitchToLead={(intent) => handleOpenLead(intent)}
      />
    </div>
  );
}
