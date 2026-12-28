# im-app

Página de entrada pública de la app I+M Mantención: solo el ícono (iPhone/Android), el nombre y el enlace a la app.
No contiene datos, claves ni código de la app (eso vive en el repositorio privado).

## proveedores/
Portal de proveedores instalable (mismo ícono). Enlace personal: `https://ing-mant.github.io/im-app/proveedores/#p=<token>` (el token va tras «#», no llega a GitHub). Muestra el portal de Google adentro; el PIN se pide igual en cada ingreso.

## ar/
Cámara con etiquetas impresas. Abierta directo es una prueba con datos de ejemplo; abierta desde la app dibuja lo que la app le pasa por mensaje mientras está abierta (se revisa el origen). No trae nombres ni lugares, no guarda nada y no se comunica con ningún servidor. El video se procesa en el teléfono y no se envía. `aruco.js` es js-aruco2 (licencia MIT, en el encabezado del archivo).

## Al cambiar index.html
Subir el número de `CACHE` en `sw.js`: en Android y Windows la página de entrada se abre desde la copia guardada y solo se renueva con ese número. `entrada.js` no lo necesita.
