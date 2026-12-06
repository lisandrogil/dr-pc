# Dr. PC Venezuela — Web Oficial (Palencia)

Web de una sola página con anclas, estética futurista (modo oscuro por defecto + modo claro), multidioma estático (`ES`, `EN`, `DE`, `FR`, `PT`, `IT`), SEO local para Palencia, formulario con Netlify Forms y asistente de IA con respaldo FAQ sin coste.

## Estructura del proyecto

- `src/config/site.json` — Configuración central: dominio, teléfono, email, enlaces (reseñas Google, portafolio, directorio de IA, redes), verificación de Google Search Console y bandera de analítica.
- `src/i18n/*.json` — Todos los textos por idioma (`es.json`, `en.json`, `de.json`, `fr.json`, `pt.json`, `it.json`).
- `src/styles/main.css` — Estilos móviles-primero, tema oscuro/claro, glassmorphism y `prefers-reduced-motion`.
- `src/scripts/app.js` — Fondo neuronal ligero en Canvas, efecto de escritura, contadores, escáner de diagnóstico interactivo, chat flotante, modales legales y envío AJAX de formulario.
- `src/assets/` — Logotipo optimizado en WebP (`logo.webp`, `logo-192.webp`), favicons e imagen Open Graph (`og-image.jpg`).
- `netlify/functions/chat.mts` — Función serverless en `/api/chat` con límite de peticiones por IP y soporte para OpenAI / Gemini / Anthropic / Netlify AI Gateway (con Plan B FAQ automático si no hay clave configurada).
- `build.mjs` — Generador estático que compila `dist/` (`index.html`, `/en/`, `/de/`, `/fr/`, `/pt/`, `/it/`, `sitemap.xml`, `robots.txt`, `404.html`).
- `netlify.toml` — Configuración de build, headers de seguridad/caché y funciones.

---

## Lista de elementos `[PENDIENTE]`

1. **`[PENDIENTE: dominio]`** en `src/config/site.json` (`"domain"`): sustituir por el dominio definitivo (ej. `"https://drpcvenezuela.es"`) para que `canonical`, `hreflang`, `og:url`, `sitemap.xml` y `robots.txt` apunten a tu dominio real.
2. **`[PENDIENTE: proveedor de IA y clave; tiene coste por uso]`**: para activar el asistente con modelo de IA real en lugar del Plan B (FAQ gratuito), configura las variables de entorno en Netlify.
3. **`[PENDIENTE: NIF/DNI del titular para Aviso Legal LSSI]`** en `src/config/site.json` y en `legalModal.aviso` de `src/i18n/*.json`.
4. **`[PENDIENTE: código de verificación de Google Search Console]`** en `src/config/site.json` (`seo.googleSiteVerification`).
5. **`[PENDIENTE: tarifas / precios orientativos]`**: actualmente el FAQ indica que se valora tras diagnóstico; añadir o editar si decides publicar tarifas base.
6. **`[PENDIENTE: decidir si se incluye sección de criptomonedas]`**: retirada de portada según indicación.
7. **`[PENDIENTE: confirmar redes sociales]`**: se mantienen los enlaces `@drpcvzla` (Instagram/X) y `doctorpcvzla` (Facebook) de la web anterior; verifica o actualiza en `src/config/site.json`.

---

## Instrucciones rápidas de edición y despliegue

### 1. Cambiar textos o idiomas
Edita el archivo correspondiente en `src/i18n/` (por ejemplo, `src/i18n/es.json` para español) y regenera el sitio ejecutando:
```bash
node build.mjs
```

### 2. Cambiar el enlace de reseñas, dominio o Google Search Console
Abre `src/config/site.json` y modifica:
- `"reviews"`: actualmente `"https://g.page/r/CZQHUMFSPzAlEBM/review"`
- `"domain"`: pon tu dominio completo con `https://`
- `"googleSiteVerification"`: pega el token que te dé Google Search Console (método etiqueta HTML)
- `"analyticsEnabled"`: déjalo en `false` si solo usas Google Search Console (no instala cookies). Cámbialo a `true` únicamente si añades Google Analytics u otra analítica con cookies para activar el banner RGPD.

Después ejecuta `node build.mjs`.

### 3. Configurar la clave del Asistente de IA en Netlify
**Nunca pongas claves en archivos JS del navegador ni en `netlify.toml`.**
En el panel de Netlify (**Site configuration > Environment variables**, ámbito *Functions*):
- `AI_PROVIDER`: `openai`, `gemini` o `anthropic`
- `AI_API_KEY`: tu clave secreta del proveedor elegido
- `AI_MODEL` (opcional): por defecto `gpt-4o-mini` (OpenAI), `gemini-2.5-flash` (Gemini) o `claude-3-5-haiku-latest` (Anthropic)

Si `AI_API_KEY` no está definida, la función `/api/chat` activa automáticamente el **Plan B sin coste** (respuestas FAQ en el idioma del visitante con botón directo a WhatsApp).

### 4. Desplegar en Netlify
1. Conecta este directorio en Git o súbelo con Netlify CLI (`netlify deploy --prod`).
2. Netlify ejecutará automáticamente `node build.mjs` y publicará la carpeta `dist/`.
3. Activa la detección de formularios en **Netlify UI > Forms > Enable form detection** para recibir los envíos del formulario `contacto`.
