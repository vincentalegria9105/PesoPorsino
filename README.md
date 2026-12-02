# PesoPorcino

Aplicación web progresiva (PWA) para Android que estima el peso de los cerdos y guarda un historial local.

## Archivos

- `index.html`: estructura de la aplicación.
- `style.css`: diseño adaptable a móviles.
- `app.js`: cálculo, validación e historial.
- `manifest.json`: configuración para instalar como aplicación.
- `service-worker.js`: caché para uso sin conexión.
- `icon.svg`: icono.

## Publicar gratis con GitHub Pages

1. Inicia sesión en GitHub y crea un repositorio nuevo llamado `PesoPorcino`.
2. Sube todos los archivos de esta carpeta a la raíz del repositorio.
3. Abre **Settings → Pages**.
4. En **Build and deployment**, elige **Deploy from a branch**.
5. Selecciona la rama `main` y la carpeta `/ (root)`, y pulsa **Save**.
6. Espera a que GitHub publique el sitio. La dirección será parecida a:
   `https://TU-USUARIO.github.io/PesoPorcino/`

## Instalar en Android

1. Abre la dirección publicada en Google Chrome en el teléfono.
2. Abre el menú de Chrome (⋮).
3. Elige **Instalar aplicación** o **Añadir a pantalla de inicio**.
4. Confirma la instalación.

La instalación y el modo sin conexión requieren que el sitio esté publicado mediante HTTPS (GitHub Pages lo proporciona).

## Fórmula y advertencia

La aplicación usa esta fórmula orientativa:

`Peso (kg) = [circunferencia del pecho (cm)² × largo del cuerpo (cm)] / 14450`

Las medidas deben introducirse en centímetros. El resultado es aproximado y puede variar por raza, edad, condición corporal y técnica de medición. Para un peso exacto, utiliza una báscula.

## Privacidad y almacenamiento

El historial se guarda en `localStorage` del navegador de ese dispositivo. No se sincroniza entre teléfonos ni se envía a un servidor. Si se borran los datos del navegador, se puede perder el historial. Haz copias de seguridad si esos registros son importantes.
