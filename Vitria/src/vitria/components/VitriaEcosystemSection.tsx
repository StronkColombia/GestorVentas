import { useState } from 'react';
import {
  Barcode,
  Building2,
  Check,
  CreditCard,
  Handshake,
  Lock,
  MonitorSmartphone,
  Package,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import { VITRIA_AVAILABILITY_LABELS, VITRIA_MODULES } from '../config/vitriaConfig';

type DashboardPerspective = 'admin' | 'individual';
type InventorySubTab = 'stock' | 'incoming';
type OrdersChannelFilter = 'todos' | 'tienda' | 'whatsapp' | 'pos';

export function VitriaEcosystemSection() {
  const [dashboardPerspective, setDashboardPerspective] =
    useState<DashboardPerspective>('admin');
  const [inventoryTab, setInventoryTab] = useState<InventorySubTab>('stock');
  const [ordersFilter, setOrdersChannelFilter] = useState<OrdersChannelFilter>('todos');
  const [selectedColor, setSelectedColor] = useState<'Esmeralda' | 'Negro' | 'Marfil'>('Esmeralda');
  const [selectedSize, setSelectedSize] = useState<'S' | 'M' | 'L'>('M');

  const sampleOrders = [
    {
      id: 'VIT-4021',
      channel: 'tienda' as const,
      channelLabel: 'Tienda virtual',
      customer: 'Camila Navarro',
      status: 'Pagado · En alistamiento',
      amount: '$189.000',
    },
    {
      id: 'VIT-4020',
      channel: 'whatsapp' as const,
      channelLabel: 'WhatsApp',
      customer: 'Julián Pardo',
      status: 'Enlace de pago enviado',
      amount: '$118.000',
    },
    {
      id: 'VIT-4019',
      channel: 'pos' as const,
      channelLabel: 'Punto de venta POS',
      customer: 'Venta en mostrador',
      status: 'Cobrado · Entregado',
      amount: '$245.000',
    },
  ].filter((o) => ordersFilter === 'todos' || o.channel === ordersFilter);

  return (
    <section id="funcionalidades" className="bg-[#F5F7F9] py-16 lg:py-24 border-b border-[#172B35]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="max-w-3xl space-y-3">
          <p className="text-sm font-medium text-[#005B52]">Ecosistema de funcionalidades</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172B35] text-balance">
            Todas las herramientas que tu negocio necesita para crecer.
          </h2>
          <p className="text-base text-[#172B35]/75 leading-relaxed">
            Cada módulo comparte un único catálogo, inventario y registro de clientes, con
            visibilidad transparente sobre su estado actual dentro de la plataforma.
          </p>
        </div>

        {/* 01. Tienda virtual y catálogo digital */}
        <div className="rounded-2xl border border-[#172B35]/12 bg-white p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#172B35]/65">
              <span className="font-mono-tabular font-semibold text-[#005B52]">01</span>
              <span aria-hidden="true">·</span>
              <span>{VITRIA_MODULES[0].title}</span>
              <span aria-hidden="true">·</span>
              <span>{VITRIA_AVAILABILITY_LABELS[VITRIA_MODULES[0].availability]}</span>
            </div>
            <h3 className="font-display text-2xl font-bold text-[#172B35] text-balance">
              {VITRIA_MODULES[0].commercialHeadline}
            </h3>
            <p className="text-sm sm:text-base text-[#172B35]/75 leading-relaxed">
              {VITRIA_MODULES[0].description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-sm text-[#172B35]/85">
              {[
                'Tienda virtual personalizada',
                'Catálogo público y categorías',
                'Variantes, tallas y colores',
                'Imágenes, precios y promociones',
                'Carrito y generación de pedidos',
                'Enlace público y flujo WhatsApp',
              ].map((feat) => (
                <div key={feat} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#0D9488] shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Demo interactiva de ficha en tienda virtual */}
          <div className="lg:col-span-6 rounded-xl border border-[#172B35]/12 bg-[#F5F7F9] p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-white rounded-xl p-4 border border-[#172B35]/10">
              <div className="sm:col-span-5 aspect-[4/3] rounded-lg overflow-hidden bg-[#F5F7F9]">
                <img
                  src="/src/assets/images/lingerie_conjunto_encaje_1795938168719.jpg"
                  alt="Ejemplo de producto con variantes de color y talla en tienda virtual Vitria"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 space-y-3">
                <div>
                  <p className="text-[11px] font-mono-tabular text-[#172B35]/60">
                    vitria.com/tienda/tu-marca
                  </p>
                  <p className="text-sm font-bold text-[#172B35] mt-0.5">
                    Conjunto Encaje Botánico
                  </p>
                  <p className="text-base font-bold font-mono-tabular text-[#005B52] mt-0.5">
                    $118.000 COP
                  </p>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="text-[#172B35]/70">Color: {selectedColor}</p>
                  <div className="flex items-center gap-1.5">
                    {(['Esmeralda', 'Negro', 'Marfil'] as const).map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                          selectedColor === color
                            ? 'border-[#005B52] bg-[#E6F5F2] text-[#005B52]'
                            : 'border-[#172B35]/15 text-[#172B35]/75 hover:bg-[#F5F7F9]'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="text-[#172B35]/70">Talla: {selectedSize}</p>
                  <div className="flex items-center gap-1.5">
                    {(['S', 'M', 'L'] as const).map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`w-8 h-7 rounded-md border text-[11px] font-semibold transition-colors ${
                          selectedSize === size
                            ? 'border-[#005B52] bg-[#005B52] text-white'
                            : 'border-[#172B35]/15 text-[#172B35]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 text-xs font-semibold">
                  <span className="flex-1 py-2 px-3 rounded-lg bg-[#005B52] text-white text-center inline-flex items-center justify-center gap-1.5">
                    <ShoppingCart className="w-3.5 h-3.5" />
                    Agregar al carrito
                  </span>
                  <span className="py-2 px-3 rounded-lg bg-[#E6F5F2] text-[#005B52]">
                    WhatsApp
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 02. Punto de venta POS & 03. Productos e inventarios */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 02. POS */}
          <div className="lg:col-span-6 rounded-2xl border border-[#172B35]/12 bg-white p-6 lg:p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#172B35]/65">
                <span className="font-mono-tabular font-semibold text-[#005B52]">02</span>
                <span aria-hidden="true">·</span>
                <span>Punto de venta POS</span>
                <span aria-hidden="true">·</span>
                <span>{VITRIA_AVAILABILITY_LABELS[VITRIA_MODULES[1].availability]}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#172B35] text-balance">
                Transforma cualquier dispositivo en tu punto de venta.
              </h3>
              <p className="text-sm text-[#172B35]/75 leading-relaxed">
                {VITRIA_MODULES[1].description}
              </p>
            </div>

            <div className="rounded-xl bg-[#F5F7F9] border border-[#172B35]/10 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#172B35] flex items-center gap-1.5">
                  <MonitorSmartphone className="w-4 h-4 text-[#005B52]" />
                  Interfaz táctil adaptable
                </span>
                <span className="font-mono-tabular text-[#005B52] flex items-center gap-1">
                  <Barcode className="w-3.5 h-3.5" />
                  Código de barras listo
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-[#172B35]/80">
                {[
                  'Apertura y cierre de caja',
                  'Búsqueda instantánea',
                  'Descuentos en ticket',
                  'Múltiples medios de pago',
                  'Comprobantes de venta',
                  'Administración de cajeros',
                ].map((item) => (
                  <div key={item} className="rounded-lg bg-white border border-[#172B35]/8 px-2.5 py-2">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 03. Productos, inventarios y mercancía por recibir */}
          <div className="lg:col-span-6 rounded-2xl border border-[#172B35]/12 bg-white p-6 lg:p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs text-[#172B35]/65">
                  <span className="font-mono-tabular font-semibold text-[#005B52]">03</span>
                  <span aria-hidden="true">·</span>
                  <span>Productos e inventarios</span>
                  <span aria-hidden="true">·</span>
                  <span>Sincronizado web + físico</span>
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#F5F7F9] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setInventoryTab('stock')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                      inventoryTab === 'stock'
                        ? 'bg-white text-[#172B35] shadow-xs'
                        : 'text-[#172B35]/65'
                    }`}
                  >
                    Existencias
                  </button>
                  <button
                    type="button"
                    onClick={() => setInventoryTab('incoming')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                      inventoryTab === 'incoming'
                        ? 'bg-white text-[#172B35] shadow-xs'
                        : 'text-[#172B35]/65'
                    }`}
                  >
                    Mercancía por recibir
                  </button>
                </div>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#172B35] text-balance">
                {VITRIA_MODULES[2].commercialHeadline}
              </h3>
              <p className="text-sm text-[#172B35]/75 leading-relaxed">
                {VITRIA_MODULES[2].description}
              </p>
            </div>

            {inventoryTab === 'stock' ? (
              <div className="rounded-xl bg-[#F5F7F9] border border-[#172B35]/10 p-4 space-y-2 text-xs">
                <div className="grid grid-cols-4 font-semibold text-[#172B35]/65 pb-1.5 border-b border-[#172B35]/10">
                  <span>Referencia</span>
                  <span>Costo / Venta</span>
                  <span>Existencia</span>
                  <span className="text-right">Sucursal</span>
                </div>
                <div className="grid grid-cols-4 items-center py-1.5 border-b border-[#172B35]/8">
                  <span className="font-semibold text-[#172B35]">BRI-101 · M</span>
                  <span className="font-mono-tabular">$62k / $118k</span>
                  <span className="font-mono-tabular text-[#005B52] font-semibold">19 uds.</span>
                  <span className="text-right">Principal</span>
                </div>
                <div className="grid grid-cols-4 items-center py-1.5">
                  <span className="font-semibold text-[#172B35]">CAL-204 · 39</span>
                  <span className="font-mono-tabular">$110k / $210k</span>
                  <span className="font-mono-tabular text-amber-700 font-semibold">2 uds. (Alerta)</span>
                  <span className="text-right">Norte</span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#E6F5F2] border border-[#005B52]/15 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between font-semibold text-[#005B52]">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4" />
                    Seguimiento de recepción de mercancía
                  </span>
                  <span>En tránsito</span>
                </div>
                <div className="rounded-lg bg-white p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#172B35]">Orden compra #OC-312 · Proveedor Moda</p>
                    <p className="text-[#172B35]/65">48 unidades pendientes de ingreso a bodega</p>
                  </div>
                  <span className="font-mono-tabular font-bold text-[#005B52]">+48 uds.</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 04. Gestión de pedidos multicanal */}
        <div className="rounded-2xl border border-[#172B35]/12 bg-white p-6 lg:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-[#172B35]/65">
                <span className="font-mono-tabular font-semibold text-[#005B52]">04</span>
                <span aria-hidden="true">·</span>
                <span>Gestión de pedidos</span>
                <span aria-hidden="true">·</span>
                <span>{VITRIA_AVAILABILITY_LABELS[VITRIA_MODULES[3].availability]}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#172B35]">
                {VITRIA_MODULES[3].commercialHeadline}
              </h3>
              <p className="text-sm text-[#172B35]/75">{VITRIA_MODULES[3].description}</p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F5F7F9] rounded-lg self-start max-w-full overflow-x-auto">
              {[
                { id: 'todos', label: 'Todos' },
                { id: 'tienda', label: 'Tienda virtual' },
                { id: 'whatsapp', label: 'WhatsApp' },
                { id: 'pos', label: 'POS' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOrdersChannelFilter(tab.id as OrdersChannelFilter)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    ordersFilter === tab.id
                      ? 'bg-[#005B52] text-white'
                      : 'text-[#172B35]/75 hover:text-[#172B35]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#172B35]/10 text-xs text-[#172B35]/60">
                  <th className="py-2.5 pr-4 font-medium">Pedido</th>
                  <th className="py-2.5 pr-4 font-medium">Canal</th>
                  <th className="py-2.5 pr-4 font-medium">Cliente</th>
                  <th className="py-2.5 pr-4 font-medium">Estado y pago</th>
                  <th className="py-2.5 text-right font-medium">Valor COP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#172B35]/8">
                {sampleOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-mono-tabular font-semibold text-[#172B35]">
                      #{order.id}
                    </td>
                    <td className="py-3 pr-4 text-[#172B35]/80">{order.channelLabel}</td>
                    <td className="py-3 pr-4 text-[#172B35]">{order.customer}</td>
                    <td className="py-3 pr-4 text-[#005B52] font-medium">{order.status}</td>
                    <td className="py-3 text-right font-mono-tabular font-bold text-[#172B35]">
                      {order.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 05. Dashboard Administrativo vs Dashboard Personalizado por Usuario */}
        <div className="rounded-2xl border border-[#172B35]/12 bg-white p-6 lg:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#172B35]/65">
                <span className="font-mono-tabular font-semibold text-[#005B52]">05</span>
                <span aria-hidden="true">·</span>
                <span>Dashboards por rol y permisos</span>
                <span aria-hidden="true">·</span>
                <span>{VITRIA_AVAILABILITY_LABELS[VITRIA_MODULES[4].availability]}</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#172B35] text-balance">
                Cada integrante de tu equipo tiene su propio espacio de trabajo.
              </h3>
              <p className="text-sm sm:text-base text-[#172B35]/75">
                Diferencia claramente los indicadores globales de gerencia del espacio operativo de
                cada vendedor o cajero según sus permisos asignados.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F5F7F9] border border-[#172B35]/10 rounded-lg self-start max-w-full overflow-x-auto">
              <button
                type="button"
                onClick={() => setDashboardPerspective('admin')}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  dashboardPerspective === 'admin'
                    ? 'bg-[#005B52] text-white'
                    : 'text-[#172B35]/75 hover:text-[#172B35]'
                }`}
              >
                Dashboard administrativo
              </button>
              <button
                type="button"
                onClick={() => setDashboardPerspective('individual')}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  dashboardPerspective === 'individual'
                    ? 'bg-[#005B52] text-white'
                    : 'text-[#172B35]/75 hover:text-[#172B35]'
                }`}
              >
                Dashboard por usuario
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Tarjeta activa detallada */}
            <div
              className={`lg:col-span-7 rounded-xl border p-5 space-y-4 ${
                dashboardPerspective === 'admin'
                  ? 'border-[#005B52]/25 bg-[#F5F7F9]'
                  : 'border-[#0D9488]/30 bg-[#E6F5F2]/55'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {dashboardPerspective === 'admin' ? (
                    <Users className="w-4 h-4 text-[#005B52]" />
                  ) : (
                    <UserCheck className="w-4 h-4 text-[#005B52]" />
                  )}
                  <span className="text-sm font-bold text-[#172B35]">
                    {dashboardPerspective === 'admin'
                      ? 'Vista Administrador / Gerencia (Control total)'
                      : 'Vista Usuario / Asesor comercial (Permisos limitados)'}
                  </span>
                </div>
                <span className="text-xs text-[#005B52] font-medium">Ejemplo ilustrativo</span>
              </div>

              {dashboardPerspective === 'admin' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg bg-white p-3">
                    <p className="text-[#172B35]/65">Ventas totales empresa</p>
                    <p className="text-base font-bold font-mono-tabular text-[#172B35] mt-1">
                      $42.850.000
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-3">
                    <p className="text-[#172B35]/65">Rentabilidad comercial</p>
                    <p className="text-base font-bold font-mono-tabular text-[#005B52] mt-1">
                      $16.410.000
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-3 col-span-2 sm:col-span-1">
                    <p className="text-[#172B35]/65">Sucursales activas</p>
                    <p className="text-base font-bold font-mono-tabular text-[#172B35] mt-1">
                      3 sedes
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-3 rounded-lg bg-white p-3 space-y-1.5">
                    <p className="font-semibold text-[#172B35]">
                      Productos más vendidos e indicadores por canal y usuario
                    </p>
                    <p className="text-[#172B35]/70">
                      Comparativa entre sede Principal, Norte y canales digitales con detalle de
                      pedidos pendientes, existencias críticas y desempeño por vendedor.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg bg-white p-3">
                    <p className="text-[#172B35]/65">Ventas individuales</p>
                    <p className="text-base font-bold font-mono-tabular text-[#172B35] mt-1">
                      $6.940.000
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-3">
                    <p className="text-[#172B35]/65">Cumplimiento de meta</p>
                    <p className="text-base font-bold font-mono-tabular text-[#005B52] mt-1">
                      87%
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-3 col-span-2 sm:col-span-1">
                    <p className="text-[#172B35]/65">Pedidos asignados</p>
                    <p className="text-base font-bold font-mono-tabular text-[#172B35] mt-1">
                      9 activos
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-3 rounded-lg bg-white p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#172B35]">
                        Comisiones estimadas (módulo habilitable)
                      </span>
                      <span className="font-mono-tabular font-bold text-[#005B52]">$347.000</span>
                    </div>
                    <p className="text-[#172B35]/70">
                      Incluye historial de operaciones propias, rendimiento personal y lista de
                      actividades comerciales pendientes sin exponer costos privados de gerencia.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Cuadro comparativo claro */}
            <div className="lg:col-span-5 rounded-xl border border-[#172B35]/10 bg-white p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <p className="text-sm font-bold text-[#172B35]">
                  Diferencia operativa entre ambos paneles
                </p>
                <div className="space-y-2.5 text-xs sm:text-sm text-[#172B35]/80">
                  <div className="pb-2.5 border-b border-[#172B35]/8">
                    <p className="font-semibold text-[#172B35]">Dashboard administrativo</p>
                    <p className="text-xs text-[#172B35]/70 mt-0.5">
                      Ventas totales, pedidos pendientes, productos más vendidos, rentabilidad,
                      indicadores de inventario y rendimiento por canal, usuario y sucursal.
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#005B52]">Dashboard personalizado por usuario</p>
                    <p className="text-xs text-[#172B35]/70 mt-0.5">
                      Ventas individuales, pedidos asignados, metas comerciales, cumplimiento,
                      historial de operaciones, pendientes y comisiones cuando se habilitan.
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#172B35]/60">
                Configuración granular de usuarios y permisos incluida según tu plan.
              </p>
            </div>
          </div>
        </div>

        {/* 06. Ecosistema de comunicación entre empresas (Red B2B) */}
        <div className="rounded-2xl border border-[#172B35]/12 bg-white p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#172B35]/65">
              <span className="font-mono-tabular font-semibold text-[#005B52]">06</span>
              <span aria-hidden="true">·</span>
              <span>Red de colaboración empresarial B2B</span>
              <span aria-hidden="true">·</span>
              <span>{VITRIA_AVAILABILITY_LABELS[VITRIA_MODULES[5].availability]}</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#172B35] text-balance">
              {VITRIA_MODULES[5].commercialHeadline}
            </h3>
            <p className="text-sm sm:text-base text-[#172B35]/75 leading-relaxed">
              {VITRIA_MODULES[5].description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#172B35]/85">
              {VITRIA_MODULES[5].highlights.map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Demo B2B visual */}
          <div className="lg:col-span-6 rounded-xl border border-[#172B35]/12 bg-[#F5F7F9] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#172B35] flex items-center gap-1.5">
                <Handshake className="w-4 h-4 text-[#005B52]" />
                Canal comercial B2B · Comercio ↔ Proveedor
              </span>
              <span className="inline-flex items-center gap-1 text-[#005B52] font-medium">
                <Lock className="w-3.5 h-3.5" />
                Datos privados aislados
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-lg bg-white border border-[#172B35]/10 p-3 space-y-1">
                <div className="flex justify-between text-[#172B35]/60">
                  <span className="font-semibold text-[#172B35] flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-[#005B52]" />
                    Calzado Norte (Comercio)
                  </span>
                  <span>Solicitud comercial</span>
                </div>
                <p className="text-[#172B35]/85">
                  ¿Tienen disponibilidad de 12 pares de referencia URB-40 para reposición esta semana?
                </p>
              </div>

              <div className="rounded-lg bg-[#005B52] text-white p-3 space-y-1">
                <div className="flex justify-between text-[#E6F5F2]/80">
                  <span className="font-semibold text-white">Distribuidora Andes (Proveedor)</span>
                  <span>Confirmado</span>
                </div>
                <p>
                  Sí, tenemos 18 pares en bodega. Te compartimos ficha técnica y orden de despacho
                  B2B.
                </p>
              </div>
            </div>

            <p className="text-[11px] text-[#172B35]/65 pt-1">
              Espacio independiente del agente de WhatsApp para clientes finales y del canal de
              soporte técnico.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
