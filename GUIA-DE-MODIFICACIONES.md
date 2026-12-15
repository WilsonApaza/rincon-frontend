# Guía para modificar y defender el frontend

Abre el proyecto en VS Code. Ctrl+P busca archivos; Ctrl+F busca dentro de un archivo; Ctrl+Shift+F busca en todo el proyecto. Ctrl+S guarda y Vite actualiza la vista. No es necesario reiniciar el servidor para la mayoría de los cambios.

## Cambios habituales

| Petición | Archivo bajo `src/` | Qué buscar/cambiar |
|---|---|---|
| Cambiar toda la paleta | config/Colores.config.js | `primary`, `secondary`, `accent`, `background`, `text` |
| Cambiar eslogan y nombre de sistema | config/Sistema.config.js | `name`, `slogan` (las marcas del navbar/panel son texto de sus layouts) |
| Cambiar imagen QR | config/Pago.config.js | `image`, `enabled`, `owner`, `bank` |
| Cambiar menú de tienda | layouts/Tienda.layout.jsx | `Navbar`, `Nav.Link` |
| Cambiar menú del personal | layouts/Panel.layout.jsx | `groups` |
| Cambiar rutas | routes/App.routes.jsx | `<Route>` |
| Cambiar restricciones visuales | routes/RutaProtegida.jsx | `personal`, `permission` |
| Cambiar portada | modules/tienda/Inicio.page.jsx | `hero`, `system.slogan` |
| Cambiar tarjeta de prenda | modules/tienda/ProductoCard.component.jsx | `Card` |
| Cambiar catálogo y filtros | modules/tienda/Catalogo.page.jsx | `filters`, `products` |
| Cambiar selección de talla/color | modules/tienda/DetalleProducto.page.jsx | `variant`, `quantity` |
| Cambiar el carrito | modules/carrito/Carrito.page.jsx | `lines`, `Subtotal` |
| Cambiar cómo se guarda el carrito | modules/carrito/Carrito.context.jsx | `add`, `change`, `clear` |
| Cambiar login y CAPTCHA | modules/auth/Login.page.jsx | `challenge`, `submit` |
| Cambiar límite de intentos y minutos | config/Sistema.config.js | `maxAttempts`, `lockMinutes` |
| Cambiar reglas de contraseña | shared/utils/Formato.js | `strength` |
| Cambiar registro de clientes | modules/auth/Registro.page.jsx | `form`, `submit` |
| Cambiar recuperación | modules/auth/Recuperacion.page.jsx | formulario de correo y código |
| Cambiar autenticación demo | modules/auth/Auth.service.js | `login`, `register`, `resetPassword` |
| Cambiar checkout | modules/compras/FinalizarCompra.page.jsx | `delivery`, `receipt`, `reference` |
| Cambiar QR mostrado | modules/pagos/PagoQR.component.jsx | `paymentConfig` |
| Cambiar confirmación/rechazo | modules/pagos/Pagos.page.jsx | `decide` |
| Cambiar lógica de pedidos y ventas | modules/pedidos/Pedidos.service.js | `createOrder`, `decideOrder`, `advanceOrder`, `sale` |
| Cambiar envío | modules/envios/Envios.page.jsx | reutiliza `Pedidos.page.jsx` |
| Cambiar estado y guía de pedidos | modules/pedidos/Pedidos.page.jsx | `next`, `tracking` |
| Cambiar notificaciones | modules/notificaciones/Notificaciones.page.jsx | `visibleNotifications` |
| Cambiar estadísticas | modules/dashboard/Dashboard.page.jsx | `stats`, `chart`, `sales` |
| Cambiar productos y variantes | modules/productos/Productos.page.jsx | `blank`, `variant`, `save` |
| Cambiar categorías | modules/categorias/Categorias.page.jsx | `fields` |
| Cambiar marcas | modules/marcas/Marcas.page.jsx | `fields` |
| Cambiar clientes | modules/clientes/Clientes.page.jsx | `fields`, `historial` |
| Cambiar proveedores | modules/proveedores/Proveedores.page.jsx | `fields` |
| Cambiar formularios comunes | shared/components/Crud.component.jsx | `fields`, `save` |
| Cambiar tabla reutilizable | shared/components/Tabla.component.jsx | `columns`, `rows` |
| Cambiar stock bajo | config/Sistema.config.js | `lowStock` |
| Cambiar ajustes de stock | modules/inventario/Inventario.page.jsx | `adjust` |
| Cambiar historial de movimientos | modules/inventario/Movimientos.page.jsx | columnas de tabla |
| Cambiar venta presencial | modules/ventas/Ventas.page.jsx | `cart`, `sale` |
| Cambiar cuentas del personal | modules/usuarios/Usuarios.page.jsx | `save` |
| Cambiar roles | modules/roles/Roles.page.jsx | permisos configurables |
| Cambiar reportes PDF | modules/reportes/Reportes.page.jsx | `generate` |
| Cambiar logs | modules/logs/Logs.page.jsx | columnas; en Auth.service.js se genera el evento |
| Cambiar datos iniciales | mocks/Datos.mock.js | `items`, `clientes`, `roles` |
| Cambiar tarifas iniciales | config/Sistema.config.js | `shippingRates` (datos guardados se editan en Configuración) |
| Cambiar dirección/tarifas | modules/configuracion/Configuracion.page.jsx | formulario de configuración |
| Cambiar CSS tienda | styles/Tienda.css | clases de la tienda |
| Cambiar CSS panel | styles/Panel.css | clases del panel |
| Cambiar botones y formularios | styles/Global.css | `.btn-primary`, `.form-control` |
| Conectar Axios | config/Api.config.js | `baseURL` (usar `.env` con `VITE_API_URL`) |
| Cambiar almacenamiento demo | services/Repositorio.service.js | `initialize`, `transaction` |

## Ejemplos rápidos

**Color:** abre `Colores.config.js` y cambia `primary` por otro hexadecimal. Las variables globales se aplican desde `Tema.config.js`, y los gráficos leen `colors` directamente. No necesitas editar cada pantalla. Las imágenes no se recolorean automáticamente.

**Bloqueo:** abre `Sistema.config.js`, cambia `lockMinutes:5` a `lockMinutes:1`. El servicio de login utiliza ese parámetro.

**Stock bajo:** en el mismo archivo cambia `lowStock:5` a `lowStock:10`. Dashboard, inventario y reporte utilizarán el nuevo límite.

**Agregar cliente:** desde el panel usa Clientes > Nuevo registro. Para editar los iniciales cambia `mocks/Datos.mock.js`, pero los datos guardados prevalecen. Usa una ventana privada o reinicia los datos demo.

**Explicar el flujo:** `main.jsx` monta React y aplica el tema; `App.jsx` crea proveedores de datos, autenticación y carrito; `App.routes.jsx` selecciona pantallas; los layouts contienen la navegación; las páginas llaman servicios; el repositorio local persiste las operaciones. NestJS reemplazará el repositorio y validará las operaciones de forma segura.

## V2: diseño dinámico
- `src/styles/Experiencia.css`: animaciones, sombras, efectos hover, portada, tarjetas y navegación móvil. Los colores se toman de `src/config/Colores.config.js`.
- `src/modules/tienda/Inicio.page.jsx`: arreglo `collections` para cambiar los banners del carrusel; `categories` para cambiar accesos visuales. El carrusel avanza mediante sus controles, sin reproducción automática.
- `src/modules/tienda/ProductoCard.component.jsx`: marca, tallas disponibles, imagen y botón de cada prenda.
- `src/layouts/Tienda.layout.jsx`: menú responsive y barra inferior móvil.
- `src/modules/dashboard/Dashboard.page.jsx`: iconos, estadísticas y gráficos.
- Para reducir el movimiento cambia las duraciones en `Experiencia.css`. La preferencia de movimiento reducido del sistema se respeta automáticamente.
