# LT Tienda Virtual · Del pedido web a la venta asistida por WhatsApp

## Punto de partida y alcance

La tienda React muestra la oferta de AdminGestor.Api. El checkout registra un pedido pendiente antes de abrir WhatsApp. El cliente puede cerrar la ventana sin enviar el mensaje. Un texto escrito directamente al número del comercio todavía requiere atención manual. Deben distinguirse pedido registrado, mensaje recibido, pago verificado y entrega.

La prueba usa el tenant LT Tienda Virtual - PRUEBAS en gestorventas (3306), con usuario de prueba, copia de productos y variantes y fotos vinculadas. El plan de salida requiere publicar el frontend y la API en HTTPS estable, con el panel protegido y aislamiento por tenant en la base compartida. La ruta local /tienda/lt solo sirve en el equipo de pruebas. Revisar PRUEBAS_LT.md antes de arrancar.

## P0 · Integridad comercial

1. Integrar en el frontend de Git la portada de PublicStorefront, las rutas de tienda por comercio y la operación de pedidos. Conservar las funciones de demo en su modo correspondiente. Probar móvil, escritorio, búsqueda, bolsa, exportación PDF y variantes sin imagen. Revisar las fotos pendientes de asociación.
2. Validar respaldo y restauración de la migración EF ProductPricing. Mantener precios anteriores. El costo incluido por unidad suma costo base y extras incluidos. Precio recomendado = redondeo superior de costo incluido / (1 − margen / 100). Aceptar márgenes desde 0 hasta menos de 100. Guardar precio final explícito y calcular margen efectivo. Definir el costo de referencia cuando cada variante tenga un costo distinto.
3. Centralizar cotización en servidor para tienda, pedidos manuales y POS. Conservar por pedido el desglose histórico de extras, cantidades, precio y margen. Separar domicilio de empaque en los reportes. Permitir ajustar la entrega y confirmar el nuevo total con el cliente antes del pago. La prueba agrupa cargos externos en el campo de envío. La tarifa de domicilio externa más alta se aplica una sola vez. Validar esta regla comercial antes del lanzamiento.
4. Identificar cada checkout con una clave persistente y única por comercio. Repetir con la misma carga devuelve el pedido existente. Una carga distinta requiere nueva confirmación. Verificar autorización, versiones de stock, pago y movimientos en una transacción. Registrar devoluciones como movimientos compensatorios.
5. Aceptación: dos compradores compiten por la última unidad, solo uno puede pagar. Dos confirmaciones del mismo pedido generan una salida por línea. Un cambio de precio durante la compra exige reconfirmación. Probar fallos de red antes y después del guardado y consultas cruzadas entre comercios.

## P1 · WhatsApp bidireccional y panel

1. Preparar un número de prueba de WhatsApp Business Platform, acceso de administración de Meta y secretos separados por entorno. Validar las condiciones del número actual antes de modificar la cuenta vinculada al comercio.
2. Implementar en la API recepción de eventos con verificación de origen, deduplicación por identificador del proveedor y asignación de comercio por número receptor. Guardar evento y trabajo pendiente antes de confirmar recepción. Registrar reintentos y fallos recuperables.
3. Incluir referencia de pedido en el mensaje. Vincular la conversación a un pedido válido del comercio y comprobar identidad antes de mostrar datos privados. Si llega un mensaje sin referencia, abrir conversación y ofrecer búsqueda o creación de borrador. Evitar crear un segundo pedido al recibir el texto de la tienda.
4. Añadir bandeja con agente asignado, historial, estados de envío, notas internas, búsqueda y entrega. Definir permisos, consentimiento, plantillas, retención y atención humana. Incorporar comprobación de pagos por proveedor o usuario autorizado.
5. Aceptación: pedido web, mensaje directo, reenvío duplicado, evento fuera de orden y fallo temporal. Cada referencia aparece una sola vez. El agente puede continuar una conversación sin perder contexto.

## P2 · IA supervisada

1. Comenzar con respuestas sugeridas para el vendedor. Usar funciones limitadas de consulta de catálogo, existencias, variantes, políticas de entrega y cotización. Resolver comercio y permisos desde la sesión. Excluir costos, claves y datos de otros clientes.
2. Dar a la IA permiso para preparar borradores. Exigir confirmación para registrar el pedido. La API vuelve a validar precio y disponibilidad. Solo un operador autorizado o un evento de pago verificado puede aprobar el pago.
3. Transferir al vendedor ante ambigüedad, solicitud de descuento, disputa de pago, devolución o datos incompletos. Mostrar los productos consultados y el motivo del traspaso. Permitir desactivar IA por comercio.
4. Evaluar con conversaciones anonimizadas en español colombiano, errores de escritura, referencias inexistentes, productos agotados y solicitudes de información privada. Exigir cero pagos automáticos por texto, cero duplicados y cero cruces de datos. Medir exactitud de precios y stock, correcciones del agente, conversión y costo por pedido.

## P3 · Automatizaciones opcionales

Usar primero la API y trabajos persistentes para stock, cobros y pedidos. Evaluar n8n en D:\Falcrosoft\n8n cuando se aprueben flujos de recordatorios, informes o conexión a un CRM. Reservar allí también datos, registros y respaldos. Limitar permisos a endpoints autorizados y evitar escritura directa en MySQL. Antes de operar, verificar duplicados, interrupción del automatizador y recuperación sin repetir mensajes.

## Criterio de lanzamiento

Un cliente externo puede abrir una URL estable, comprar una variante y enviar WhatsApp. El vendedor ve una sola conversación y un solo pedido con el desglose acordado. Confirmar dos veces el pago conserva el mismo movimiento. Existe trazabilidad desde el evento entrante hasta la entrega, recuperación probada y posibilidad de desactivar la automatización manteniendo la atención manual.
