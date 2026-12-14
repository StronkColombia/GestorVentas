# Vitria by Falcrosoft

Página comercial independiente basada en FalcrosoftGestorVentas, origin/main 88d4e37. Las imágenes originales se sirven desde public/src/assets/images. La vista interactiva utiliza datos ilustrativos.

## Registro y acceso

Comenzar gratis crea una empresa con un propietario, plan VITRIA_FREE_15 y tienda privada. El servicio usa el modelo y las validaciones del gestor, con una sola transacción en gestorventas. La contraseña se procesa con PasswordHasher. El correo normalizado es único. No se acepta un ID de tenant ni una fecha de vencimiento del cliente.

Guardar el ID que aparece al crear la empresa. Abrir el panel, reemplazar el ID prellenado por el de la nueva empresa e ingresar con el correo y contraseña del registro. Vitria no comparte credenciales con el panel por URL.

## Arranque local

1. Instalar Node compatible con Vite 8 y .NET 10. Desde esta carpeta ejecutar npm ci y dotnet build Registro. El proyecto referencia GestorVentas.Infrastructure del repositorio padre.
2. En MySQL ejecutar Registro/instalar.sql con permisos administrativos una sola vez. Verificar que @@event_scheduler sea ON y que vitria_expirar_pruebas esté ENABLED. No se modifican los planes anteriores.
3. Configurar ConnectionStrings__MySql del proceso de registro mediante un gestor de secretos. Usar Database=gestorventas y una cuenta con SELECT sobre ServicePlan e INSERT en Companies, Users, Members y StoreSettings. No colocar secretos en VITE_*, el repositorio ni el navegador.
4. Ejecutar dotnet run --project Registro --no-launch-profile --urls http://127.0.0.1:5204 y en otra consola npm run dev. Abrir http://127.0.0.1:5185/. Para iniciar sesión también deben estar activos el panel y su API de la misma base.
5. Para compilar ejecutar npm run build. En un despliegue servir dist por HTTPS y enrutar únicamente POST /registro/pruebas al servicio privado de registro. Mantener el límite de solicitudes en el proxy por cliente. El límite del servicio se aplica por dirección remota, compartida si hay un proxy.

## Configuración y vencimiento

VITE_PANEL_URL configura el destino del panel. VITE_VITRIA_API_URL es opcional para consultas de planes y solicitudes comerciales. Sin esta última las solicitudes de demostración son vistas previas. El registro de prueba siempre usa /registro/pruebas. No activa planes pagos ni cobra.

El periodo dura 360 horas desde el alta, en UTC. El evento de MySQL revisa cada segundo únicamente empresas activas con ese plan y fecha vencida. Las desactiva conservando sus datos. El panel y la API validan Companies.Active. El programador de MySQL debe permanecer encendido. Para una conversión de pago se debe cambiar el plan y, si ya venció, reactivar la empresa. No hay facturación automática ni comprobación de correo en esta versión.

## Prueba de integración

Crear dos empresas con correos de prueba únicos y verificar que tengan IDs diferentes. Repetir un correo debe devolver 409 sin crear otra empresa. Iniciar sesión en ambas, crear un producto en la segunda y confirmar que la primera no lo ve. El acceso con un ID ajeno debe devolver 401. En una empresa desechable de prueba adelantar solo su PlanExpiresAt al instante actual y esperar al evento. Verificar 403 para el token existente, 401 al intentar entrar otra vez y 200 en la empresa vigente.
