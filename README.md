# Transportes Riva

[Abrir la maqueta](https://thenestorhd.github.io/transportes-riva-maqueta/) de mudanzas y fletes en Santiago de Chile.

**La demo funciona en el navegador.** Los precios son ficticios. La página no envía consultas, abre chats ni registra reservas. Solo copia texto al portapapeles cuando lo solicitas.

## Cómo probarla

1. En el [cotizador](https://thenestorhd.github.io/transportes-riva-maqueta/#cotizador), pulsa **Probar con un ejemplo** y luego **Calcular estimación**. Cambia el peso o la distancia y vuelve a calcular para comparar.
2. Elige **Usar recorrido en mi consulta**. Completa el formulario con datos ficticios y pulsa **Preparar consulta**. Revisa el mensaje antes de copiarlo o volver a editarlo.
3. Prueba **Consultar por WhatsApp**. Se abrirá una ventana de demostración con acceso al formulario.

## Edición y publicación

La estructura y los textos están en `index.html`, el diseño en `styles.css` y las interacciones en `script.js`. La carpeta `assets/` contiene imágenes ilustrativas generadas con IA y las fuentes Manrope y DM Sans bajo licencia SIL Open Font License.

GitHub Pages publica la [raíz de la rama `main`](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). El archivo `.nojekyll` permite servir los archivos directamente. La maqueta funciona sin compilación, servidor de aplicaciones ni llamadas a servicios externos.

## Opción futura para recibir consultas

Esta integración queda pendiente. Un Cloudflare Worker podría validar los campos, limitar los envíos y remitir la consulta al canal elegido. El token del bot o la URL completa del webhook se guardarían como [secretos del Worker](https://developers.cloudflare.com/workers/configuration/secrets/), fuera del repositorio y del navegador.

- **Telegram** recibiría el texto en el chat configurado mediante [`sendMessage`](https://core.telegram.org/bots/api#sendmessage).
- **Discord** recibiría el mensaje mediante un [webhook del canal](https://docs.discord.com/developers/resources/webhook#execute-webhook), con las menciones desactivadas para evitar avisos accidentales.
