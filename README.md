# 🧠 Cerebrito: diccionario para todas las edades

Diccionario web en español que explica cada palabra de **dos formas**:

- 🧒 **Para niños y jóvenes**: definiciones cortas, claras y con ejemplos cotidianos.
- 🧑 **Para adultos**: definiciones completas y precisas.

Traduce cada palabra a **inglés, francés, portugués, italiano y alemán** y la lee en voz alta.
Incluye además un apartado de **🌎 Países**: historia, geografía y cultura de los 195 países del mundo.
Cuando alguien busca una palabra que aún no existe, **el servidor la genera con IA, la valida y la guarda**. Así el diccionario crece solo con cada búsqueda.

> 🔗 **Demo en vivo:** https://cerebrito-6py1.onrender.com
> *(Usa el plan gratis de Render: si nadie la ha visitado en un rato, la primera carga tarda cerca de un minuto.)*

![Captura de Cerebrito](docs/captura.png)

---

## ✨ Funcionalidades

| Función | Descripción |
|---|---|
| 🔎 Búsqueda inteligente | Autocompletado que tolera errores (`girafa` → *jirafa*), ignora tildes y conserva la ñ |
| 🤔 ¿Quizás quisiste buscar? | Si una palabra parece mal escrita, ofrece opciones **antes** de gastar en IA, con opción de buscarla de todos modos |
| 🤖 Palabras ilimitadas | Si la palabra no está guardada, se genera con la API de Claude y se guarda para siempre en Turso |
| 🔁 Formas flexionadas | `perros` lleva a *perro*, `corriendo` lleva a *correr* (se guardan como alias) |
| 🧒🧑 Selector de nivel | Definición para niños y jóvenes, para adultos, o **ambas** |
| 🛡️ Contenido seguro | Las palabras no aptas para niños muestran un mensaje para adultos en vez de la definición infantil |
| 🌍 Traducciones | Elige en qué idiomas verlas |
| 🔊 Pronunciación | Web Speech API |
| 💖 Favoritos e historial | Guardados en el navegador (`localStorage`) |
| 🧭 Explorar A–Z | Lista paginada con botón "Cargar más" |
| 🌎 Países | 195 países con datos oficiales, mapa, y textos de resumen, geografía, historia (con línea de tiempo), cultura y curiosidades |
| 📋 Copiar y 🔊 escuchar | Cada definición y cada texto se puede copiar o escuchar con la voz más natural del dispositivo |
| 📦 Modo sin servidor | Si abres solo el HTML, funciona con las 30 palabras de `data.js` |
| 📱 Responsive y accesible | Celular, tableta y computadora · ARIA · foco visible |

## 🏗️ Arquitectura

```
Navegador (HTML/CSS/JS)
   │  fetch /api/palabras/jirafa
   ▼
Servidor Express ──► ¿Está en la BD? ──sí──► responde al instante
                          │ no
                          ▼
                    API de Claude (IA) ──► valida el JSON ──► guarda en Turso ──► responde
```

## 🛠️ Tecnologías

- **Frontend:** HTML5, CSS3 (Grid, Flexbox, variables, `clamp()`), JavaScript ES6+ sin frameworks
- **Backend:** Node.js 22+, Express 5
- **Base de datos:** libSQL (compatible con SQLite) · archivo local en desarrollo y **Turso** en producción
- **IA:** API de Claude (modelo Haiku), con salida JSON validada
- **Seguridad:** Helmet (CSP y cabeceras), límite de peticiones por IP, validación de entrada, límite diario de gasto, clave de API en `.env`
- **Pruebas:** `node:test` (57 pruebas con bases de datos temporales e IA falsa)
- **Automatización:** GitHub Actions llena el diccionario cada noche

## 📁 Estructura

```
cerebrito/
├── public/               # Frontend
│   ├── index.html
│   ├── css/styles.css
│   └── js/
│       ├── app.js        # Lógica (modo servidor o local)
│       ├── paises.js     # Apartado de países
│       └── data.js       # 30 palabras iniciales (también sirven de semilla)
├── server/               # Backend
│   ├── index.js          # Arranque (npm start)
│   ├── app.js            # Rutas de la API y seguridad
│   ├── diccionario.js    # Buscar → generar → guardar
│   ├── ia.js             # Conexión con la API de Claude
│   ├── validacion.js     # Revisa lo que devuelve la IA
│   ├── db.js             # Base de datos (archivo local o Turso)
│   ├── indice.js         # Índice en memoria para sugerencias tolerantes a errores
│   ├── migrar.js         # Copia tus palabras locales a Turso
│   ├── poblador.js       # Lógica del llenador automático
│   ├── poblar.js         # Comando npm run poblar
│   ├── generarPaises.js  # Comando npm run paises
│   └── paises/
│       ├── datos.js          # 195 países: datos oficiales en español
│       ├── poblacion.js      # Población del Banco Mundial
│       ├── wikipedia.js      # Descarga y recorta el artículo de cada país
│       ├── generador.js      # Resume el artículo con IA
│       └── verificacion.js   # Comprueba años y cifras contra Wikipedia
│   ├── semilla.js        # Carga las palabras iniciales
│   └── utils.js
├── data/palabras-comunes.txt   # Lista de palabras para el llenador
├── .github/workflows/poblar.yml # Tarea diaria en GitHub Actions
├── test/
├── .env.example
└── package.json
```

## 🚀 Cómo ejecutarla

Requisito: **Node.js 22.13 o superior**.

```bash
npm install
cp .env.example .env      # en Windows: copy .env.example .env
```

Abre `.env` y pega tu clave en `ANTHROPIC_API_KEY` (créala en https://console.anthropic.com).
Sin clave también funciona, pero solo con las palabras ya guardadas.

```bash
npm run dev     # se reinicia solo cuando guardas cambios
# o
npm start
```

Entra a **http://localhost:3000**.

> ⚠️ Abre la app desde `localhost:3000`, no con Live Server. Live Server no tiene la API y la app pasaría al modo sin servidor.

## 🔌 API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/salud` | Estado: `{ ok, ia, palabras }` |
| GET | `/api/palabras/:termino` | Busca (o genera) una palabra |
| GET | `/api/palabras?letra=a&pagina=1&limite=24` | Lista paginada |
| GET | `/api/sugerencias?q=ma` | Autocompletado |
| GET | `/api/letras` | Letras disponibles |
| GET | `/api/palabra-del-dia` | Palabra del día |
| GET | `/api/aleatoria` | Palabra al azar |

Respuestas de error: `400` término inválido · `404` `no-existe` / `sin-ia` · `429` límite · `502` error de la IA.

## 🧪 Pruebas

```bash
npm test
```

Las pruebas usan bases de datos temporales y una IA falsa, así que no gastan dinero ni necesitan internet.

## 🌍 Publicarla

GitHub Pages solo sirve archivos estáticos, así que el servidor necesita un hosting de Node:

Los servidores gratuitos (como Render Free) borran sus archivos al reiniciar, por eso en producción las palabras se guardan en **Turso**, una base de datos en la nube compatible con SQLite.

### 1. Crea la base de datos en Turso
1. Entra a https://turso.tech y regístrate (puedes usar tu cuenta de GitHub).
2. Crea una base de datos llamada `cerebrito`, en la región más cercana a tu servidor (AWS US East para Render Virginia).
3. Copia su **URL** (empieza con `libsql://`) y crea un **token**.

### 2. (Opcional) Copia tus palabras locales a Turso
Pon `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` en tu `.env` y ejecuta:
```bash
npm run migrar
```

### 3. Despliega en Render
1. *New → Web Service* → conecta el repositorio. Build: `npm install` · Start: `npm start`.
2. Variables de entorno:

| Variable | Valor |
|---|---|
| `ANTHROPIC_API_KEY` | tu clave de producción |
| `TURSO_DATABASE_URL` | `libsql://cerebrito-...turso.io` |
| `TURSO_AUTH_TOKEN` | tu token de Turso |
| `MODELO_IA` | `claude-haiku-5-5` |
| `CONFIAR_PROXY` | `true` |
| `MAX_PALABRAS_NUEVAS_DIA` | `100` |
| `NODE_VERSION` | `24` |

En los logs debe aparecer `☁️ Base de datos: Turso (permanente)`.

## 🤖 Llenador automático

Para que las palabras comunes ya estén listas (y carguen al instante), un script las genera por adelantado desde `data/palabras-comunes.txt`. Salta las que ya existen, así que puedes ejecutarlo las veces que quieras.

```bash
npm run poblar -- --ver          # muestra cuántas faltan, sin gastar nada
npm run poblar                   # genera hasta 50
npm run poblar -- --limite 200   # genera hasta 200
```

Si hay 3 errores seguidos (por ejemplo, sin saldo en la API), se detiene solo.

### Cada noche con GitHub Actions
El workflow `.github/workflows/poblar.yml` lo ejecuta todos los días a las 3:00 a. m. (hora de República Dominicana). Configura en **Settings → Secrets and variables → Actions**:

- **Secrets:** `ANTHROPIC_API_KEY`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`
- **Variable (opcional):** `POBLAR_LIMITE` = cuántas palabras por noche (por defecto 100)

También puedes ejecutarlo a mano en **Actions → Poblar diccionario → Run workflow**.

> GitHub pausa los workflows programados si el repositorio pasa 60 días sin actividad.

## 🌎 Apartado de Países

Para que la información sea confiable, cada dato viene de una fuente verificable:

| Dato | Fuente |
|---|---|
| Capital, idiomas, moneda, superficie, vecinos, coordenadas | [mledoze/countries](https://github.com/mledoze/countries) (ODbL) + nombres en español de CLDR |
| Población (con el año del dato) | API del Banco Mundial, indicador `SP.POP.TOTL` |
| Resumen, geografía, historia, cultura y curiosidades | Artículo de **Wikipedia en español** de cada país (CC BY-SA 4.0), resumido con IA |
| Banderas | [flag-icons](https://github.com/lipis/flag-icons) (MIT) |
| Mapa | OpenStreetMap |

**Cómo se evita que la IA invente datos:**
1. La IA no escribe de memoria: recibe el artículo de Wikipedia y solo puede resumirlo.
2. Cada año y cada cifra del texto generado se busca en el artículo. Si un párrafo tiene una cifra que no está, se vuelve a generar; si es un elemento de una lista, se elimina.
3. Cada página muestra el enlace al artículo usado y la fecha de su versión.

Se incluyen los 193 miembros de la ONU y los 2 Estados observadores (Palestina y Ciudad del Vaticano).

### Generar los textos
```bash
npm run paises -- --ver              # cuántos faltan y costo estimado (no gasta nada)
npm run paises -- --solo DOM         # generar un país para probar
npm run paises                       # generar todos los que faltan
npm run paises -- --regenerar --solo DOM   # volver a generar uno
```
Usa el modelo Sonnet (más preciso para resumir) y genera 3 países a la vez. Si se interrumpe, al volver a ejecutarlo continúa con los que faltan. Generar los 195 cuesta alrededor de $10 USD, una sola vez.

## 💰 Control de gastos

- Cada palabra se genera **una sola vez** y luego sale gratis de la base de datos.
- `MAX_PALABRAS_NUEVAS_DIA` limita cuántas palabras nuevas se crean al día.
- Las palabras inexistentes se recuerdan 30 días para no volver a consultarlas.
- Límite de 30 búsquedas por minuto por IP.
- Configura también un límite de gasto mensual en la consola de Anthropic.

## ➕ Agregar palabras a mano

Agrégalas en `public/js/data.js` con el molde de las demás. Se cargan automáticamente cuando la base de datos está vacía.

## 🗺️ Próximos pasos

- [ ] Panel de administración para revisar y corregir las palabras generadas
- [ ] Distinguir palabras que solo cambian por la tilde (*papa* / *papá*, *te* / *té*)
- [ ] Modo oscuro
- [ ] PWA instalable y uso sin internet
- [ ] Juegos de vocabulario para niños

## 📄 Licencia

MIT

---

Hecho con 💜 por **Joshua Jimenez**
