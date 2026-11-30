// Cronograma estimado de trabajo de Akampar (16 semanas), tomado de la propuesta.
// `dias` = cuántos días hábiles ocupa la fila; cada semana suma 5.
const CRONOGRAMA = [
  { semana: 1, filas: [
    { id: '1a', rango: 'Lun–Mar', dias: 2, objetivo: 'Configuración del proyecto, entorno de desarrollo, repositorio y despliegue de pruebas' },
    { id: '1b', rango: 'Mié–Vie', dias: 3, objetivo: 'Diseño de la estructura de datos y de las pantallas principales en blanco y rojo' },
  ] },
  { semana: 2, filas: [
    { id: '2a', rango: 'Lun–Mié', dias: 3, objetivo: 'Catálogos administrables: ciudades o sectores, categorías, subcategorías y atributos, con su panel de administración' },
    { id: '2b', rango: 'Jue–Vie', dias: 2, objetivo: 'Almacenamiento de publicaciones e imágenes, respaldos automáticos diarios, caché y registro de actividad' },
  ] },
  { semana: 3, filas: [
    { id: '3a', rango: 'Lun–Mié', dias: 3, objetivo: 'Registro, inicio de sesión, verificación de correo y recuperación de contraseña (backend y pantallas)' },
    { id: '3b', rango: 'Jue–Vie', dias: 2, objetivo: 'Roles y permisos, protección de rutas y acciones, y almacenamiento de perfiles' },
  ] },
  { semana: 4, filas: [
    { id: '4a', rango: 'Lun–Mar', dias: 2, objetivo: 'Administración de cuentas (activar, suspender, eliminar), eliminación a solicitud del usuario y cuenta administradora principal' },
    { id: '4b', rango: 'Mié–Vie', dias: 3, objetivo: 'Permisos de administrador, creación de cuentas de soporte, registro de auditoría, panel de usuarios y vista de auditoría' },
  ] },
  { semana: 5, filas: [
    { id: '5a', rango: 'Lun–Mié', dias: 3, objetivo: '“Mi cuenta” y edición de perfil. Publicaciones: creación, edición, pausa y cierre, con fotos' },
    { id: '5b', rango: 'Jue–Vie', dias: 2, objetivo: 'Formulario de publicación y pantalla de resultados con filtros y ordenamiento' },
  ] },
  { semana: 6, filas: [
    { id: '6a', rango: 'Lun–Mar', dias: 2, objetivo: 'Motor de búsqueda y filtrado por categoría, subcategoría, ciudad, talla, color, marca y precio' },
    { id: '6b', rango: 'Mié–Vie', dias: 3, objetivo: 'Página de detalle con galería y datos del vendedor. Moderación de publicaciones desde el panel' },
  ] },
  { semana: 7, filas: [
    { id: '7a', rango: 'Lun–Mié', dias: 3, objetivo: 'Ofertas, contraofertas, aceptación o rechazo (backend y flujo en pantalla)' },
    { id: '7b', rango: 'Jue–Vie', dias: 2, objetivo: 'Mensajería interna, botón de confirmación de entrega, cierre de venta y cálculo de comisiones' },
  ] },
  { semana: 8, filas: [
    { id: '8a', rango: 'Lun–Vie', dias: 5, objetivo: 'Pasarela de pago con Wompi: integración, pagos divididos (split payments), webhooks, registro de transacciones, pantalla de pago para publicaciones destacadas, historial de pagos, conciliación y pruebas en sandbox' },
  ] },
  { semana: 9, filas: [
    { id: '9a', rango: 'Lun–Mar', dias: 2, objetivo: 'Calificaciones y reseñas. Notificaciones por correo y WhatsApp en cada etapa' },
    { id: '9b', rango: 'Mié–Vie', dias: 3, objetivo: 'Landing page: backend y frontend (contenido, destacadas, búsqueda pública, formulario, legales, metadatos, inicio, “Cómo funciona”, tarjetas, preguntas frecuentes)' },
  ] },
  { semana: 10, filas: [
    { id: '10a', rango: 'Lun–Vie', dias: 5, objetivo: 'Pruebas: por módulo, pruebas en navegadores (Chrome, Safari, Edge) y en celular y computador, corrección de errores, optimización de carga y SEO' },
  ] },
  { semana: 11, filas: [
    { id: '11a', rango: 'Lun–Vie', dias: 5, objetivo: 'Pruebas: flujos completos (registro, publicación, oferta, entrega y pago en sandbox), seguridad básica, correcciones y manuales' },
  ] },
  { semana: 12, filas: [
    { id: '12a', rango: 'Lun–Vie', dias: 5, objetivo: 'Entrega de la versión web: pruebas de aceptación con el cliente, despliegue en producción, dominio, SSL, manual en video, capacitación y firma de entrega web' },
  ] },
  { semana: 13, filas: [
    { id: '13a', rango: 'Lun–Mié', dias: 3, objetivo: 'Migración a móvil con CapacitorJS: proyecto para Android e iOS, ajustes de navegación, autenticación y compatibilidad dentro de la app' },
    { id: '13b', rango: 'Jue–Vie', dias: 2, objetivo: 'Funciones nativas: cámara, galería, permisos y manejo de archivos' },
  ] },
  { semana: 14, filas: [
    { id: '14a', rango: 'Lun–Mar', dias: 2, objetivo: 'Notificaciones push (Firebase) y validación de pagos Wompi dentro de la app' },
    { id: '14b', rango: 'Mié–Jue', dias: 2, objetivo: 'Pruebas en dispositivos Android e iOS, corrección de errores y compilación de las aplicaciones' },
    { id: '14c', rango: 'Vie', dias: 1, objetivo: 'Envío a Google Play y App Store, y entrega final de la app con firma de entrega' },
  ] },
  { semana: 15, filas: [
    { id: '15a', rango: 'Lun–Vie', dias: 5, objetivo: 'Margen de error: pruebas adicionales de la versión web y la app móvil, y corrección de errores pendientes' },
  ] },
  { semana: 16, filas: [
    { id: '16a', rango: 'Lun–Vie', dias: 5, objetivo: 'Margen de error: nuevas pruebas de lo corregido, ajustes finales y atención de observaciones de las tiendas de aplicaciones' },
  ] },
];

// Hitos de la forma de pago: semanas acumuladas y porcentaje que representan.
const HITOS = [
  { semanas: 3.2, pct: 20, nombre: 'Abono inicial' },
  { semanas: 8, pct: 50, nombre: 'Avance de la versión web' },
  { semanas: 12.8, pct: 80, nombre: 'Versión web en producción' },
  { semanas: 16, pct: 100, nombre: 'App móvil en Android e iOS' },
];

if (typeof module !== 'undefined') module.exports = { CRONOGRAMA, HITOS };
