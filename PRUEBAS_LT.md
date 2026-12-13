# LT Tienda Virtual · Pruebas con inventario

Trabaja en G:\Falcrosoft\Gestor de ventas. Antes de editar revisa git status -sb en la raíz y en Frontend (submódulo). Comprueba permisos y revisa los cambios locales. La referencia visual es Frontend/src/components/PublicStorefront.tsx de Git. Conserva portada, bolsa, buscador, filtros, variantes y PDF. La ruta /tienda/lt debe entrar por main.tsx y Shop.tsx. Evita sustituir el diseño por páginas de demostración.

## Entorno

- Panel React en http://127.0.0.1:5184/ y tienda en http://127.0.0.1:5184/tienda/lt. El acceso a la tienda es anónimo. Para el panel usa pruebas@lt.example con el ID b16bb5ec-14b3-41ec-a287-dd8e5ade861e.
- API AdminGestor.Api en 5202. MySQL compartido en 127.0.0.1:3306, base gestorventas. Verificar antes de cada escritura que el tenant sea LT Tienda Virtual - PRUEBAS y que el usuario pertenezca únicamente a ese comercio. Usar Iniciar-LT.ps1.
- La copia inicial tiene 41 productos, 69 variantes y 128 unidades. Todos los productos se habilitaron solo en el ensayo. Hay 12 con imagen asociada. La portada usa la imagen editorial del repositorio. El inventario puede variar con los pagos.
- Migración EF ProductPricing aplicada en gestorventas. Agrega product.PricingJson opcional. El tenant de prueba conserva el pedido pagado y 126 unidades, con identificadores propios de productos, variantes y fotos.
- Con la instancia compartida encendida y dependencias instaladas, ejecutar Iniciar-LT.ps1 en PowerShell desde la raíz. La clave solicitada corresponde a la instancia compartida. Mantener abierta la consola. Si los puertos ya responden, verificar primero el comercio servido. Evitar servidores duplicados. GESTOR_DEBUG=1 evita escrituras PWA dev-dist que pueden cerrar Vite. El enlace local depende del equipo.
- Las claves, fotos, copias SQL, tokens y datos de clientes deben permanecer fuera de Git. Para publicar, limitar la exposición a la tienda, fotos publicadas y creación de pedidos. Confirmar desde otra red. La página anterior de Sites y los túneles de otras sesiones no acreditan esta versión.

## Validación de aceptación

1. Abrir /tienda/lt sin sesión, comprobar la portada de Git, las fotos, el buscador por SKU, filtros y selección de talla y color. Revisar /api/shop y /api/shop/{id} para confirmar el comercio. Una respuesta HTML 200 por sí sola no verifica el renderizado.
2. En Productos editar LT-041. Costo 500, tarjeta 50 y etiqueta 50 incluidas, margen 25 %. Recomendado = redondear hacia arriba (600 / 0,75) = 800. El precio final se edita aparte. Guardar 1.000 y verificar al reabrir. Bolsa 100 por unidad y domicilio 3.000 por pedido como externos. Si hay varios domicilios externos se aplica el mayor una vez. Los incluidos se calculan por unidad.
3. En la bolsa elegir 2 unidades. Esperar 5.200 COP. Registrar con datos ficticios. El pedido debe aparecer pendiente en Pedidos antes de abrir WhatsApp. La tienda prepara el mensaje a 573176110034. Confirmar por separado su envío con la marca de WhatsApp. Los mensajes espontáneos del chat no crean pedidos.
4. Anotar pedido, stock y movimientos. Marcar pagado. Repetir PATCH /api/tenant/orders/{id}/status con el mismo estado pagado en sesión autorizada. Debe quedar una salida por línea, con motivo Pedido seguido del número. Revisar catálogo, panel y MySQL. Probar también última unidad en simultáneo antes de lanzar.
5. Evidencia del ensayo anterior con la API de pruebas: e8a2c0c487df4682b9409c7fedae314c, saldo 29 → 27 → 27, un movimiento de −2. No recrearlo al consultar el historial. Documentar cada nueva prueba y distinguir las comprobaciones de API de las visuales.

6. En gestorventas se repitió el pago del pedido migrado desde la API. El tenant de pruebas conservó 126 unidades y un solo movimiento. La tienda devolvió 41 productos. El tenant original conservó 128 unidades y 85 movimientos.

## Insumos por paquete y productos compuestos

Aplicar la migración EF OrderSupplies antes de iniciar la nueva API. SalesOrder.SuppliesJson guarda las cantidades comprometidas cuando se crea el pedido. Los pedidos anteriores sin composición no consumen insumos retroactivamente.

1. En Productos crear Bolsa, desmarcar Venta y marcar Empaque. Elegir Comprar por paquete, costo 800, unidades 1000, paquetes a ingresar 1 y stock previo 0. Guardar. El costo unitario es 0,80 COP. Al volver a editar, paquetes a ingresar empieza en 0. Para reponer, ingresar solo los paquetes nuevos.
2. En otro producto de venta marcar Producto compuesto. Vincular la bolsa con cantidad 1, Por pedido e Incluido. No duplicarla en los costos fijos. Con costo base 10.000 y margen del 30 %, el recomendado es 14.287 COP. El precio final se edita por separado.
3. Abrir /tienda/lt, pedir dos unidades y comprobar el estado pendiente en Pedidos. Verificar el tenant antes de pagar. Repetir el mismo PATCH de pago. La salida debe ser de dos productos y una bolsa, sin duplicados. El cobro separado usa el costo unitario y se suma al total. Un servicio vinculado no consume inventario.
4. Los insumos vinculados son referencias simples sin variantes ni composiciones anidadas. Para un insumo por pedido usado por varias líneas se aplica la mayor cantidad solicitada. El costo unitario se redondea a centavos. El sistema registra el costo de la presentación configurada, sin promedio ponderado de lotes.

### Evidencia en gestorventas, tenant LT Tienda Virtual - PRUEBAS

- Pedido web 5f79963a900941e1a65644b423f23ac1 de dos kits. Bolsas 1000 → 999 → 999, kits 10 → 8 → 8. El pedido fue creado por API pública, sin envío de mensajes.
- Pedido manual 9bddf757e639402187630e41df5efec0 de dos bananas compradas a 40000 por 25. Stock 25 → 23 → 23. Etiquetas por unidad 100 → 98 → 98. Cobro adicional 1,60 COP, total 5001,60 COP.
- Para verificar el historial de estos pedidos en MySQL sin repetir compras, ejecutar la consulta de lectura de VerificarInsumosLT.sql. Cada referencia debe tener un movimiento y coincidir con la cantidad esperada.
