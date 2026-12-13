# GestorVentas
## Depurar el POS en VS Code

Abre la carpeta raíz **Gestor de ventas**, selecciona **POS completo** en **Ejecutar y depurar** y pulsa **F5**. Introduce el usuario y la contraseña del MySQL local que contiene la base `gestorventas`. Chrome abrirá el panel en `http://127.0.0.1:5174`. Inicia sesión y entra en **Punto de venta**.

Puedes poner un punto de interrupción en `handleCheckout` de `Frontend/src/components/PosPage.tsx` y otro en `CashCheckout` de `Api_GestorGestor/AdminGestor.Api/Orders.cs`. La API de depuración escucha en el puerto 5183. Usa una empresa de pruebas para registrar cobros durante la depuración.

El perfil requiere Chrome, la extensión C# de VS Code, las dependencias instaladas en `Frontend` y las migraciones aplicadas a MySQL. AdminGestor carga `Jwt:Key` y `Provisioning:Key` desde los secretos de usuario de .NET en Development. En este equipo ya están configurados.
