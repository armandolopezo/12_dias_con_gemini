# Especificación del Proyecto: La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web festiva donde cualquier persona puede escribir su carta a Santa Claus indicando su nombre, su ciudad y su mensaje, y recibir al instante una respuesta personalizada en formato de tarjeta postal navideña desde el Polo Norte.

La aplicación está diseñada como una primera versión funcional, responsiva y lista para ejecutarse en contenedor sobre **Google Cloud Run**, con una arquitectura desacoplada que permite incorporar más adelante generación de respuestas con IA y almacenamiento persistente.

---

## 2. Stack técnico

| Capa | Tecnología | Versión / Detalle |
|---|---|---|
| Framework web | Next.js (App Router) | `^16.5.1` (`output: "standalone"`) |
| UI | React + React DOM | `^19.3.1` |
| Tipografía web | `next/font/google` | `Caveat` (`400`, `600`, `700`) y `Dancing_Script` (`600`, `700`) |
| Lenguaje | TypeScript | `^6.0.3` (`strict: true`) |
| Estilos | Tailwind CSS + `@tailwindcss/postcss` | `^4.3.5` |
| Linter | ESLint + `eslint-config-next` | `^9.39.5` / `^16.5.1` |
| Backend / API | Route Handlers de Next.js | `POST` y `GET` en `/api/carta` |
| Runtime de contenedor | Node.js Alpine | `node:22-alpine` (puerto `8080`, `0.0.0.0`) |
| Despliegue objetivo | Google Cloud Run | `Dockerfile` multi-etapa + `.gcloudignore` |

---

## 3. Funcionalidades

La interfaz principal (`src/app/page.tsx`) se organiza en dos paneles responsivos (`grid-cols-1 lg:grid-cols-12`, lado a lado en escritorio y apilados en móvil) sobre un fondo que evoca papel de carta antiguo, con alto contraste en toda la interfaz.

### Formulario (panel izquierdo — `lg:col-span-5`)
- **Campos obligatorios:**
  - **Tu nombre** (`nombre`, `input[type="text"]`, máximo `80` caracteres).
  - **Tu ciudad** (`ciudad`, `input[type="text"]`, máximo `80` caracteres).
  - **Tu carta para Santa** (`carta`, `textarea`, máximo `500` caracteres, con contador en vivo `X/500` que resalta en rojo oscuro al acercarse al límite desde `450`).
- **Chips de sugerencias rápidas (`SUGERENCIAS_RAPIDAS`):** 4 botones predefinidos que rellenan el `textarea` respetando el límite de `500` caracteres:
  1. `"Paz y unión familiar"`
  2. `"Un deseo especial"`
  3. `"Saludo a Rodolfo y los elfos"`
  4. `"Magia para mi ciudad"`
- **Validación:** comprueba en cliente y en servidor (`POST /api/carta`) que los tres campos existan y no queden vacíos tras `.trim()`, ni excedan sus longitudes máximas.
- **Envío:** botón `"Enviar carta al Polo Norte"` en rojo oscuro con borde dorado, que se deshabilita durante la petición y muestra `"Los elfos están entregando tu carta..."`.

### Postal (panel derecho — pestaña `"Postal de Santa"`)
- **Cabecera del buzón (`lg:col-span-7`):** barra en verde pino (`#133d2b`) con borde dorado y selector de dos pestañas (`"Postal de Santa"` y `"Cartas recientes"` con contador numérico).
- **Estado inicial:** mensaje de bienvenida antes del primer envío.
- **Estado de carga:** mientras `POST /api/carta` está en curso, muestra un panel centrado con el mensaje `"Los elfos están entregando tu carta..."` y una breve mención a Rodolfo iluminando el camino.
- **Formato de postal real al recibir respuesta:**
  - Contorno exterior perforado tipo sello postal (`.postcard-stamp-border`) sobre papel crema antiguo (`#fcf5e3`).
  - Franjas superior e inferior de correo aéreo navideño (`.airmail-stripe`) combinando rojo oscuro, dorado, crema y verde pino.
  - Encabezado postal con `"Tarjeta Postal · Correo Aéreo del Ártico"`, destinatario (`"Para {nombre}"`), `"Destino: {ciudad} · {fecha}"`, matasellos circular inclinado (`POLO NORTE · 25 DIC`) y estampilla dentada (`.mini-stamp-border` con icono `❄` y etiqueta `POLO NORTE`).
  - Mensaje de Santa en tipografía manuscrita (`Caveat`, `.font-handwriting`) alineado sobre renglones tenues horizontales (`.postcard-ruled`, `leading-[32px]`).
  - Recuadro con cita de la carta original del usuario (`"Tu carta original: “{carta}”"`).
  - Firma manuscrita caligráfica (`Dancing_Script`, `.font-signature`) con el texto **`"Santa Claus, Polo Norte"`**, subtítulo `"Taller Central del Ártico · Con los elfos y Rodolfo"` y sello `"✓ Sellada y entregada"`.

### Cartas recientes (panel derecho — pestaña `"Cartas recientes"`)
- Carga el historial con `GET /api/carta` al montar la página y lo refresca al abrir la pestaña o completar un envío exitoso.
- Muestra el contador de cartas almacenadas en la pestaña y una lista ordenada de la más reciente a la más antigua con nombre, ciudad, fecha/hora formateada en español y extracto de la carta.
- Cada tarjeta incluye el botón `"Ver postal"`, que carga esa carta como postal activa y cambia automáticamente a la pestaña `"Postal de Santa"`.

### Sistema visual, paleta y tipografía (`src/app/globals.css` y `src/app/layout.tsx`)
- **Variables CSS en `:root`:**
  - Papel antiguo: `--bg-parchment: #ebdcb9`, `--paper-light: #faf1dc`, `--paper-card: #f7ebd1`
  - Tintas de alto contraste: `--ink-primary: #221812`, `--ink-muted: #4e3d31`
  - Colores navideños principales: `--dark-red: #7a1320` (`--dark-red-hover: #5c0d17`), `--pine-green: #133d2b` (`--pine-green-hover: #0d2c1f`), `--gold-accent: #c59532`, `--gold-ink: #735112` (para etiquetas doradas legibles sobre papel claro).
- **Texturas y efectos en CSS puro:**
  - `body`: fondo pergamino con viñeteado cálido radial y líneas horizontales muy sutiles cada `30px`.
  - `.vintage-paper`: superficie de papel antiguo con sombreado interior sepia y sombra exterior suave.
  - `.postcard-stamp-border` y `.mini-stamp-border`: bordes perforados mediante `radial-gradient` repetido y `drop-shadow`.
  - `.postcard-ruled` y `.airmail-stripe`: renglones de postal y franjas diagonales de correo aéreo.
- **Tipografías:**
  - UI general: pila nativa `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`.
  - Títulos editoriales (`.font-editorial`): `Georgia, Cambria, "Times New Roman", Times, serif`.
  - Cuerpo de postal (`.font-handwriting`): variable `--font-handwriting` (`Caveat` de `next/font/google`) con respaldo `"Segoe Script", "Segoe Print", "Bradley Hand", cursive`.
  - Firma (`.font-signature`): variable `--font-signature` (`Dancing_Script` de `next/font/google`) con respaldo en `--font-handwriting` y `"Segoe Script", cursive`.

### Contrato de la API (`src/app/api/carta/route.ts`, `src/lib/santa.ts` y `src/lib/store.ts`)
- **`RegistroCarta`:**
  ```ts
  interface RegistroCarta {
    id: string;        // UUID generado con crypto.randomUUID()
    nombre: string;
    ciudad: string;
    carta: string;
    respuesta: string;
    creadaEn: string;  // Timestamp ISO 8601
  }
  ```
- **`POST /api/carta`:**
  - Request JSON: `{ "nombre": string, "ciudad": string, "carta": string }`
  - Validación: JSON objeto válido; los 3 campos obligatorios y no vacíos tras `.trim()`; `nombre <= 80`, `ciudad <= 80`, `carta <= 500`.
  - Respuesta `201 Created`: `{ "carta": RegistroCarta }`
  - Respuesta `400 Bad Request`: `{ "error": string }` (mensaje descriptivo en español).
- **`GET /api/carta`:**
  - Configurado con `export const dynamic = "force-dynamic"`.
  - Respuesta `200 OK`: `{ "cartas": RegistroCarta[] }` (hasta `50` registros ordenados del más reciente al más antiguo).
- **Lógica de generación (`generarRespuesta` en `src/lib/santa.ts`):**
  - Firma: `generarRespuesta({ nombre, ciudad, carta }: CartaInput): Promise<string>`.
  - Selecciona entre **5 plantillas en español** (`PLANTILLAS_SANTA`), todas garantizando: tono cálido y festivo, uso explícito de `nombre` y `ciudad`, agradecimiento por la carta recibida y menciones a los **elfos**, **Rodolfo** y el **trineo**.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts      # Endpoints GET y POST de cartas
│   │   ├── globals.css           # Paleta, papel antiguo, borde de sello, renglones y franjas
│   │   ├── layout.tsx            # Layout raíz, metadatos y fuentes Caveat / Dancing_Script
│   │   └── page.tsx              # Interfaz principal en dos paneles y postal manuscrita
│   └── lib/
│       ├── santa.ts              # Límites de validación, 5 plantillas y generarRespuesta()
│       └── store.ts              # Almacén en memoria (RegistroCarta, tope 50)
├── public/
│   └── .gitkeep                  # Asegura existencia de public/ en el build Docker
├── Dockerfile                    # Imagen multi-etapa para Cloud Run (0.0.0.0:8080)
├── .dockerignore                 # Exclusiones de contexto Docker
├── .gcloudignore                 # Exclusiones para gcloud run deploy --source .
├── .gitignore                    # Exclusiones estándar de Next.js y .env*
├── eslint.config.mjs             # Configuración flat de ESLint (Next.js + TS)
├── next.config.ts                # Configuración Next.js con output: "standalone"
├── postcss.config.mjs            # Plugin @tailwindcss/postcss
├── tsconfig.json                 # Configuración TypeScript estricta y alias @/*
├── package.json                  # Scripts y dependencias del proyecto
└── SPEC.md                       # Especificación técnica del proyecto
```

---

## 5. Cómo correr en local

### Requisitos previos
- Node.js 20+ (probado con `v26.15.0`) y `npm`.
- Acceso a internet durante `npm run build` (para que `next/font/google` descargue `Caveat` y `Dancing_Script`).

### Modo desarrollo
```bash
npm install
npm run dev
```
Abrir `http://localhost:3000` en el navegador.

### Verificación de calidad y build de producción
```bash
npx tsc --noEmit
npm run lint
npm run build
```

### Probar localmente la salida `standalone` (como en Cloud Run)
En Linux/macOS:
```bash
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
```

En Windows (PowerShell):
```powershell
Copy-Item -Recurse -Force .next\static .next\standalone\.next\static
Copy-Item -Recurse -Force public .next\standalone\public
$env:PORT = "8080"
$env:HOSTNAME = "0.0.0.0"
node .next\standalone\server.js
```
Abrir `http://localhost:8080`.

---

## 6. Cómo desplegar en Google Cloud Run

### Opción A: Despliegue directo desde el código fuente (recomendado)
Cloud Build usará automáticamente el `Dockerfile` y respetará `.gcloudignore`:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

### Opción B: Construir y publicar la imagen manualmente
```bash
gcloud builds submit --tag gcr.io/TU_PROJECT_ID/correspondencia-santa
gcloud run deploy correspondencia-santa \
  --image gcr.io/TU_PROJECT_ID/correspondencia-santa \
  --region us-central1 \
  --allow-unauthenticated
```

El contenedor ya expone el puerto `8080` (`PORT=8080`) y escucha en todas las interfaces (`HOSTNAME="0.0.0.0"`), cumpliendo el contrato de Cloud Run.

---

## 7. Decisiones tomadas

1. **Respuestas prediseñadas por ahora (`src/lib/santa.ts`):**
   - `generarRespuesta({ nombre, ciudad, carta })` selecciona entre 5 plantillas cálidas en español que agradecen la carta, incorporan el nombre y la ciudad del remitente y mencionan a los elfos, a Rodolfo y al trineo.
   - Se definió como función `async` devolviendo `Promise<string>` para que sustituirla por una llamada a un modelo de IA no requiera cambios en el endpoint ni en la interfaz.
2. **Cartas guardadas en memoria (`src/lib/store.ts`):**
   - Se utiliza un arreglo en `globalThis` para conservar el historial entre recargas durante desarrollo local y evitar dependencias de base de datos en esta primera versión.
   - Se fijó un tope de `50` cartas recientes (`MAX_CARTAS_EN_MEMORIA`) para acotar el consumo de memoria.
   - *Implicación en Cloud Run:* las cartas son efímeras por instancia y se pierden cuando el contenedor escala a cero o se despliega una nueva revisión.
3. **Estética de postal clásica en CSS puro y fuentes `next/font/google`:**
   - La textura de papel antiguo, los bordes dentados de sello postal (`.postcard-stamp-border`, `.mini-stamp-border`), los renglones (`.postcard-ruled`) y las franjas aéreas (`.airmail-stripe`) se implementaron íntegramente con gradientes CSS para evitar dependencias de imágenes externas.
   - Se cargan `Caveat` y `Dancing_Script` mediante `next/font/google` (con respaldo en fuentes cursivas del sistema) para darle aspecto manuscrito real a la respuesta y firma de Santa; esto implica que el entorno de build (`npm run build` / Docker builder) debe tener conectividad para obtener las fuentes de Google.
   - El dorado brillante se reserva para bordes, iconos y fondos con texto oscuro (`#1d140d`), usando `--gold-ink` (`#735112`) sobre papel claro para preservar contraste legible.
4. **Salida `standalone`, validación doble y rutas dinámicas:**
   - `output: "standalone"` en `next.config.ts` reduce el tamaño de la imagen Docker final.
   - Las validaciones de campos requeridos y el límite de `500` caracteres se aplican tanto en el formulario como en `POST /api/carta`.
   - `GET /api/carta` declara `export const dynamic = "force-dynamic"` para evitar que Next.js cachee estáticamente el listado en memoria.

---

## 8. Pendientes

- **Conectar un modelo de IA para las respuestas de Santa:** reemplazar el cuerpo de `generarRespuesta()` en `src/lib/santa.ts` por una llamada a Gemini (por ejemplo con `@google/genai`), pasando el nombre, la ciudad y el contenido de la carta con un *system prompt* navideño y manejo de errores/fallback hacia las plantillas actuales.
- **Persistir las cartas de forma permanente:** reemplazar `src/lib/store.ts` por una base de datos administrada (como Cloud Firestore, Cloud SQL o AlloyDB) para conservar el historial entre reinicios y compartirlo entre múltiples instancias de Cloud Run.
- **Mejoras futuras recomendadas:**
  - Moderación básica de contenido y protección anti-spam (rate limiting) antes de invocar al modelo de IA.
  - Paginación o filtro en `"Cartas recientes"` si el volumen crece.
  - Suite de pruebas unitarias para `generarRespuesta` / validaciones de `/api/carta` y prueba automática de `docker build`.
