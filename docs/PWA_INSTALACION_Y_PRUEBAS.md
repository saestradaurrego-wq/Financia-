# Instalación y validación de Financia

## Requisitos de publicación

- Servir la aplicación desde HTTPS.
- Publicar en el mismo origen `index.html`, `manifest.webmanifest`, `sw.js`, `offline.html`, `icon.svg` y la carpeta `icons/`.
- Servir `manifest.webmanifest` con tipo MIME `application/manifest+json` o `application/json`.
- Servir `sw.js` con tipo MIME JavaScript y permitir su alcance en la raíz.
- No configurar caché CDN agresiva para el manifiesto ni para el service worker; actualizar el service worker cuando cambie su versión.
- Mantener las reglas de Firestore con acceso limitado a `users/{uid}/finance/main` para el usuario autenticado correspondiente.

## Instalar

### Android (Chrome o Edge)
1. Abrir Financia mediante HTTPS.
2. Iniciar sesión con Google y comprobar que aparecen los datos de la cuenta.
3. Abrir el menú del navegador y seleccionar **Instalar aplicación** o **Añadir a pantalla de inicio**.
4. Abrir Financia desde el icono y comprobar que se muestra como aplicación independiente.

### iPhone y iPad (Safari)
1. Abrir Financia en Safari mediante HTTPS.
2. Iniciar sesión y comprobar la sincronización.
3. Pulsar **Compartir** y seleccionar **Añadir a pantalla de inicio**.
4. Abrir Financia desde el icono.

### Escritorio (Chrome o Edge)
1. Abrir Financia mediante HTTPS.
2. Usar el icono de instalación de la barra de direcciones o el menú del navegador.
3. Abrir la aplicación instalada.

## Pruebas manuales antes de producción

- Iniciar sesión y verificar que se cargan los datos correctos de esa cuenta.
- Crear un movimiento de prueba, esperar la sincronización y recargar.
- Abrir la misma cuenta en otro dispositivo y comprobar que aparece el movimiento.
- Cerrar sesión y entrar con otra cuenta: no deben aparecer datos de la cuenta anterior.
- Confirmar que el cierre de sesión espera la última escritura a Firestore.
- Probar la eliminación de datos únicamente con una cuenta de prueba y verificar que la copia de Firestore queda vacía.
- Abrir la aplicación, desconectar la red y navegar: solo debe aparecer la pantalla informativa offline; nunca deben mostrarse saldos o movimientos cacheados.
- Reconectar y comprobar que la aplicación vuelve a cargar desde el servidor.
- Comprobar la instalación en Android, iOS y escritorio.

## Límites de esta versión

- La PWA no guarda páginas autenticadas ni respuestas de Firebase en Cache Storage.
- El modo sin conexión no permite consultar ni editar datos financieros.
- No se habilitan conexiones bancarias, transferencias ni pagos.
- La publicación en producción requiere que el build de Cloudflare esté operativo y que se completen las pruebas manuales anteriores.
