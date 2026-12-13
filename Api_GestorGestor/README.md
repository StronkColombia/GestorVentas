# Gestor de ventas

## Tienda pública del MVP

El panel y la tienda usan AdminGestor.Api. Frontend/local.ps1 arranca ese host en 5182. En producción, servir el frontend compilado con fallback a index.html para /shop y /tienda, y enrutar /api a AdminGestor.Api.

Para habilitar un comercio, configura la variable de entorno `PublicShops__<GUID de empresa>__WhatsApp` en AdminGestor.Api con su número comercial internacional y reinicia el host. También se acepta la configuración existente StoreSettings con CatalogoWebPublico activo y WhatsappPhone. La página /shop lista los comercios habilitados. El panel incluye el enlace /shop/<GUID de empresa>. Los visitantes pueden elegir productos publicados y variantes, registrar un pedido y abrir WhatsApp para enviarlo al comercio. El pedido queda pendiente y el flujo habitual de confirmación descuenta inventario al marcarlo pagado.

Ejecuta los comandos desde este directorio. La solución usa .NET 10 y MySQL.

## Docker Compose

Crea un archivo local `.env` con las variables siguientes. Genera valores independientes antes de iniciar el servicio.

| Variable | Uso |
| --- | --- |
| MYSQL_ROOT_PASSWORD | Contraseña del administrador de la instancia de MySQL |
| MYSQL_PASSWORD | Contraseña del usuario de la aplicación |
| JWT_KEY | Clave de firma aleatoria de al menos 32 bytes, codificada en Base64 |
| PROVISIONING_KEY | Secreto aleatorio para aprovisionar empresas y propietarios |

```sh
docker compose up --build -d
```

La API queda disponible en `http://localhost:8080`. Compose espera a MySQL, aplica las migraciones y conserva los datos en el volumen `ventas-data`. La interfaz de prueba está en `/scalar/v1`, el contrato en `/openapi/v1.json` y los indicadores de vida y conexión en `/health/live` y `/health/ready`.

## Ejecución local

Configura `ConnectionStrings__MySql` con la conexión a la base de la aplicación, `Jwt__Key` con la clave Base64 y `Provisioning__Key` con el secreto de aprovisionamiento. Para aplicar migraciones al arrancar, establece `Database__Migrate=true`.

```sh
dotnet restore
dotnet build
dotnet run --project GestorVentas.Api
```

## Primer acceso

1. Envía `POST /api/empresas/registro` con el encabezado `X-Provisioning-Key` y los campos JSON `empresa`, `nombre`, `email` y `password`. Guarda el `id` de la empresa. Puedes deshabilitar este endpoint retirando la clave de la configuración.
2. Envía `POST /api/auth/login` con `empresaId`, `email` y `password`. Usa `accessToken` como credencial Bearer. Cada inicio de sesión selecciona una empresa.
3. Envía `refreshToken` a `POST /api/auth/refresh` y reemplázalo por el devuelto. Reutilizar un token rotado revoca toda su familia. `POST /api/auth/logout` revoca la renovación de esa sesión. El token de acceso dura diez minutos.
4. El propietario administra usuarios, roles y permisos de su empresa. En `POST /api/usuarios`, indica una contraseña para crear una identidad nueva u omítela para asociar una identidad existente. El alta y la asignación del rol quedan limitadas a la empresa seleccionada. Consulta las capacidades asignables en `/api/permisos/capacidades`.
5. Las listas aceptan `pagina`, `tamano` (máximo 100) y `buscar`. Empresas y usuarios también admiten `activo`.

## Pruebas y migraciones

`dotnet test` ejecuta las pruebas unitarias. Para incluir las pruebas HTTP de integración, establece `GESTOR_TEST_MYSQL` con una conexión a una base MySQL exclusiva para pruebas. La suite aplica las migraciones y crea sus propias empresas y usuarios. Si falta esa variable, las pruebas de integración se marcan como omitidas.

Para aplicar la migración por separado, configura la conexión y la clave JWT, ejecuta `dotnet tool restore` y después `dotnet ef database update --project GestorVentas.Infrastructure --startup-project GestorVentas.Api`.

