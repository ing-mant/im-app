# im-app

Página de entrada pública de la app I+M Mantención: solo el ícono (iPhone/Android), el nombre y el enlace a la app.
No contiene datos, claves ni código de la app (eso vive en el repositorio privado).

## proveedores/
Portal de proveedores instalable (mismo ícono). Enlace personal: `https://ing-mant.github.io/im-app/proveedores/#p=<token>` (el token va tras «#», no llega a GitHub). Muestra el portal de Google adentro; el PIN se pide igual en cada ingreso.

## ar/
Prueba técnica de realidad aumentada con etiquetas impresas (cámara del teléfono). Solo datos de ejemplo: no se conecta a la app, a sensores ni a Google. El video se procesa en el teléfono y no se guarda ni se envía. `aruco.js` es js-aruco2 (licencia MIT, en el encabezado del archivo).
