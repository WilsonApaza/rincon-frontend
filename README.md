# El Rincón de la Ropa — Frontend React

Proyecto académico de tienda de ropa multimarca con catálogo público y panel administrativo y vendedor. Ubicación: La Paz, Bolivia; envíos nacionales. React + Vite, CoreUI React para personal, React-Bootstrap para tienda, React Router, Axios preparado, Recharts y jsPDF. Nombres de archivos principalmente en español; identificadores técnicos en inglés cuando corresponde.

## Instalación en Windows

1. Instala Node.js 22 LTS (22.12 o posterior) y Visual Studio Code.
2. Descomprime el ZIP. Abre la carpeta `rincon-frontend` (la que contiene `package.json`).
3. En la terminal de VS Code ejecuta `node -v` y `npm -v`.
4. Ejecuta `npm install` (requiere internet). No uses `--force` ni `--legacy-peer-deps` por defecto.
5. Ejecuta `npm run dev`. Abre http://localhost:5173 (o el puerto indicado por Vite).
6. Para detener el servidor: Ctrl+C. Para comprobar compilación: `npm run build`. Para revisar compilación: `npm run preview`.
7. Pruebas de lógica sin dependencias externas: `npm test`.

## Cuentas ficticias

| Rol | Correo | Contraseña | Ruta |
|---|---|---|---|
| Administrador | admin@rincon.local | RinconAdmin2026! | /personal/login |
| Vendedor | vendedor@rincon.local | RinconVentas2026! | /personal/login |
| Cliente | valeria@example.com | RinconCliente2026! | /login |

El CAPTCHA aparece en el login. La tienda comienza en `/`, no en un formulario de login. Puedes navegar y agregar al carrito sin sesión; finalizar compra exige una cuenta de cliente. El registro público solo crea clientes.

## Prueba de principio a fin

1. En `/`, entra al catálogo, elige una prenda, talla/color y cantidad, y agrega al carrito.
2. Pulsa Finalizar compra. Entra con la cuenta de cliente o registra una nueva. El carrito se conserva.
3. Selecciona Santa Cruz, municipio y agencia/dirección, completa teléfono y destinatario. También puedes elegir retiro en La Paz.
4. No hagas ningún pago real. La imagen QR está deshabilitada. Adjunta un PNG/JPG/PDF ficticio menor a 700 KB y escribe una referencia única (por ejemplo DEMO-001). Envía el pedido.
5. Desde Mis pedidos observa «Por verificar». Cierra sesión.
6. Desde el enlace Acceso del personal (pie de página), ingresa como administrador. La campana debe mostrar un comprobante pendiente. Abre Pagos, descarga/revisa el comprobante y confirma en modo demostración. Esto genera una venta web y conserva la reducción de stock. Si rechazas, escribe un motivo y las unidades vuelven al inventario.
7. Cierra sesión e ingresa como vendedor: recibe una notificación de pago confirmado, abre Pedidos y pulsa Preparar pedido. Registra despacho con transportadora y guía ficticias, y luego marca entregado. El vendedor no tiene acceso a Pagos, Usuarios, Roles ni Logs.
8. Ingresa nuevamente como cliente y comprueba el estado en Mis pedidos.
9. Como administrador prueba crear una prenda con SKU, talla y color; desactívala y verifica que no figure en el catálogo. Reactívala si deseas. Prueba Inventario y Reportes PDF.
10. Prueba una venta presencial con el vendedor; revisa las existencias y Dashboard.
11. Prueba tres contraseñas incorrectas con CAPTCHA correcto; bloqueo local de cinco minutos. Recuperación muestra un código ficticio de seis dígitos, no envía email.
12. Abre F12 > modo dispositivo para verificar tamaños móviles. Usa siempre el mismo navegador/origen para compartir datos de demostración entre roles; incógnito crea una base separada.

## QR real (para la futura integración)

`public/imagenes/pagos/qr-bancario.png` es la ruta reservada. El archivo real NO está incluido. Una vez que el backend esté preparado, coloca ahí la imagen del banco del propietario; cambia `enabled` a `true` y los datos de banco y titular en `src/config/Pago.config.js`. El QR no se genera aquí. No habilites cobros reales con este prototipo local. La vigencia depende del banco. No hay API bancaria, PayPal ni pasarela.

## Alcance y límites

- Los datos, comprobantes, hash PBKDF2 local y permisos se guardan en localStorage; la sesión se guarda en sessionStorage. No son medidas de seguridad de producción. Los datos no se comparten entre dispositivos. No uses información real ni comprobantes reales.
- Las existencias se reservan al enviar el comprobante, no durante los 30 minutos anteriores al pago. El pedido queda reservado hasta confirmación/rechazo; tras 24 horas se indica revisión demorada, sin liberar automáticamente un pedido que podría estar pagado. NestJS deberá implementar reservas temporales transaccionales, control de expiración, concurrencia y conciliación de pagos tardíos.
- La verificación es manual desde el panel del administrador. WhatsApp todavía no envía mensajes ni permite confirmar por chatbot. La campana de notificaciones sí funciona localmente.
- Recuperación por correo, CAPTCHA de servidor, hash bcrypt, IP real, sesiones, permisos de servidor, almacenamiento seguro de imágenes y comprobantes, WhatsApp Cloud API, Swagger, base de datos, despliegue, Docker y Kubernetes se harán con el backend. No hay API simulada publicada.
- Axios está configurado en `Api.config.js` pero no realiza peticiones todavía. Los servicios y el repositorio local deberán sustituirse por llamadas reales y los contextos por consultas/estado remoto.
- Los precios, tarifas, marcas, clientes y prendas son ejemplos. Las ilustraciones de catálogo son SVG originales de muestra, no fotografías de inventario real. Las imágenes tienen sus propios colores; la interfaz usa la paleta central.
- No se incluyó una plantilla CoreUI completa con páginas de ejemplo: se usan sus componentes de interfaz gratuitos y un layout propio sencillo, y React-Bootstrap para la tienda. Se evita duplicar código de plantillas.
- Límite de almacenamiento del navegador: los archivos grandes o muchos comprobantes pueden agotar la cuota; se informa el error al guardar.
- Las pruebas automáticas cubren lógica y almacenamiento en memoria, no el navegador. La instalación de npm no se pudo ejecutar en el entorno de generación por falta de acceso DNS; la compilación real y prueba visual quedan pendientes.

Para reiniciar datos, usa Configuración > Reiniciar datos demo. Esto elimina los registros y carrito locales. No hacerlo con datos que quieras conservar.

El archivo `comprobante-demo.png` está incluido para probar la carga sin usar datos bancarios reales.

## V2: actualización visual
Carrusel manual de colecciones, tarjetas de categoría, efectos de interacción, navegación inferior móvil y dashboard renovado. No añade dependencias; conserva datos y lógica anteriores. Las 9 pruebas de lógica pasan. Compilación y comprobación visual pendientes de instalar las dependencias. Imágenes SVG de demostración conservadas.
