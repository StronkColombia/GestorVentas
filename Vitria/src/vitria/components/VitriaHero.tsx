import { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Box,
  Check,
  CreditCard,
  LayoutDashboard,
  MessageCircle,
  MonitorSmartphone,
  Package,
  ShoppingBag,
  Smartphone,
  Store,
  TrendingUp,
} from 'lucide-react';
import { VITRIA_BRAND } from '../config/vitriaConfig';

interface VitriaHeroProps {
  onStartTrial: () => void;
  onRequestDemo: () => void;
  onExploreDemoPanel: () => void;
}

type HeroPreviewSurface = 'integral' | 'dashboard' | 'pos' | 'tienda' | 'whatsapp';

const HERO_TABS: Array<{ id: HeroPreviewSurface; label: string }> = [
  { id: 'integral', label: 'Ecosistema completo' },
  { id: 'dashboard', label: 'Dashboard administrativo' },
  { id: 'pos', label: 'Punto de venta POS' },
  { id: 'tienda', label: 'Tienda móvil' },
  { id: 'whatsapp', label: 'WhatsApp y pedidos' },
];

export function VitriaHero({
  onStartTrial,
  onRequestDemo,
  onExploreDemoPanel,
}: VitriaHeroProps) {
  const [surface, setSurface] = useState<HeroPreviewSurface>('integral');

  return (
    <section id="inicio" className="bg-white border-b border-[#172B35]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20 space-y-12">
        {/* Propuesta de valor */}
        <div className="max-w-3xl space-y-5">
          <p className="text-sm font-medium text-[#005B52]">
            {VITRIA_BRAND.primarySlogan}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-[#172B35] leading-[1.08] text-balance">
            {VITRIA_BRAND.heroTitle}
          </h1>

          <p className="text-base sm:text-lg text-[#172B35]/75 leading-relaxed max-w-2xl">
            {VITRIA_BRAND.heroDescription}
          </p>

          <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              onClick={onStartTrial}
              className="min-h-[46px] px-6 py-3 text-sm font-semibold text-white bg-[#005B52] hover:bg-[#00463f] rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Comenzar mis 15 días gratis</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onRequestDemo}
              className="min-h-[46px] px-6 py-3 text-sm font-semibold text-[#172B35] bg-[#F5F7F9] hover:bg-[#E6F5F2] border border-[#172B35]/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Solicitar demostración
            </button>

            <button
              type="button"
              onClick={onExploreDemoPanel}
              className="min-h-[46px] px-4 py-3 text-sm font-medium text-[#005B52] hover:underline whitespace-nowrap shrink-0 text-left sm:text-center"
            >
              Ver entorno interactivo
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#172B35]/65 pt-1">
            <span>{VITRIA_BRAND.trialReassurance}</span>
            <span aria-hidden="true">·</span>
            <span>{VITRIA_BRAND.secondarySlogan}</span>
          </div>
        </div>

        {/* Composición visual interactiva multi-superficie */}
        <div className="rounded-2xl border border-[#172B35]/12 bg-[#F5F7F9] p-4 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#172B35]/60">
                Vista comercial ilustrativa de interfaz
              </p>
              <p className="text-sm font-semibold text-[#172B35]">
                Explora cada módulo conectado en tiempo real dentro de Vitria
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Superficies del ecosistema Vitria"
              className="flex items-center gap-1 p-1 bg-white border border-[#172B35]/10 rounded-lg overflow-x-auto"
            >
              {HERO_TABS.map((tab) => {
                const active = surface === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSurface(tab.id)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#005B52] text-white'
                        : 'text-[#172B35]/70 hover:text-[#172B35] hover:bg-[#F5F7F9]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vista Integral: Dashboard + POS + Tienda móvil + WhatsApp + Notificaciones */}
          {surface === 'integral' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* Bloque izquierdo/centro (8 cols): Dashboard administrativo + POS */}
              <div className="lg:col-span-8 flex flex-col gap-4">
                {/* Dashboard administrativo */}
                <div className="rounded-xl border border-[#172B35]/12 bg-white overflow-hidden">
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    {/* Sidebar administrativo fiel a identidad visual */}
                    <div className="md:col-span-4 lg:col-span-3 bg-[#172B35] text-white p-4 flex flex-col justify-between space-y-4">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="font-display text-sm font-bold tracking-tight">
                            Vitria Admin
                          </span>
                          <span className="text-[11px] text-[#E6F5F2]/70">Panel</span>
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="px-2.5 py-2 rounded-md bg-[#005B52] text-white font-medium flex items-center gap-2">
                            <LayoutDashboard className="w-3.5 h-3.5" />
                            <span>Inicio</span>
                          </div>
                          <div className="px-2.5 py-1.5 text-white/75 flex items-center gap-2">
                            <Package className="w-3.5 h-3.5" />
                            <span>Productos e inventario</span>
                          </div>
                          <div className="px-2.5 py-1.5 text-white/75 flex items-center gap-2">
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Pedidos multicanal</span>
                          </div>
                          <div className="px-2.5 py-1.5 text-white/75 flex items-center gap-2">
                            <MonitorSmartphone className="w-3.5 h-3.5" />
                            <span>Punto de venta POS</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-white/55">
                        Multitenant · Aislado por empresa
                      </p>
                    </div>

                    {/* Métricas e inventarios */}
                    <div className="md:col-span-8 lg:col-span-9 p-4 sm:p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs text-[#172B35]/60">
                            Panel comercial de demostración
                          </p>
                          <p className="text-sm font-bold text-[#172B35]">
                            Resumen operativo del día
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#005B52]">
                          <Bell className="w-3.5 h-3.5" />
                          <span>3 notificaciones de pedidos</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div className="rounded-lg bg-[#F5F7F9] p-3">
                          <p className="text-[11px] text-[#172B35]/65">Ventas acumuladas</p>
                          <p className="text-base font-bold font-mono-tabular text-[#172B35] mt-0.5">
                            $18.420.000
                          </p>
                          <p className="text-[11px] text-[#005B52] mt-0.5">Tienda + POS + WhatsApp</p>
                        </div>
                        <div className="rounded-lg bg-[#F5F7F9] p-3">
                          <p className="text-[11px] text-[#172B35]/65">Pedidos activos</p>
                          <p className="text-base font-bold font-mono-tabular text-[#172B35] mt-0.5">
                            34
                          </p>
                          <p className="text-[11px] text-[#172B35]/65 mt-0.5">8 por despachar</p>
                        </div>
                        <div className="col-span-2 sm:col-span-1 rounded-lg bg-[#E6F5F2] p-3">
                          <p className="text-[11px] text-[#005B52] font-medium">
                            Inventario sincronizado
                          </p>
                          <p className="text-base font-bold font-mono-tabular text-[#172B35] mt-0.5">
                            248 refs.
                          </p>
                          <p className="text-[11px] text-[#005B52] mt-0.5">14 uds. por recibir</p>
                        </div>
                      </div>

                      {/* Barra de rendimiento por canal */}
                      <div className="space-y-2 pt-1 border-t border-[#172B35]/10">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#172B35]">
                            Distribución por canal de venta
                          </span>
                          <span className="font-mono-tabular text-[#172B35]/65">
                            POS 46% · Tienda web 32% · WhatsApp 22%
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-[#F5F7F9] overflow-hidden flex">
                          <div className="h-full bg-[#005B52]" style={{ width: '46%' }} />
                          <div className="h-full bg-[#0D9488]" style={{ width: '32%' }} />
                          <div className="h-full bg-[#172B35]" style={{ width: '22%' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fila inferior: Interfaz POS + Notificaciones y productos */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-7 rounded-xl border border-[#172B35]/12 bg-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MonitorSmartphone className="w-4 h-4 text-[#005B52]" />
                        <span className="text-xs font-bold text-[#172B35]">
                          Punto de venta POS · Caja 01
                        </span>
                      </div>
                      <span className="text-[11px] font-mono-tabular text-[#005B52]">
                        Escáner activo
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-lg bg-[#F5F7F9] p-2.5 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-[#172B35]">Chaqueta Lino</p>
                          <p className="text-[11px] text-[#172B35]/60">Talla M · Verde</p>
                        </div>
                        <span className="font-mono-tabular font-bold text-[#005B52]">$169.000</span>
                      </div>
                      <div className="rounded-lg bg-[#F5F7F9] p-2.5 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-[#172B35]">Tenis Urbano</p>
                          <p className="text-[11px] text-[#172B35]/60">Talla 40 · Blanco</p>
                        </div>
                        <span className="font-mono-tabular font-bold text-[#005B52]">$210.000</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#172B35]/10 text-xs">
                      <span className="text-[#172B35]/70">Total en ticket · 2 ítems</span>
                      <span className="px-3 py-1.5 rounded-md bg-[#005B52] text-white font-semibold font-mono-tabular">
                        Cobrar $379.000
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-5 rounded-xl border border-[#172B35]/12 bg-white p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#172B35]">
                        Alertas e inventario
                      </span>
                      <Box className="w-4 h-4 text-[#0D9488]" />
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between py-1 border-b border-[#172B35]/8">
                        <span className="text-[#172B35]/80">Nuevo pedido tienda web</span>
                        <span className="font-mono-tabular font-semibold text-[#005B52]">#VIT-1084</span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-[#172B35]/8">
                        <span className="text-[#172B35]/80">Mercancía por recibir</span>
                        <span className="font-mono-tabular text-[#172B35]">32 uds.</span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-[#172B35]/80">Stock bajo · Ref. 402</span>
                        <span className="font-mono-tabular text-amber-700 font-semibold">3 disp.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Columna derecha (4 cols): Tienda virtual móvil + Conversación WhatsApp */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                {/* Mockup teléfono tienda virtual */}
                <div className="rounded-xl border border-[#172B35]/12 bg-white p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-[#005B52]" />
                      <span className="text-xs font-bold text-[#172B35]">
                        Tienda virtual móvil
                      </span>
                    </div>
                    <span className="text-[11px] text-[#005B52] font-medium">/tienda/marca</span>
                  </div>

                  <div className="rounded-xl border border-[#172B35]/15 bg-[#F5F7F9] p-2.5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#172B35]">
                      <span>Boutique Aura</span>
                      <span className="text-[#005B52]">Carrito (1)</span>
                    </div>
                    <div className="aspect-[16/9] rounded-lg overflow-hidden bg-white border border-[#172B35]/10">
                      <img
                        src="/src/assets/images/vitria_sector_ropa_1797196772769.jpg"
                        alt="Ejemplo de tienda virtual móvil en Vitria"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#172B35]">Blazer Lino Natural</p>
                        <p className="text-[11px] font-mono-tabular text-[#005B52] font-bold">
                          $189.000 COP
                        </p>
                      </div>
                      <span className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#005B52] rounded-md">
                        Comprar
                      </span>
                    </div>
                  </div>
                </div>

                {/* Conversación comercial por WhatsApp */}
                <div className="rounded-xl border border-[#172B35]/12 bg-[#172B35] text-white p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-[#0D9488]" />
                      <span className="text-xs font-semibold">WhatsApp comercial · Demo</span>
                    </div>
                    <span className="text-[11px] text-[#E6F5F2]/80">Agente Vitria</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="rounded-lg bg-white/10 px-3 py-2 text-white/90">
                      Cliente: Hola, ¿tienen el blazer lino disponible en talla M?
                    </div>
                    <div className="rounded-lg bg-[#005B52] px-3 py-2 text-white">
                      Agente Vitria: ¡Hola! Sí, tenemos 6 unidades disponibles en talla M. ¿Te genero el
                      enlace de pago o prefieres recoger en sede?
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Vista enfocada: Dashboard administrativo */}
          {surface === 'dashboard' && (
            <div className="rounded-xl border border-[#172B35]/12 bg-white p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#172B35]/10">
                <div>
                  <h3 className="text-base font-bold text-[#172B35]">
                    Dashboard administrativo multicanal (ilustrativo)
                  </h3>
                  <p className="text-xs text-[#172B35]/65">
                    Consolidado de ventas, inventario, rentabilidad y rendimiento por sede y usuario.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#005B52]">
                  Actualización automática desde POS y tienda web
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl bg-[#F5F7F9] p-4">
                  <p className="text-xs text-[#172B35]/65">Ventas totales</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#172B35] mt-1">
                    $18.420.000
                  </p>
                  <p className="text-xs text-[#005B52] mt-1">Mes en curso</p>
                </div>
                <div className="rounded-xl bg-[#F5F7F9] p-4">
                  <p className="text-xs text-[#172B35]/65">Pedidos pendientes</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#172B35] mt-1">11</p>
                  <p className="text-xs text-[#172B35]/65 mt-1">4 en espera de pago</p>
                </div>
                <div className="rounded-xl bg-[#F5F7F9] p-4">
                  <p className="text-xs text-[#172B35]/65">Productos disponibles</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#172B35] mt-1">248</p>
                  <p className="text-xs text-[#172B35]/65 mt-1">2 sucursales activas</p>
                </div>
                <div className="rounded-xl bg-[#E6F5F2] p-4">
                  <p className="text-xs text-[#005B52] font-medium">Margen comercial bruto</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#172B35] mt-1">38,4%</p>
                  <p className="text-xs text-[#005B52] mt-1">Costo vs. precio venta</p>
                </div>
              </div>
            </div>
          )}

          {/* Vista enfocada: Punto de venta POS */}
          {surface === 'pos' && (
            <div className="rounded-xl border border-[#172B35]/12 bg-white p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-[#172B35]">
                    Catálogo táctil de caja · Lector de código de barras
                  </p>
                  <span className="text-xs font-mono-tabular text-[#005B52]">Caja 01 abierta</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {[
                    { sku: 'REF-104', name: 'Tenis Urbano Blanco', stock: '12 uds.', price: '$210.000' },
                    { sku: 'REF-209', name: 'Chaqueta Lino Verde', stock: '6 uds.', price: '$169.000' },
                    { sku: 'REF-315', name: 'Camisa Oxford Azul', stock: '19 uds.', price: '$118.000' },
                    { sku: 'REF-408', name: 'Bolso Cuero Minimal', stock: '4 uds.', price: '$245.000' },
                  ].map((item) => (
                    <div
                      key={item.sku}
                      className="rounded-lg border border-[#172B35]/10 bg-[#F5F7F9] p-3 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-mono-tabular text-[11px] text-[#172B35]/60">{item.sku}</p>
                        <p className="font-semibold text-[#172B35]">{item.name}</p>
                        <p className="text-[11px] text-[#005B52]">{item.stock}</p>
                      </div>
                      <span className="font-mono-tabular font-bold text-[#172B35]">{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 rounded-xl bg-[#F5F7F9] border border-[#172B35]/10 p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-2 text-xs">
                  <p className="font-bold text-[#172B35]">Orden de caja actual</p>
                  <div className="flex justify-between">
                    <span>1x Tenis Urbano Blanco (Talla 40)</span>
                    <span className="font-mono-tabular font-semibold">$210.000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>1x Chaqueta Lino Verde (Talla M)</span>
                    <span className="font-mono-tabular font-semibold">$169.000</span>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#172B35]/10 space-y-2">
                  <div className="flex justify-between text-sm font-bold text-[#172B35]">
                    <span>Total a cobrar</span>
                    <span className="font-mono-tabular text-[#005B52]">$379.000 COP</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-[11px] font-medium">
                    <span className="py-1.5 text-center rounded bg-[#005B52] text-white">Efectivo</span>
                    <span className="py-1.5 text-center rounded bg-white border border-[#172B35]/15">Datáfono</span>
                    <span className="py-1.5 text-center rounded bg-white border border-[#172B35]/15">Pago digital</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Vista enfocada: Tienda móvil */}
          {surface === 'tienda' && (
            <div className="rounded-xl border border-[#172B35]/12 bg-white p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 max-w-xs mx-auto w-full rounded-2xl border-2 border-[#172B35] bg-[#F5F7F9] p-3 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#172B35]">
                  <span className="flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-[#005B52]" />
                    Calzado Norte
                  </span>
                  <span className="text-[#005B52]">Catálogo</span>
                </div>
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-white">
                  <img
                    src="/src/assets/images/vitria_sector_calzado_1797196773121.jpg"
                    alt="Vista móvil de tienda virtual en Vitria"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#172B35]">Sneaker Cuero Travertino</p>
                  <p className="text-xs font-mono-tabular font-bold text-[#005B52]">$245.000 COP</p>
                  <div className="flex gap-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-white border border-[#172B35]/15">38</span>
                    <span className="px-2 py-0.5 rounded bg-[#005B52] text-white">39</span>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#172B35]/15">40</span>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#172B35]/15">41</span>
                  </div>
                </div>
              </div>
              <div className="md:col-span-7 space-y-3">
                <h3 className="text-lg font-bold text-[#172B35]">
                  Tu tienda virtual propia, lista para compartir por enlace o WhatsApp
                </h3>
                <p className="text-sm text-[#172B35]/75 leading-relaxed">
                  Tus clientes navegan por categorías, eligen talla o color, agregan al carrito y
                  confirman su pedido con pago digital o seguimiento por WhatsApp.
                </p>
                <ul className="space-y-1.5 text-sm text-[#172B35]/80">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#0D9488]" />
                    <span>Identidad visual y dominio propio por comercio</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#0D9488]" />
                    <span>Existencias sincronizadas automáticamente con tu caja POS</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* Vista enfocada: WhatsApp y pedidos */}
          {surface === 'whatsapp' && (
            <div className="rounded-xl border border-[#172B35]/12 bg-white p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl bg-[#172B35] text-white p-4 space-y-3">
                <p className="text-xs font-semibold text-[#E6F5F2]">
                  Conversación comercial por WhatsApp (Demostración)
                </p>
                <div className="space-y-2 text-xs">
                  <div className="rounded-lg bg-white/10 p-2.5">
                    Cliente: Hola, ¿tienen disponibilidad de referencia BRI-101 en talla M?
                  </div>
                  <div className="rounded-lg bg-[#005B52] p-2.5">
                    Agente Vitria: ¡Hola! Sí, tenemos disponible en Esmeralda (8 uds.) y Negro (2
                    uds.) por $118.000 COP. ¿Cuál prefieres para apartar tu pedido?
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-[#F5F7F9] border border-[#172B35]/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#172B35]">
                    Trazabilidad automática en Pedidos
                  </span>
                  <TrendingUp className="w-4 h-4 text-[#005B52]" />
                </div>
                <div className="space-y-2 text-xs">
                  <div className="rounded-lg bg-white p-3 border border-[#172B35]/10 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#172B35]">Pedido #VIT-2091 · WhatsApp</p>
                      <p className="text-[11px] text-[#172B35]/60">Enlace de pago digital generado</p>
                    </div>
                    <CreditCard className="w-4 h-4 text-[#0D9488]" />
                  </div>
                  <div className="rounded-lg bg-white p-3 border border-[#172B35]/10 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#172B35]">Pedido #VIT-2090 · Tienda web</p>
                      <p className="text-[11px] text-[#172B35]/60">Pago confirmado · Listo para envío</p>
                    </div>
                    <Check className="w-4 h-4 text-[#005B52]" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
