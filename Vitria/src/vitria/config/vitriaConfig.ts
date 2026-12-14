import type {
  FeatureAvailabilityStatus,
  VitriaAddon,
  VitriaComparisonRow,
  VitriaFaqItem,
  VitriaModuleSpec,
  VitriaOnboardingStep,
  VitriaPlan,
  VitriaSectorItem,
} from '../types/vitria';

export const VITRIA_BRAND = {
  name: 'Vitria',
  developer: 'by Falcrosoft',
  fullTitle: 'Vitria by Falcrosoft',
  primarySlogan: 'Tu negocio conectado. Tus ventas sin límites.',
  secondarySlogan: 'Vende, administra, conecta y automatiza desde una sola plataforma.',
  heroTitle: 'Todo tu negocio. Todas tus ventas. Una sola plataforma.',
  heroDescription:
    'Con Vitria puedes vender desde tu tienda física, tu tienda virtual o WhatsApp, controlar tus inventarios, conectar con otras empresas y automatizar tus ventas con inteligencia artificial.',
  trialReassurance: '15 días gratis. Sin tarjeta de crédito. Sin compromisos.',
  legalFooterNote: 'Vitria es un producto desarrollado por Falcrosoft.',
} as const;

export const VITRIA_PALETTE = {
  petrolGreen: '#005B52',
  emeraldGreen: '#0D9488',
  mintLight: '#E6F5F2',
  white: '#FFFFFF',
  surfaceLight: '#F5F7F9',
  inkDark: '#172B35',
} as const;

export const VITRIA_AVAILABILITY_LABELS: Record<FeatureAvailabilityStatus, string> = {
  disponible: 'Disponible',
  beta: 'Beta',
  en_desarrollo: 'En desarrollo',
  proximamente: 'Próximamente',
};

export const VITRIA_ANNUAL_DISCOUNT_RATE = 0.15;

export const VITRIA_PLANS: VitriaPlan[] = [
  {
    id: 'free',
    name: 'Vitria Free',
    tagline: 'Prueba gratuita independiente durante 15 días.',
    monthlyPriceCop: 0,
    isTrialOnly: true,
    trialDays: 15,
    ctaLabel: 'Comenzar gratis',
    limits: {
      products: 'Hasta 20 productos',
      orders: 'Hasta 20 pedidos en prueba',
      users: '1 usuario',
      branches: '1 espacio comercial',
      posRegisters: 'No incluye POS',
    },
    included: [
      'Hasta 20 productos',
      'Hasta 20 pedidos durante la prueba',
      '1 usuario',
      'Tienda virtual',
      'Catálogo digital',
      'Control limitado de existencias',
      'Dashboard básico',
      'Pedidos manuales mediante WhatsApp',
    ],
    excluded: [
      'Punto de venta POS',
      'Inventario avanzado',
      'Agente inteligente de WhatsApp',
      'Chat empresarial',
      'Pagos digitales',
      'Dashboard personalizado por vendedor',
    ],
  },
  {
    id: 'starter',
    name: 'Vitria Starter',
    tagline: 'Ideal para emprendedores y pequeños comercios.',
    monthlyPriceCop: 49900,
    ctaLabel: 'Elegir Starter',
    limits: {
      products: 'Hasta 100 productos',
      orders: '150 pedidos / mes',
      users: '2 usuarios',
      branches: '1 sucursal',
      posRegisters: '1 caja POS',
    },
    included: [
      'Hasta 100 productos',
      '150 pedidos mensuales',
      '2 usuarios',
      '1 sucursal y 1 caja POS',
      'Tienda virtual personalizada',
      'Inventario básico y mercancía por recibir',
      'Gestión de pedidos y clientes',
      'Dashboard administrativo y personalizado por usuario',
      'Chat empresarial básico',
      'Pagos digitales y pedidos manuales por WhatsApp',
    ],
    excluded: ['Agente de inteligencia artificial por WhatsApp'],
  },
  {
    id: 'pro',
    name: 'Vitria Pro',
    tagline: 'Para negocios en expansión que automatizan ventas.',
    monthlyPriceCop: 129900,
    recommended: true,
    ctaLabel: 'Elegir Pro',
    limits: {
      products: 'Hasta 1.000 productos',
      orders: '1.000 pedidos / mes',
      users: '5 usuarios',
      branches: '1 sucursal',
      posRegisters: '2 cajas POS',
      aiConversations: '500 conversaciones IA / mes',
    },
    included: [
      'Hasta 1.000 productos y 1.000 pedidos mensuales',
      '5 usuarios · 1 sucursal · 2 cajas POS',
      'Tienda virtual personalizada e inventario avanzado',
      'Gestión comercial completa y reportes comerciales',
      'Dashboard administrativo avanzado',
      'Dashboard personalizado por usuario',
      'Chat entre empresas (red B2B)',
      'Agente inteligente de ventas por WhatsApp (500 conv./mes)',
      'Integración con pasarelas de pago',
      'Soporte prioritario',
    ],
  },
  {
    id: 'business',
    name: 'Vitria Business',
    tagline: 'Ideal para empresas con múltiples usuarios, cajas y sucursales.',
    monthlyPriceCop: 299900,
    ctaLabel: 'Elegir Business',
    limits: {
      products: 'Hasta 5.000 productos',
      orders: '5.000 pedidos / mes',
      users: '15 usuarios',
      branches: 'Hasta 5 sucursales',
      posRegisters: '5 cajas POS',
      aiConversations: '2.000 conversaciones IA / mes',
    },
    included: [
      'Hasta 5.000 productos y 5.000 pedidos mensuales',
      '15 usuarios · hasta 5 sucursales · 5 cajas POS',
      'Inventario avanzado y gestión comercial empresarial',
      'Dashboard administrativo avanzado y por usuario',
      'Ecosistema de comunicación B2B',
      'Agente inteligente de WhatsApp personalizado (2.000 conv./mes)',
      'Integraciones mediante API',
      'Reportes avanzados y soporte preferencial',
    ],
  },
];

export const VITRIA_PLAN_COMPARISON: VitriaComparisonRow[] = [
  {
    feature: 'Catálogo de productos',
    category: 'Capacidad',
    availability: 'disponible',
    free: 'Hasta 20',
    starter: 'Hasta 100',
    pro: 'Hasta 1.000',
    business: 'Hasta 5.000',
  },
  {
    feature: 'Pedidos mensuales',
    category: 'Capacidad',
    availability: 'disponible',
    free: '20 en prueba',
    starter: '150 / mes',
    pro: '1.000 / mes',
    business: '5.000 / mes',
  },
  {
    feature: 'Usuarios y permisos',
    category: 'Equipo',
    availability: 'disponible',
    free: '1 usuario',
    starter: '2 usuarios',
    pro: '5 usuarios',
    business: '15 usuarios',
  },
  {
    feature: 'Sucursales y cajas POS',
    category: 'Operación física',
    availability: 'disponible',
    free: 'No incluido',
    starter: '1 sucursal · 1 caja',
    pro: '1 sucursal · 2 cajas',
    business: '5 sucursales · 5 cajas',
  },
  {
    feature: 'Tienda virtual personalizada',
    category: 'Canales digitales',
    availability: 'disponible',
    free: true,
    starter: true,
    pro: true,
    business: true,
  },
  {
    feature: 'Mercancía por recibir e inventario por sucursal',
    category: 'Inventario',
    availability: 'en_desarrollo',
    free: false,
    starter: 'Recepción básica',
    pro: 'Avanzado',
    business: 'Multisucursal avanzado',
  },
  {
    feature: 'Dashboard personalizado por usuario y comisiones',
    category: 'Equipo',
    availability: 'beta',
    free: false,
    starter: true,
    pro: true,
    business: true,
  },
  {
    feature: 'Comunicación comercial B2B entre empresas',
    category: 'Red empresarial',
    availability: 'beta',
    free: false,
    starter: 'Básico',
    pro: true,
    business: 'Ecosistema B2B completo',
  },
  {
    feature: 'Agente inteligente de ventas por WhatsApp',
    category: 'Inteligencia artificial',
    availability: 'beta',
    free: false,
    starter: false,
    pro: '500 conv. IA / mes',
    business: '2.000 conv. IA / mes',
  },
  {
    feature: 'Pagos digitales y pasarelas',
    category: 'Pagos',
    availability: 'disponible',
    free: false,
    starter: true,
    pro: true,
    business: true,
  },
  {
    feature: 'Integraciones mediante API',
    category: 'Conectividad',
    availability: 'en_desarrollo',
    free: false,
    starter: false,
    pro: 'Complemento',
    business: true,
  },
  {
    feature: 'Facturación electrónica DIAN y documento POS',
    category: 'Cumplimiento fiscal',
    availability: 'proximamente',
    free: 'Próximamente',
    starter: 'Próximamente',
    pro: 'Próximamente',
    business: 'Próximamente',
  },
];

export const VITRIA_ADDONS: VitriaAddon[] = [
  {
    id: 'addon-ai-packs',
    name: 'Paquetes adicionales de conversaciones IA',
    description:
      'Amplía la capacidad mensual del agente inteligente de WhatsApp para temporadas altas de demanda.',
    availability: 'beta',
    billingNote: 'Facturación adicional según consumo mensual de IA y tarifas oficiales de Meta WhatsApp.',
  },
  {
    id: 'addon-branches-pos',
    name: 'Sucursales y cajas POS adicionales',
    description:
      'Suma puntos de venta físicos y terminales de caja adicionales sin cambiar la estructura operativa de tu empresa.',
    availability: 'disponible',
    billingNote: 'Disponible como complemento para planes Starter, Pro y Business.',
  },
  {
    id: 'addon-api-sync',
    name: 'Conector API para sistemas externos',
    description:
      'Sincroniza catálogos, disponibilidad o pedidos con ERP, taquillas o bodegas externas vía API REST.',
    availability: 'en_desarrollo',
    billingNote: 'Incluido en Business; disponible bajo solicitud comercial para planes previos.',
  },
];

export const VITRIA_PRICING_DISCLOSURES = [
  'Precios expresados en pesos colombianos (COP).',
  'El descuento anual del 15 % aplica al seleccionar facturación anual anticipada.',
  'Los cargos de mensajería oficial de WhatsApp (Meta), consumos adicionales de inteligencia artificial fuera del cupo del plan y comisiones de las pasarelas de pago corren por cuenta de cada comercio según su volumen.',
  'Las funcionalidades etiquetadas como Beta, En desarrollo o Próximamente indican su estado real de evolución dentro de la plataforma y no se comercializan como entregables fiscales habilitados hasta su lanzamiento oficial.',
];

export const VITRIA_MODULES: VitriaModuleSpec[] = [
  {
    id: 'tienda-virtual',
    number: '01',
    title: 'Tienda virtual y catálogo digital',
    commercialHeadline: 'Cada empresa con su propio espacio comercial digital.',
    description:
      'Publica un catálogo propio conectado en vivo con tu inventario real, variantes de talla y color, enlace público para compartir y carrito con salida directa a pagos digitales o pedido por WhatsApp.',
    availability: 'disponible',
    highlights: [
      'Tienda virtual personalizada con identidad visual propia',
      'Catálogo público organizado por categorías y variantes',
      'Precios, promociones, carrito de compras y generación de pedidos',
      'Enlace público compartible y flujo directo hacia WhatsApp',
    ],
  },
  {
    id: 'punto-venta-pos',
    number: '02',
    title: 'Punto de venta POS',
    commercialHeadline: 'Transforma cualquier dispositivo en tu punto de venta.',
    description:
      'Opera ventas presenciales desde computadores de escritorio o tabletas con búsqueda instantánea, soporte para lector de códigos de barras, manejo de cajas, medios de pago y actualización inmediata de inventario.',
    availability: 'disponible',
    highlights: [
      'Registro ágil de ventas presenciales y búsqueda rápida',
      'Lectura de códigos de barras y adaptación a pantallas táctiles',
      'Apertura y cierre de caja, descuentos y comprobantes de venta',
      'Medios de pago múltiples, historial y administración de cajeros',
    ],
  },
  {
    id: 'productos-inventarios',
    number: '03',
    title: 'Productos e inventarios',
    commercialHeadline: 'Sincronización total entre tienda física y canales digitales.',
    description:
      'Administra existencias por variante, costos frente a precios de venta, entradas y salidas, alertas tempranas de stock bajo, mercancía por recibir y control de disponibilidad por sucursal según tu plan.',
    availability: 'disponible',
    highlights: [
      'Control de existencias y variantes por talla, color o referencia',
      'Registro de costos, precios de venta e historial de movimientos',
      'Mercancía por recibir y seguimiento de recepción en bodega',
      'Alertas de existencias y control de inventario por sucursal',
    ],
  },
  {
    id: 'gestion-pedidos',
    number: '04',
    title: 'Gestión de pedidos',
    commercialHeadline: 'Un flujo unificado para tienda virtual, WhatsApp y POS.',
    description:
      'Centraliza cada orden sin importar su origen, gestiona estados operativos, consulta el historial del cliente, controla pagos aprobados o pendientes y recibe notificaciones inmediatas.',
    availability: 'disponible',
    highlights: [
      'Consolidación de pedidos de tienda virtual, WhatsApp y POS',
      'Seguimiento claro por estados e historial comercial por cliente',
      'Control de pagos digitales, abonos y saldos pendientes',
      'Notificaciones en tiempo real para equipo de despacho y caja',
    ],
  },
  {
    id: 'dashboards',
    number: '05',
    title: 'Dashboard administrativo y por usuario',
    commercialHeadline: 'Cada integrante de tu equipo tiene su propio espacio de trabajo.',
    description:
      'Separa con claridad la visión estratégica del administrador —rentabilidad, canales y sucursales— del panel operativo individual de cada asesor o cajero según sus permisos.',
    availability: 'beta',
    highlights: [
      'Dashboard administrativo: ventas totales, más vendidos, canales y sucursales',
      'Rentabilidad comercial e indicadores consolidados de inventario',
      'Dashboard individual: ventas propias, pedidos asignados y metas',
      'Cumplimiento personal, tareas pendientes y comisiones habilitables',
    ],
  },
  {
    id: 'red-b2b',
    number: '06',
    title: 'Comunicación comercial entre empresas',
    commercialHeadline: 'Conecta tu negocio con nuevas oportunidades.',
    description:
      'Red de colaboración empresarial B2B entre comercios y proveedores dentro del ecosistema Vitria para consultar disponibilidad, intercambiar solicitudes comerciales y coordinar abastecimiento manteniendo tus datos privados aislados.',
    availability: 'beta',
    highlights: [
      'Chat directo entre empresas, proveedores y comercios aliados',
      'Consultas de productos, solicitudes comerciales e historial ordenado',
      'Separado del agente de WhatsApp y del soporte técnico',
      'Aislamiento estrito de información privada por empresa',
    ],
  },
];

export const VITRIA_DIAN_FEATURES = [
  'Facturación electrónica DIAN',
  'Documento equivalente electrónico POS',
  'Integración directa con ventas de tienda virtual',
  'Integración automática con punto de venta POS',
  'Administración de documentos electrónicos',
  'Notas crédito y notas débito',
  'Consulta y trazabilidad de documentos',
  'Configuración tributaria independiente por empresa',
];

export const VITRIA_SECTORS: VitriaSectorItem[] = [
  {
    id: 'ropa',
    name: 'Tiendas de ropa',
    group: 'Moda y retail',
    need: 'Colecciones con múltiples tallas, colores y alta rotación por temporada.',
    solution:
      'Control de inventario por variante, tienda virtual visual y cobro rápido en probador o caja POS.',
    imageUrl: '/src/assets/images/vitria_sector_ropa_1797196772769.jpg',
    imageAlt: 'Boutique moderna de ropa organizada con prendas por temporada',
  },
  {
    id: 'lenceria',
    name: 'Tiendas de lencería',
    group: 'Moda y retail',
    need: 'Asesoría discreta por WhatsApp, tallaje exacto y ventas por separado o catálogo.',
    solution:
      'Catálogo digital elegante, atención guiada con IA en WhatsApp y manejo de tallas y abonos.',
    imageUrl: '/src/assets/images/lingerie_conjunto_encaje_1795938168719.jpg',
    imageAlt: 'Exhibición comercial de lencería en tono esmeralda',
  },
  {
    id: 'calzado',
    name: 'Tiendas de calzado',
    group: 'Moda y retail',
    need: 'Verificar numeración disponible en bodega u otras sucursales al instante.',
    solution:
      'Consulta de tallas por punto de venta, comunicación entre sucursales y seguimiento de pedidos.',
    imageUrl: '/src/assets/images/vitria_sector_calzado_1797196773121.jpg',
    imageAlt: 'Tienda contemporánea de calzado sobre repisas de madera y piedra',
  },
  {
    id: 'minimercados',
    name: 'Minimercados',
    group: 'Alimentos y entretenimiento',
    need: 'Agilidad en caja con lectura de códigos de barras y control de mercancía por recibir.',
    solution:
      'POS veloz para mostrador, alertas de reposición y registro de recepción de proveedores.',
    imageUrl: '/src/assets/images/vitria_sector_minimercado_1797196775289.jpg',
    imageAlt: 'Minimercado moderno con estanterías organizadas y mostrador digital',
  },
  {
    id: 'tecnologia',
    name: 'Tiendas de tecnología',
    group: 'Moda y retail',
    need: 'Control estricto de referencias, costos, márgenes y asesoría técnica precompra.',
    solution:
      'Ficha comercial detallada, seguimiento de márgenes y derivación a asesor humano desde WhatsApp.',
    imageUrl: '/src/assets/images/vitria_sector_tecnologia_1797196774042.jpg',
    imageAlt: 'Tienda minimalista de tecnología y accesorios con mesas de exhibición',
  },
  {
    id: 'restaurantes',
    name: 'Restaurantes',
    group: 'Alimentos y entretenimiento',
    need: 'Toma ágil de pedidos presenciales y digitales con control claro de caja.',
    solution:
      'Punto de venta táctil, menú digital para pedidos y cierre diario organizado por medio de pago.',
    imageUrl: '/src/assets/images/vitria_sector_gastronomia_1797196773618.jpg',
    imageAlt: 'Mostrador gastronómico moderno con punto de venta en tableta',
  },
  {
    id: 'cafeterias',
    name: 'Cafeterías',
    group: 'Alimentos y entretenimiento',
    need: 'Atención continua en horas pico y control de insumos y combos diarios.',
    solution:
      'Caja POS rápida en mostrador, ventas por catálogo web y reportes de productos más pedidos.',
    imageUrl: '/src/assets/images/vitria_sector_gastronomia_1797196773618.jpg',
    imageAlt: 'Barra de cafetería artesanal con vitrina y equipo de caja',
  },
  {
    id: 'confiterias',
    name: 'Confiterías',
    group: 'Alimentos y entretenimiento',
    need: 'Armado de combos, pedidos anticipados y control de disponibilidad inmediata.',
    solution:
      'Gestión de combos y productos por unidad con salida ágil por POS, tienda web y WhatsApp.',
    imageUrl: '/src/assets/images/cinema_combo_crispetas_1795938167320.jpg',
    imageAlt: 'Combo de confitería con crispetas y bebidas preparado para entrega',
  },
  {
    id: 'cines',
    name: 'Cines y entretenimiento',
    group: 'Alimentos y entretenimiento',
    need: 'Sincronización con APIs externas de boletería y venta rápida en confitería.',
    solution:
      'Arquitectura preparada para conectores externos, pedidos en línea y operación en taquilla.',
    imageUrl: '/src/assets/images/cinema_sala_premier_1795938168004.jpg',
    imageAlt: 'Sala de cine contemporánea para operación de boletería y confitería',
  },
  {
    id: 'distribuidores',
    name: 'Distribuidores',
    group: 'Operación y escala',
    need: 'Atender pedidos de volumen, gestionar mercancía por recibir y conectar con comercios.',
    solution:
      'Red empresarial B2B para recibir consultas de stock, gestionar pedidos y asignar asesores comerciales.',
  },
  {
    id: 'emprendedores',
    name: 'Emprendedores',
    group: 'Operación y escala',
    need: 'Digitalizar ventas sin inversiones complejas y validar demanda desde el día uno.',
    solution:
      'Prueba gratuita de 15 días con tienda virtual, catálogo compartible y control ordenado de pedidos.',
  },
  {
    id: 'multisucursal',
    name: 'Comercios con múltiples sucursales',
    group: 'Operación y escala',
    need: 'Visibilidad centralizada de cajas, vendedores e inventarios entre varias sedes.',
    solution:
      'Indicadores por sucursal, permisos diferenciados por usuario y comunicación interna entre puntos.',
  },
];

export const VITRIA_ONBOARDING_STEPS: VitriaOnboardingStep[] = [
  {
    number: '01',
    title: 'Crea tu cuenta',
    description: 'Registra tu empresa en minutos y comienza con 15 días de prueba gratuita sin tarjeta.',
  },
  {
    number: '02',
    title: 'Personaliza tu negocio',
    description: 'Configura tu identidad comercial, sucursales, cajas POS y usuarios con sus permisos.',
  },
  {
    number: '03',
    title: 'Registra tus productos',
    description: 'Carga tu catálogo con imágenes, precios, costos, variantes y existencias iniciales.',
  },
  {
    number: '04',
    title: 'Activa tus canales de venta',
    description: 'Habilita tu tienda virtual, el punto de venta POS, pagos digitales y atención por WhatsApp.',
  },
  {
    number: '05',
    title: 'Comienza a vender y crecer con Vitria',
    description: 'Monitorea tus ventas, inventario y rendimiento comercial desde un solo ecosistema.',
  },
];

export const VITRIA_FAQS: VitriaFaqItem[] = [
  {
    id: 'faq-prueba',
    topic: 'Prueba gratuita',
    question: '¿Cómo funciona la prueba gratuita de 15 días en Vitria Free?',
    answer:
      'Te permite crear tu tienda virtual, cargar hasta 20 productos, gestionar hasta 20 pedidos y recibir pedidos manuales por WhatsApp durante 15 días sin registrar tarjeta de crédito ni asumir compromisos.',
  },
  {
    id: 'faq-suscripciones',
    topic: 'Suscripciones',
    question: '¿Cómo funcionan las suscripciones mensuales y anuales?',
    answer:
      'Puedes elegir facturación mensual en pesos colombianos o modalidad anual con un 15 % de descuento aplicado desde el inicio del período. Al crecer tu operación, puedes cambiar de plan sin perder tu catálogo ni historial.',
  },
  {
    id: 'faq-productos',
    topic: 'Límites de productos',
    question: '¿Qué ocurre si alcanzo el límite de productos de mi plan?',
    answer:
      'Vitria te mostrará tu consumo actual de catálogo (20 en Free, 100 en Starter, 1.000 en Pro o 5.000 en Business) y podrás actualizar de plan o depurar referencias inactivas en cualquier momento.',
  },
  {
    id: 'faq-pedidos',
    topic: 'Límites de pedidos',
    question: '¿Cómo se contabilizan los pedidos mensuales?',
    answer:
      'Se suman los pedidos registrados dentro del mes calendario desde tienda virtual, WhatsApp o punto de venta POS según el cupo incluido en tu suscripción.',
  },
  {
    id: 'faq-pos',
    topic: 'Punto de venta',
    question: '¿Necesito hardware especial para usar el punto de venta POS?',
    answer:
      'No. Puedes operar Vitria POS en computadores Windows, portátiles o tabletas mediante navegador web, con compatibilidad para lectores de códigos de barras USB o Bluetooth e impresoras de comprobantes.',
  },
  {
    id: 'faq-tienda',
    topic: 'Tienda virtual',
    question: '¿Cada empresa obtiene su propia tienda virtual y enlace público?',
    answer:
      'Sí. Vitria es una plataforma multitenant: cada empresa cuenta con su espacio comercial propio, catálogo público con variantes, carrito de compras y enlace directo para compartir con sus clientes.',
  },
  {
    id: 'faq-inventarios',
    topic: 'Inventarios',
    question: '¿El inventario de la tienda virtual y del POS se actualiza en conjunto?',
    answer:
      'Sí. Las ventas presenciales en POS y los pedidos aprobados desde tienda virtual descuentan del mismo inventario central, e incluyen control de mercancía por recibir y alertas de existencias.',
  },
  {
    id: 'faq-usuarios',
    topic: 'Usuarios y permisos',
    question: '¿Puedo crear usuarios para cajeros o vendedores con permisos limitados?',
    answer:
      'Sí. Desde Starter en adelante puedes asignar roles y permisos para que cada integrante acceda únicamente a las cajas, pedidos o módulos autorizados por el administrador.',
  },
  {
    id: 'faq-dashboard',
    topic: 'Dashboard personalizado',
    question: '¿Cuál es la diferencia entre el dashboard administrativo y el dashboard por usuario?',
    answer:
      'El dashboard administrativo muestra indicadores globales del negocio (rentabilidad, canales, sucursales y equipo), mientras que el dashboard personalizado por usuario presenta exclusivamente las ventas individuales, metas, pedidos asignados, pendientes y comisiones habilitadas para ese colaborador.',
  },
  {
    id: 'faq-b2b',
    topic: 'Chat entre empresas',
    question: '¿Para qué sirve el chat entre empresas y en qué se diferencia del chat de WhatsApp?',
    answer:
      'Es una red de colaboración B2B exclusiva para que comercios y proveedores dentro de Vitria consulten productos o coordinen solicitudes comerciales. Es independiente del agente de WhatsApp dirigido a clientes finales y mantiene aislados los datos privados de cada empresa.',
  },
  {
    id: 'faq-ia',
    topic: 'Inteligencia artificial',
    question: '¿Qué hace el agente inteligente de ventas por WhatsApp y qué planes lo incluyen?',
    answer:
      'Responde consultas automáticas sobre productos, precios, imágenes y disponibilidad, recomienda opciones, genera pedidos y enlaces de pago, y transfiere a un asesor humano cuando se requiere. Está incluido desde Vitria Pro (500 conversaciones/mes) y Business (2.000/mes).',
  },
  {
    id: 'faq-whatsapp',
    topic: 'Integración con WhatsApp',
    question: '¿Los costos de mensajería de WhatsApp vienen incluidos en la suscripción?',
    answer:
      'El software de Vitria gestiona los flujos y conversaciones según tu plan; sin embargo, los cargos directos de WhatsApp Business Platform cobrados por Meta y los paquetes extra de conversaciones IA se liquidan por separado según uso.',
  },
  {
    id: 'faq-pagos',
    topic: 'Pagos digitales',
    question: '¿Vitria procesa directamente el dinero de mis ventas?',
    answer:
      'Vitria se integra con pasarelas de pago digitales para generar enlaces y confirmar estados de cobro en tus pedidos. Las comisiones transaccionales dependen de la pasarela configurada por tu empresa.',
  },
  {
    id: 'faq-seguridad',
    topic: 'Seguridad de la información',
    question: '¿Cómo protege Vitria los datos entre distintas empresas?',
    answer:
      'La arquitectura multitenant aísla los catálogos, inventarios, costos, pedidos, clientes y conversaciones privadas de cada empresa, aplicando controles de acceso por usuario y rol.',
  },
  {
    id: 'faq-cancelacion',
    topic: 'Cancelación de suscripciones',
    question: '¿Puedo cancelar o cambiar mi plan cuando lo necesite?',
    answer:
      'Sí. Puedes solicitar cambio de plan o cancelación para el siguiente ciclo de facturación sin cláusulas ocultas de permanencia.',
  },
  {
    id: 'faq-dian',
    topic: 'Próxima facturación electrónica',
    question: '¿La facturación electrónica DIAN ya está habilitada en Vitria?',
    answer:
      'Aún se encuentra marcada como Próximamente. Estamos desarrollando el módulo de facturación electrónica DIAN y documento equivalente electrónico POS como la siguiente evolución de la plataforma; puedes registrarte en la lista de lanzamiento para recibir confirmación oficial cuando esté disponible.',
  },
];
