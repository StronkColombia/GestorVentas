import { useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  CreditCard,
  Handshake,
  LayoutDashboard,
  MessageCircle,
  MonitorSmartphone,
  Package,
  ShoppingBag,
  Store,
  UserCheck,
  UserRoundCheck,
} from 'lucide-react';

type DemoScenarioKey = 'color' | 'checkout' | 'status' | 'human';

interface DemoStepInfo {
  id: DemoScenarioKey;
  buttonLabel: string;
  customerMsg: string;
  agentMsg: string;
  showOrderCard?: boolean;
  showTransferBadge?: boolean;
}

const DEMO_SCENARIOS: DemoStepInfo[] = [
  {
    id: 'color',
    buttonLabel: '1. Elegir color Esmeralda · Talla M',
    customerMsg: 'Prefiero el Conjunto Encaje en color Esmeralda, talla M.',
    agentMsg:
      '¡Excelente elección! Tenemos 8 unidades en color Esmeralda talla M ($118.000 COP). ¿Deseas confirmar tu pedido y recibir el enlace de pago digital?',
  },
  {
    id: 'checkout',
    buttonLabel: '2. Generar pedido y enlace de pago',
    customerMsg: 'Sí, por favor confírmame el pedido con envío en Bogotá.',
    agentMsg:
      'Tu pedido #VIT-2094 fue registrado con descuento automático de inventario. Puedes completar el pago de forma segura en el siguiente enlace.',
    showOrderCard: true,
  },
  {
    id: 'status',
    buttonLabel: '3. Consultar estado de pedido',
    customerMsg: '¿Cómo va mi pedido #VIT-2094?',
    agentMsg:
      'El pedido #VIT-2094 figura como Pagado y se encuentra en alistamiento para despacho en la sede Principal.',
  },
  {
    id: 'human',
    buttonLabel: '4. Transferir a asesor humano',
    customerMsg: 'Necesito coordinar un cambio de talla con un asesor.',
    agentMsg:
      'He transferido tu conversación y el historial del pedido a un asesor comercial de la empresa, quien continuará atendiéndote desde este mismo chat.',
    showTransferBadge: true,
  },
];

const AI_CAPABILITIES = [
  'Atención automatizada 24/7',
  'Consulta de productos y categorías',
  'Consulta de precios actualizados',
  'Consulta de disponibilidad real',
  'Presentación de imágenes del catálogo',
  'Recomendaciones de productos',
  'Generación automática de pedidos',
  'Generación de enlaces de pago',
  'Consulta de estados de pedidos',
  'Transferencia a un asesor humano',
  'Historial centralizado de conversaciones',
  'Personalización del agente por empresa',
];

const OMNICHANNEL_NODES = [
  {
    title: 'Tienda virtual',
    detail: 'Catálogo público, carrito y enlace compartible',
    icon: Store,
  },
  {
    title: 'Punto de venta físico',
    detail: 'Cajas táctiles, lector de barras y tirillas',
    icon: MonitorSmartphone,
  },
  {
    title: 'WhatsApp',
    detail: 'Pedidos manuales y enlaces directos de compra',
    icon: MessageCircle,
  },
  {
    title: 'Agente inteligente',
    detail: 'Atención automatizada con inventario en vivo',
    icon: Bot,
  },
  {
    title: 'Red empresarial B2B',
    detail: 'Comunicación entre proveedores y comercios',
    icon: Handshake,
  },
  {
    title: 'Dashboard administrativo',
    detail: 'Rentabilidad, sucursales y control global',
    icon: LayoutDashboard,
  },
  {
    title: 'Dashboard por usuario',
    detail: 'Metas, ventas propias y comisiones habilitables',
    icon: UserCheck,
  },
];

export function VitriaAiAndOmnichannel() {
  const [activeScenario, setActiveScenario] = useState<DemoScenarioKey>('color');
  const scenario =
    DEMO_SCENARIOS.find((s) => s.id === activeScenario) || DEMO_SCENARIOS[0];

  return (
    <>
      {/* Sección 6: Inteligencia artificial y ventas por WhatsApp */}
      <section
        id="inteligencia-artificial"
        className="bg-white py-16 lg:py-24 border-b border-[#172B35]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Columna izquierda: Propuesta de valor + capacidades + diferenciación */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#005B52] font-medium">
                  <span>Inteligencia artificial y WhatsApp</span>
                  <span aria-hidden="true">·</span>
                  <span>Estado: Beta (desde Vitria Pro)</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172B35] text-balance">
                  Un vendedor inteligente que nunca deja de atender.
                </h2>
                <p className="text-base text-[#172B35]/75 leading-relaxed">
                  Automatiza la atención comercial mediante un agente inteligente capaz de consultar
                  tu catálogo, responder preguntas, recomendar productos y acompañar a tus clientes
                  durante el proceso de compra.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#172B35]/85">
                {AI_CAPABILITIES.map((cap) => (
                  <div key={cap} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>

              {/* Diferenciación explícita WhatsApp manual vs IA */}
              <div className="rounded-xl border border-[#172B35]/12 bg-[#F5F7F9] p-5 space-y-3">
                <p className="text-sm font-bold text-[#172B35]">
                  Dos niveles claros de operación por WhatsApp
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="rounded-lg bg-white p-3.5 border border-[#172B35]/8 space-y-1">
                    <p className="font-semibold text-[#172B35]">Pedidos manuales por WhatsApp</p>
                    <p className="text-xs text-[#172B35]/70 leading-relaxed">
                      Incluido en Free y Starter. El cliente arma su selección y envía el resumen del
                      pedido por WhatsApp para que tu equipo lo atienda directamente.
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#E6F5F2] p-3.5 border border-[#005B52]/15 space-y-1">
                    <p className="font-semibold text-[#005B52]">Agente inteligente con IA</p>
                    <p className="text-xs text-[#172B35]/80 leading-relaxed">
                      Incluido en Pro (500 conv./mes) y Business (2.000 conv./mes). Consulta stock
                      real, responde con fotos, crea pedidos y envía links de pago automáticamente.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Columna derecha: Demostración visual interactiva de conversación */}
            <div className="lg:col-span-6 rounded-2xl border border-[#172B35]/15 bg-[#172B35] text-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#005B52] flex items-center justify-center">
                    <Bot className="w-5 h-5 text-[#E6F5F2]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Agente Comercial Vitria</p>
                    <p className="text-xs text-white/65">
                      Demostración interactiva de conversación
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#E6F5F2]/85">Demo ilustrativa</span>
              </div>

              {/* Conversación base + respuesta dinámica */}
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-xl bg-white/12 px-3.5 py-2.5 text-white">
                    <p className="text-[11px] text-white/60 mb-0.5">Cliente</p>
                    <p>Hola, ¿tienen este producto disponible?</p>
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[92%] rounded-xl bg-[#005B52] px-3.5 py-3 text-white space-y-2.5">
                    <div>
                      <p className="text-[11px] text-[#E6F5F2]/75 mb-0.5">Agente Vitria</p>
                      <p>¡Hola! Sí, tenemos estas opciones disponibles. ¿Qué color prefieres?</p>
                    </div>

                    {/* Tarjetas de producto dentro del chat */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="rounded-lg bg-white text-[#172B35] p-2 flex items-center gap-2.5">
                        <img
                          src="/src/assets/images/lingerie_conjunto_encaje_1795938168719.jpg"
                          alt="Conjunto Esmeralda en demostración de agente WhatsApp"
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">Conjunto Encaje</p>
                          <p className="text-[11px] text-[#172B35]/65">Esmeralda · Talla M</p>
                          <p className="text-xs font-mono-tabular font-bold text-[#005B52]">
                            $118.000
                          </p>
                        </div>
                      </div>
                      <div className="rounded-lg bg-white text-[#172B35] p-2 flex items-center gap-2.5">
                        <img
                          src="/src/assets/images/lingerie_body_negro_1795938169436.jpg"
                          alt="Body Nocturno Negro en demostración de agente WhatsApp"
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">Body Micro-Modal</p>
                          <p className="text-[11px] text-[#172B35]/65">Negro · Talla S/M</p>
                          <p className="text-xs font-mono-tabular font-bold text-[#005B52]">
                            $132.000
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Paso interactivo seleccionado */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-xl bg-white/12 px-3.5 py-2.5 text-white">
                    <p className="text-[11px] text-white/60 mb-0.5">Cliente</p>
                    <p>{scenario.customerMsg}</p>
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[92%] rounded-xl bg-[#0D9488]/30 border border-[#0D9488]/50 px-3.5 py-3 text-white space-y-2">
                    <p className="text-[11px] text-[#E6F5F2]/80">Agente Vitria</p>
                    <p>{scenario.agentMsg}</p>

                    {scenario.showOrderCard && (
                      <div className="rounded-lg bg-white text-[#172B35] p-3 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between font-bold">
                          <span className="flex items-center gap-1.5 text-[#005B52]">
                            <CheckCircle2 className="w-4 h-4" />
                            Confirmación de pedido #VIT-2094
                          </span>
                          <span className="font-mono-tabular">$118.000 COP</span>
                        </div>
                        <p className="text-[#172B35]/70">
                          1x Conjunto Encaje Esmeralda (Talla M) · Descontado de inventario
                        </p>
                        <div className="pt-1 flex items-center gap-1.5 text-[#005B52] font-semibold">
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Enlace de pago digital generado</span>
                        </div>
                      </div>
                    )}

                    {scenario.showTransferBadge && (
                      <div className="rounded-lg bg-white/10 px-3 py-2 text-xs flex items-center gap-2 text-[#E6F5F2]">
                        <UserRoundCheck className="w-4 h-4 shrink-0" />
                        <span>Conversación derivada al asesor humano con contexto completo.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Botones para probar cada etapa */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                <p className="text-xs text-white/70">
                  Prueba cada momento de la conversación de demostración:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DEMO_SCENARIOS.map((item) => {
                    const active = item.id === activeScenario;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveScenario(item.id)}
                        className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors border ${
                          active
                            ? 'bg-[#005B52] border-[#0D9488] text-white'
                            : 'bg-white/5 border-white/12 text-white/80 hover:bg-white/10'
                        }`}
                      >
                        {item.buttonLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección 7: Comercio omnicanal */}
      <section id="soluciones" className="bg-[#F5F7F9] py-16 lg:py-24 border-b border-[#172B35]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-sm font-medium text-[#005B52]">Comercio omnicanal</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172B35] text-balance">
              Vende donde estén tus clientes. Controla todo desde Vitria.
            </h2>
            <p className="text-base text-[#172B35]/75">
              Todos tus canales de atención, cobro y gestión operan conectados en tiempo real a un
              núcleo central único.
            </p>
          </div>

          <div className="rounded-2xl border border-[#172B35]/12 bg-white p-6 lg:p-8 space-y-8">
            {/* Núcleo central Vitria */}
            <div className="rounded-xl bg-[#172B35] text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#E6F5F2]/80">Ecosistema central Vitria</p>
                <h3 className="font-display text-xl sm:text-2xl font-bold">
                  Productos · Inventarios · Pedidos · Clientes
                </h3>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-[#E6F5F2]">
                <span className="inline-flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-[#0D9488]" />
                  Stock unificado
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-[#0D9488]" />
                  Trazabilidad por canal
                </span>
              </div>
            </div>

            {/* 7 canales conectados */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {OMNICHANNEL_NODES.map((node) => {
                const Icon = node.icon;
                return (
                  <div
                    key={node.title}
                    className="rounded-xl border border-[#172B35]/10 bg-[#F5F7F9] p-4 space-y-2"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#E6F5F2] text-[#005B52] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-bold text-[#172B35]">{node.title}</h4>
                    <p className="text-xs text-[#172B35]/70 leading-relaxed">{node.detail}</p>
                  </div>
                );
              })}
              <div className="rounded-xl border border-[#005B52]/20 bg-[#E6F5F2]/70 p-4 flex flex-col justify-between space-y-2">
                <p className="text-xs font-semibold text-[#005B52]">Sincronización continua</p>
                <p className="text-xs text-[#172B35]/80 leading-relaxed">
                  Sin duplicar catálogos ni descuadrar existencias cuando vendes en caja física y en
                  línea al mismo tiempo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
