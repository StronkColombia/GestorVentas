Actúa como desarrollador Full Stack senior y arquitecto de software responsable del proyecto Falcrosoft Venta.

Trabaja directamente sobre el repositorio local existente. Debes ejecutar las siguientes dos tareas en el orden indicado.

# TAREA 1 — ACTUALIZAR LA INTERFAZ DESDE GIT SIN PERDER LOS CAMBIOS LOCALES

Existe una versión más reciente de la interfaz gráfica en el repositorio remoto de Git. Necesito incorporar estos cambios visuales a mi proyecto local, conservando todas las implementaciones, integraciones y lógica de negocio que he desarrollado localmente.

## 1.1. Analizar el estado actual

Antes de realizar cualquier modificación:

- Revisa el estado actual de Git.
- Identifica la rama local y su correspondiente rama remota.
- Identifica los archivos modificados, nuevos, eliminados y pendientes de commit.
- Identifica los commits locales que todavía no están publicados.
- Analiza las diferencias entre la versión local y la versión remota.
- Identifica los cambios visuales y funcionales existentes en ambas versiones.
- Revisa las dependencias y configuraciones actuales.

Utiliza inicialmente comandos de inspección como `git status`, `git diff`, `git log`, `git branch` y `git fetch`.

## 1.2. Proteger las implementaciones locales

Antes de integrar los cambios remotos:

- Crea un respaldo verificable del estado actual del proyecto.
- Crea una rama de respaldo con una identificación clara.
- Protege tanto los commits locales como los cambios pendientes y archivos nuevos.
- Conserva los archivos de configuración local y variables de entorno.
- No incluyas credenciales, secretos ni archivos sensibles en commits.
- Verifica que el respaldo permita recuperar el estado anterior del proyecto.

Queda estrictamente prohibido ejecutar operaciones destructivas como:

- `git reset --hard`.
- `git clean -fd`.
- `git push --force`.
- Restauraciones masivas que eliminen cambios locales.
- Sobrescritura completa del proyecto con la versión remota.
- Resolución automática de todos los conflictos favoreciendo una sola versión.

No ejecutes un `git pull` directamente sin analizar previamente las diferencias y proteger el trabajo local.

## 1.3. Integrar la nueva interfaz

Descarga los cambios del repositorio remoto mediante `git fetch`.

Identifica la estrategia de integración más segura según el estado real del repositorio.

El objetivo es incorporar:

- Nuevos diseños.
- Componentes visuales.
- Estilos.
- Layouts.
- Menús.
- Navegación.
- Mejoras responsive.
- Iconografía.
- Tipografías.
- Mejoras de experiencia de usuario.

Conservando las implementaciones locales relacionadas con:

- Autenticación.
- Autorización.
- Usuarios.
- Roles y permisos.
- Inventarios.
- Productos.
- Categorías.
- Reservas.
- Tienda virtual.
- Catálogos PDF.
- Pagos Wompi.
- WhatsApp.
- Membresías.
- Servicios.
- APIs.
- Base de datos.
- Validaciones.
- Reglas de negocio.
- Configuraciones locales.
- Integraciones externas.

Si un componente remoto utiliza información simulada y el componente local ya está conectado a servicios reales, conserva la integración local y adapta únicamente la nueva interfaz.

No reemplaces servicios funcionales por mocks, datos estáticos o implementaciones incompletas.

Si existen conflictos, analiza cada archivo individualmente e integra ambas versiones cuando corresponda.

La interfaz remota debe servir como referencia visual, mientras que la implementación local debe conservarse como referencia funcional.

Si encuentras cambios incompatibles cuya resolución pueda provocar pérdida de información o alterar reglas de negocio, detente en ese punto, documenta el conflicto y solicita autorización antes de continuar con esa modificación.

## 1.4. Validar la integración

Una vez incorporada la interfaz:

- Verifica que la aplicación compile correctamente.
- Ejecuta las pruebas existentes.
- Ejecuta las verificaciones de TypeScript y lint disponibles.
- Comprueba que las rutas continúen funcionando.
- Verifica que los servicios existentes mantengan sus integraciones.
- Revisa que no se hayan perdido funcionalidades locales.
- Verifica que la autenticación y los permisos continúen funcionando.
- Comprueba que no se hayan reemplazado configuraciones locales.

Compara el resultado con el respaldo inicial.

Documenta los cambios incorporados, los conflictos resueltos y las funcionalidades locales conservadas.

No comiences la implementación del POS hasta completar y validar esta tarea.

Crea un punto de restauración independiente para la integración de la nueva interfaz.

# TAREA 2 — IMPLEMENTAR FALCROSOFT POS

Una vez actualizada y validada la interfaz, analiza completamente el documento:

`FALCROSOFT_POS_SPEC.md`

Este documento contiene las especificaciones funcionales, técnicas y comerciales del nuevo módulo POS.

Debes utilizarlo como referencia principal para el desarrollo.

## 2.1. Analizar las funcionalidades existentes

Antes de crear componentes, servicios, modelos o tablas nuevas, revisa qué funcionalidades ya están implementadas dentro de Falcrosoft Venta.

Identifica especialmente:

- Productos.
- Inventarios.
- Variantes.
- Categorías.
- Clientes.
- Ventas.
- Reservas.
- Pagos.
- Wompi.
- Usuarios.
- Roles.
- Permisos.
- Comercios.
- Sucursales.
- Membresías.
- Notificaciones.
- Reportes.
- Servicios compartidos.
- Componentes reutilizables.

Clasifica cada requisito del documento en:

- Ya implementado.
- Implementado parcialmente.
- Requiere ampliación.
- Requiere desarrollo nuevo.
- Bloqueado por una dependencia.

No desarrolles nuevamente funcionalidades que ya existen.

## 2.2. Principio fundamental de desarrollo

REUTILIZAR, COMPLEMENTAR E INTEGRAR.

No reconstruir, duplicar ni reemplazar innecesariamente.

Si una funcionalidad existente satisface los requisitos del POS, reutilízala.

Si una funcionalidad existente necesita ampliaciones, complétala manteniendo la compatibilidad con los módulos actuales.

Si una funcionalidad no existe, impleméntala siguiendo la arquitectura, convenciones y tecnologías actuales del proyecto.

No cambies la arquitectura general de Falcrosoft sin una justificación técnica y autorización previa.

## 2.3. Implementación del POS

Desarrolla el módulo POS conforme a las especificaciones del archivo Markdown.

Incluye progresivamente:

- Interfaz profesional de punto de venta.
- Búsqueda de productos.
- Lectura de códigos de barras.
- Selección de variantes.
- Carrito de venta.
- Métodos de pago.
- Integración Wompi.
- Pagos mixtos.
- Apertura y cierre de caja.
- Movimientos de caja.
- Comprobantes de venta.
- Historial de ventas.
- Integración con reservas.
- Inventario centralizado.
- Gestión de sucursales.
- Consulta de disponibilidad en otras sedes.
- Solicitudes de traslado.
- Chat comercial Falcrosoft Connect.
- Comunicación entre establecimientos.
- Comunicación con negocios aliados.
- Tarjetas de productos dentro del chat.
- Solicitudes comerciales.
- Control de acceso mediante membresías.
- Promociones para actualización de planes.
- Reportes.
- Diseño responsive.
- Preparación para PWA.

Respeta las fases, prioridades y criterios de aceptación definidos en el documento.

## 2.4. Protección de la lógica actual

Es obligatorio garantizar que el nuevo módulo POS no afecte negativamente las funcionalidades existentes.

Especialmente:

- No modificar el comportamiento actual de la tienda virtual.
- No alterar incorrectamente el flujo de reservas.
- No duplicar movimientos de inventario.
- No modificar innecesariamente la integración Wompi.
- No generar cobros duplicados.
- No alterar las reglas de membresías existentes.
- No afectar los permisos actuales.
- No romper contratos de APIs utilizados por otros módulos.
- No eliminar rutas existentes.
- No modificar configuraciones de producción sin autorización.
- No introducir cambios incompatibles en la base de datos.

Cuando sea necesario modificar un servicio compartido, analiza previamente todos los módulos que lo consumen.

Mantén la compatibilidad con las implementaciones actuales.

## 2.5. Inventario compartido

El POS debe utilizar el mismo inventario que utiliza Falcrosoft Venta.

No crear un inventario independiente.

Las ventas físicas, ventas online, reservas y traslados deben utilizar las mismas reglas de negocio.

Garantiza que:

- Una venta física actualice el inventario correctamente.
- Una venta online actualice la disponibilidad del POS.
- Una reserva no descuente dos veces el inventario.
- Dos vendedores no puedan vender simultáneamente la última unidad disponible.
- Los pagos pendientes no se consideren automáticamente aprobados.
- Las operaciones repetidas no generen movimientos duplicados.

Las validaciones críticas deben realizarse desde el backend.

## 2.6. Diseño e identidad visual

El POS debe utilizar la nueva interfaz gráfica incorporada en la Tarea 1.

Reutiliza:

- Paleta de colores.
- Tipografías.
- Componentes.
- Iconografía.
- Botones.
- Modales.
- Formularios.
- Notificaciones.
- Tablas.
- Tarjetas.
- Sistema de diseño.

El POS debe tener una experiencia especializada para ventas rápidas, pero mantener la identidad visual de Falcrosoft.

Debe funcionar correctamente en computadores, tabletas y celulares.

No generar un proyecto React