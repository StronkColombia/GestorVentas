import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { submitVitriaLead } from '../services/vitriaApi';
import type { VitriaApiActionResult } from '../types/vitria';
import type { FooterDrawerKind } from './VitriaFaqAndFooter';

export type VitriaModalMode =
  | { type: 'lead'; intent: 'demo' | 'advisor' | 'dian_waitlist' }
  | { type: 'info'; kind: Exclude<FooterDrawerKind, null> }
  | null;

interface VitriaConversionModalsProps {
  modal: VitriaModalMode;
  onClose: () => void;
  onSwitchToLead: (intent: 'demo' | 'advisor' | 'dian_waitlist') => void;
}

const LEAD_TITLES: Record<'demo' | 'advisor' | 'dian_waitlist', { title: string; subtitle: string; submit: string }> = {
  demo: {
    title: 'Solicitar demostración de Vitria',
    subtitle:
      'Déjanos los datos de tu empresa para agendar una demostración guiada de tienda virtual, POS y WhatsApp.',
    submit: 'Enviar solicitud de demostración',
  },
  advisor: {
    title: 'Hablar con un asesor comercial',
    subtitle:
      'Cuéntanos sobre tu operación, número de sucursales o necesidades de integración para orientarte.',
    submit: 'Solicitar contacto comercial',
  },
  dian_waitlist: {
    title: 'Lista de lanzamiento: Facturación electrónica DIAN',
    subtitle:
      'Regístrate para recibir notificación oficial cuando el módulo de facturación electrónica DIAN y documento equivalente POS esté disponible.',
    submit: 'Quiero recibir información del lanzamiento',
  },
};

const INFO_CONTENT: Record<
  Exclude<FooterDrawerKind, null>,
  { title: string; body: string[]; actionLabel?: string; targetIntent?: 'demo' | 'advisor' }
> = {
  support: {
    title: 'Soporte Vitria by Falcrosoft',
    body: [
      'Los comercios activos en Starter, Pro y Business cuentan con canales de soporte definidos según su plan (prioritario en Pro y preferencial en Business).',
      'Si necesitas orientación técnica previa o evaluación de migración, puedes comunicarte a través del formulario comercial.',
    ],
    actionLabel: 'Ir a contacto comercial',
    targetIntent: 'advisor',
  },
  contact: {
    title: 'Contacto comercial',
    body: [
      'Nuestro equipo atiende solicitudes de demostración, evaluación de planes anuales y requerimientos multi-sucursal.',
    ],
    actionLabel: 'Abrir formulario de asesoría',
    targetIntent: 'advisor',
  },
  privacy: {
    title: 'Política de privacidad y aislamiento multitenant',
    body: [
      'Vitria by Falcrosoft protege la información comercial, inventarios, costos y datos de clientes de cada empresa mediante aislamiento estricto por comercio (multitenant).',
      'Los datos registrados en formularios comerciales se utilizan exclusivamente para responder tu solicitud de demostración, registro o aviso de lanzamiento.',
    ],
  },
  terms: {
    title: 'Términos y condiciones del servicio',
    body: [
      'Las suscripciones se ofrecen en modalidad mensual o anual con descuento configurable (15 % anual) en pesos colombianos (COP).',
      'Los cargos de WhatsApp Business Platform (Meta), paquetes extra de IA y comisiones de pasarelas de pago son independientes del valor de suscripción.',
      'Las funcionalidades marcadas como Beta, En desarrollo o Próximamente corresponden a etapas evolutivas de Vitria.',
    ],
  },
  social: {
    title: 'Canales oficiales de Vitria by Falcrosoft',
    body: [
      'Los enlaces oficiales de redes sociales se publican en los canales corporativos verificados de Falcrosoft al momento del despliegue comercial en tu dominio.',
    ],
    actionLabel: 'Hablar con un asesor',
    targetIntent: 'advisor',
  },
};

export function VitriaConversionModals({
  modal,
  onClose,
  onSwitchToLead,
}: VitriaConversionModalsProps) {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [sector, setSector] = useState('Tiendas de ropa');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<VitriaApiActionResult | null>(null);

  if (!modal) return null;

  async function handleSubmitLead(e: React.FormEvent, intent: 'demo' | 'advisor' | 'dian_waitlist') {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !companyName.trim()) {
      setError('Ingresa tu nombre completo y el nombre de tu empresa.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setError('Ingresa un número de contacto o WhatsApp válido.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitVitriaLead({
        fullName: fullName.trim(),
        companyName: companyName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim() || 'Colombia',
        sector,
        message: message.trim() || undefined,
        intent,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible registrar la solicitud.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleCloseAndReset() {
    setResult(null);
    setError(null);
    onClose();
  }

  if (modal.type === 'info') {
    const info = INFO_CONTENT[modal.kind];
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172B35]/60">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={info.title}
          className="bg-white rounded-2xl border border-[#172B35]/15 max-w-lg w-full p-6 space-y-4 shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-[#172B35]">{info.title}</h3>
            <button
              type="button"
              onClick={handleCloseAndReset}
              className="p-1.5 text-[#172B35]/50 hover:text-[#172B35] rounded-lg"
              aria-label="Cerrar ventana"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2.5 text-sm text-[#172B35]/80 leading-relaxed">
            {info.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            {info.targetIntent && info.actionLabel && (
              <button
                type="button"
                onClick={() => onSwitchToLead(info.targetIntent!)}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#005B52] hover:bg-[#00463f] rounded-lg"
              >
                {info.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={handleCloseAndReset}
              className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#172B35] bg-[#F5F7F9] hover:bg-[#E6F5F2] rounded-lg"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const meta = LEAD_TITLES[modal.intent];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172B35]/60">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={meta.title}
        className="bg-white rounded-2xl border border-[#172B35]/15 max-w-lg w-full p-6 space-y-5 shadow-xl max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-[#172B35]">{meta.title}</h3>
            <p className="text-xs sm:text-sm text-[#172B35]/70 mt-1">{meta.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleCloseAndReset}
            className="p-1.5 text-[#172B35]/50 hover:text-[#172B35] rounded-lg"
            aria-label="Cerrar formulario"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {result ? (
          <div className="rounded-xl border border-[#005B52]/20 bg-[#E6F5F2] p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#005B52] font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>{result.mode === 'prepared_local' ? 'Vista previa de la solicitud' : <>Registro confirmado · Ref. {result.referenceCode}</>}</span>
            </div>
            <p className="text-sm text-[#172B35]/85 leading-relaxed">{result.mode === 'prepared_local' ? 'Esta es una prueba local. La solicitud no se envió al equipo comercial.' : result.message}</p>
            <button
              type="button"
              onClick={handleCloseAndReset}
              className="min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#005B52] rounded-lg"
            >
              Volver a Vitria
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmitLead(e, modal.intent)} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#172B35] mb-1">
                  Nombre completo
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full px-3 py-2 text-sm bg-[#F5F7F9] border border-[#172B35]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005B52]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172B35] mb-1">
                  Nombre de la empresa
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ej: Boutique Norte"
                  className="w-full px-3 py-2 text-sm bg-[#F5F7F9] border border-[#172B35]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005B52]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#172B35] mb-1">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@empresa.co"
                  className="w-full px-3 py-2 text-sm bg-[#F5F7F9] border border-[#172B35]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005B52]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172B35] mb-1">
                  Teléfono / WhatsApp
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+57 300 000 0000"
                  className="w-full px-3 py-2 text-sm bg-[#F5F7F9] border border-[#172B35]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005B52]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#172B35] mb-1">Sector</label>
                <select
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F5F7F9] border border-[#172B35]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005B52]"
                >
                  <option value="Tiendas de ropa">Tiendas de ropa</option>
                  <option value="Tiendas de lencería">Tiendas de lencería</option>
                  <option value="Tiendas de calzado">Tiendas de calzado</option>
                  <option value="Minimercados">Minimercados</option>
                  <option value="Tiendas de tecnología">Tiendas de tecnología</option>
                  <option value="Restaurantes y cafeterías">Restaurantes y cafeterías</option>
                  <option value="Confiterías y entretenimiento">Confiterías y entretenimiento</option>
                  <option value="Distribuidores">Distribuidores</option>
                  <option value="Comercio multisucursal">Comercio multisucursal</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172B35] mb-1">Ciudad</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bogotá, Medellín, Cali..."
                  className="w-full px-3 py-2 text-sm bg-[#F5F7F9] border border-[#172B35]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005B52]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172B35] mb-1">
                Comentarios adicionales (opcional)
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Cuéntanos cuántas cajas, usuarios o sucursales manejas..."
                className="w-full px-3 py-2 text-sm bg-[#F5F7F9] border border-[#172B35]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005B52]"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#005B52] hover:bg-[#00463f] rounded-lg transition-colors disabled:opacity-50"
            >
              {submitting ? 'Validando solicitud...' : meta.submit}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
