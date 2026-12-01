# StayManager — Backend (API)

API REST de **StayManager**, una aplicación para gestionar alojamientos y reservas. Es el backend del trabajo integrador final de la materia Full-Stack.

Permite registrarse, verificar la cuenta por email, iniciar sesión con JWT y administrar **categorías**, **propiedades** y **reservas**.

- **API desplegada:** https://staymanager-api.onrender.com/api (prueba rápida: [`/api/health`](https://staymanager-api.onrender.com/api/health))
- **Aplicación web:** https://staymanager-gc2j.onrender.com
- **Repositorio del frontend:** https://github.com/futurarmarketing-commits/tp_final_staymanager-frontend

> El backend está en el plan gratuito de Render, que suspende el servicio cuando no recibe tráfico. La primera petición después de un rato puede tardar alrededor de un minuto.

## Tecnologías

- Node.js + Express 5
- MongoDB Atlas + Mongoose
- bcrypt (hash de contraseñas)
- jsonwebtoken (autenticación con JWT)
- nodemailer (email de verificación)
- dotenv y cors

## Arquitectura

El proyecto usa una arquitectura en capas. Cada petición recorre este camino:

```
route → middlewares (auth / validación) → controller → service → repository → model
```

```
server.js                 Arranque: valida variables de entorno, conecta a MongoDB y levanta el servidor
src/
  app.js                  Configuración de Express: CORS, JSON, rutas y manejo de errores
  config/
    db.js                 Conexión a MongoDB
    mailer.js             Transporte SMTP de nodemailer
  routes/                 Definen los endpoints y qué middlewares usa cada uno
  controllers/            Leen la request y arman la response (sin lógica de negocio)
  services/               Lógica de negocio, reglas y permisos
  repositories/           Acceso a la base de datos (únicas capas que usan los modelos)
  models/                 Esquemas de Mongoose: User, Category, Property, Reservation
  middlewares/
    authMiddleware.js     Verifica el JWT (Bearer token)
    validate.js           Aplica un validador al body y responde 400 si hay errores
    errorHandler.js       Manejo centralizado de errores
    notFound.js           Respuesta 404 para rutas inexistentes
  validators/             Reglas de validación de cada entidad
  utils/AppError.js       Error con código HTTP que lanzan los services
```

Los controllers no usan `try/catch`: en Express 5, si una función `async` lanza un error, este llega automáticamente al `errorHandler`.

## Modelo de datos

| Entidad | Campos | Relaciones |
| --- | --- | --- |
| **User** | name, email, password (hash), isVerified, verificationToken, verificationTokenExpires | Un usuario puede tener muchas propiedades y reservas |
| **Category** | name (único), description | Una categoría tiene muchas propiedades |
| **Property** | title, description, address, pricePerNight, capacity, imageUrl (opcional), category, owner | `category` → Category, `owner` → User |
| **Reservation** | property, user, checkIn, checkOut, guests, status (`confirmed` / `cancelled`) | `property` → Property, `user` → User |

Las relaciones usan referencias (`ObjectId` + `ref`) y se resuelven con `populate`. Del dueño de una propiedad y del autor de una reserva solo se devuelve el nombre.

## Instalación y ejecución local

Requisitos: Node.js 20 o superior y una base de MongoDB (por ejemplo, un cluster gratuito de MongoDB Atlas).

```bash
npm install
cp .env.example .env     # y completar los valores
npm run dev              # desarrollo, se reinicia al guardar cambios
npm start                # producción
```

Si falta alguna variable obligatoria, el servidor no arranca e informa cuáles faltan.

## Variables de entorno

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `PORT` | Puerto del servidor | `3000` |
| `MONGODB_URI` | Cadena de conexión de MongoDB, con el nombre de la base | `mongodb+srv://usuario:password@cluster.xxxxx.mongodb.net/staymanager` |
| `JWT_SECRET` | Clave para firmar los JWT (texto largo y aleatorio) | — |
| `JWT_EXPIRES_IN` | Duración del token | `1d` |
| `CORS_ORIGIN` | URL(s) del frontend habilitadas, separadas por coma | `http://localhost:5173,https://mi-front.vercel.app` |
| `FRONTEND_URL` | URL del frontend que se usa en el enlace de verificación | `http://localhost:5173` |
| `EMAIL_HOST` | Servidor SMTP | `smtp-relay.brevo.com` |
| `EMAIL_PORT` | Puerto SMTP (con `465` se usa conexión segura directa) | `2525` |
| `EMAIL_USER` | Usuario SMTP | — |
| `EMAIL_PASS` | Contraseña o clave SMTP | — |
| `EMAIL_FROM` | Remitente de los emails | `StayManager <tu_email@ejemplo.com>` |

Para generar un `JWT_SECRET` aleatorio:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Configuración del email

Cualquier servidor SMTP funciona. Dos opciones:

- **Gmail** (sirve para probar en local): `smtp.gmail.com`, puerto `465`, tu email como usuario y una [contraseña de aplicación](https://support.google.com/accounts/answer/185833) como `EMAIL_PASS`. Requiere tener activada la verificación en dos pasos.
- **Brevo** (recomendado para el despliegue): `smtp-relay.brevo.com`, puerto `2525`, con el usuario y la clave SMTP que da Brevo. El remitente tiene que estar validado en Brevo.

> Render, en su plan gratuito, bloquea las conexiones salientes a los puertos SMTP 25, 465 y 587. Por eso, en producción se usa el puerto 2525.

## Autenticación

1. `POST /api/auth/register` crea el usuario con la contraseña hasheada (bcrypt) y envía un email con un enlace de activación que vence en 24 horas. En la base se guarda el **hash** del token, no el token.
2. El enlace apunta al frontend (`/verify/:token`), que llama a `GET /api/auth/verify/:token`. El token se puede usar una sola vez.
3. `POST /api/auth/login` solo funciona con cuentas verificadas y devuelve un JWT con expiración.
4. Las rutas protegidas esperan el header `Authorization: Bearer <token>`.

Si alguien se registra con un email que existe pero nunca se verificó (por ejemplo, porque venció el enlace), se actualizan sus datos y se envía un enlace nuevo.

**Autorización:** además de estar autenticado, solo el dueño puede editar o eliminar una propiedad, y solo quien hizo una reserva puede modificarla, cancelarla o eliminarla.

## Endpoints

URL base: `/api`. 🔒 = requiere `Authorization: Bearer <token>`.

Todas las respuestas son JSON. Los errores tienen la forma `{ "message": "..." }`; los de validación además incluyen `errors` con el detalle:

```json
{ "message": "Datos inválidos", "errors": ["El email no es válido"] }
```

### Estado

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/health` | Comprueba que la API responde |

### Autenticación — `/api/auth`

| Método | Ruta | Auth | Descripción | Respuesta OK |
| --- | --- | --- | --- | --- |
| POST | `/register` | | Registra un usuario y envía el email de verificación | 201 `{ message }` |
| GET | `/verify/:token` | | Activa la cuenta | 200 `{ message }` |
| POST | `/login` | | Inicia sesión | 200 `{ token, user }` |
| GET | `/me` | 🔒 | Datos del usuario logueado | 200 `{ user }` |

Body de `register`:

```json
{ "name": "Ana Gómez", "email": "ana@ejemplo.com", "password": "secreto123" }
```

Body de `login`:

```json
{ "email": "ana@ejemplo.com", "password": "secreto123" }
```

Respuesta de `login`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "665f...", "name": "Ana Gómez", "email": "ana@ejemplo.com" }
}
```

Errores posibles: `400` datos inválidos o enlace inválido/vencido, `401` credenciales incorrectas, `403` cuenta sin verificar, `409` email ya registrado, `502` no se pudo enviar el email.

### Categorías — `/api/categories`

| Método | Ruta | Auth | Descripción | Respuesta OK |
| --- | --- | --- | --- | --- |
| GET | `/` | | Lista todas las categorías | 200 `[categoría]` |
| GET | `/:id` | | Detalle con sus propiedades | 200 `{ ...categoría, properties: [...] }` |
| POST | `/` | 🔒 | Crea una categoría | 201 `categoría` |
| PUT | `/:id` | 🔒 | Edita una categoría | 200 `categoría` |
| DELETE | `/:id` | 🔒 | Elimina una categoría | 200 `{ message }` |

Body:

```json
{ "name": "Cabaña", "description": "Casas de madera en entornos naturales" }
```

Reglas: `name` es obligatorio (2 a 50 caracteres) y único; `description` es opcional (máximo 300). No se puede eliminar una categoría que tenga propiedades (`409`).

### Propiedades — `/api/properties`

| Método | Ruta | Auth | Descripción | Respuesta OK |
| --- | --- | --- | --- | --- |
| GET | `/` | | Lista todas las propiedades | 200 `[propiedad]` |
| GET | `/mine` | 🔒 | Propiedades del usuario logueado | 200 `[propiedad]` |
| GET | `/:id` | | Detalle de una propiedad | 200 `propiedad` |
| POST | `/` | 🔒 | Publica una propiedad | 201 `propiedad` |
| PUT | `/:id` | 🔒 dueño | Edita una propiedad | 200 `propiedad` |
| DELETE | `/:id` | 🔒 dueño | Elimina la propiedad y sus reservas | 200 `{ message }` |

Body:

```json
{
  "title": "Cabaña del Lago",
  "description": "Cabaña para 4 personas con vista al lago.",
  "address": "Villa La Angostura, Neuquén",
  "pricePerNight": 85000,
  "capacity": 4,
  "imageUrl": "https://ejemplo.com/foto-cabana.jpg",
  "category": "ID_DE_LA_CATEGORIA"
}
```

Las propiedades se devuelven con `category` (`_id`, `name`) y `owner` (`_id`, `name`) poblados. El dueño se toma del token, nunca del body.

Reglas: título de 3 a 100 caracteres, descripción obligatoria (máximo 1000), dirección obligatoria, precio mayor a 0, capacidad entera mayor a 0 y una categoría existente. `imageUrl` es opcional; si se envía, tiene que ser una URL que empiece con `http://` o `https://` (se guarda la dirección de la imagen, no el archivo). Si otro usuario intenta editar o eliminar, responde `403`.

### Reservas — `/api/reservations` (todas 🔒)

| Método | Ruta | Descripción | Respuesta OK |
| --- | --- | --- | --- |
| GET | `/mine` | Reservas hechas por el usuario | 200 `[reserva]` |
| GET | `/my-properties` | Reservas recibidas en las propiedades del usuario | 200 `[reserva]` |
| GET | `/:id` | Detalle (solo para quien reservó o el dueño de la propiedad) | 200 `reserva` |
| POST | `/` | Crea una reserva | 201 `reserva` |
| PUT | `/:id` | Cambia fechas o huéspedes (solo quien reservó) | 200 `reserva` |
| PATCH | `/:id/cancel` | Cancela la reserva (solo quien reservó) | 200 `reserva` |
| DELETE | `/:id` | Elimina la reserva (solo quien reservó) | 200 `{ message }` |

Body de `POST` (en `PUT` se envían los mismos campos, sin `property`):

```json
{ "property": "ID_DE_LA_PROPIEDAD", "checkIn": "2026-12-20", "checkOut": "2026-12-23", "guests": 2 }
```

Reglas de negocio:

- Las fechas usan el formato `AAAA-MM-DD`; la salida tiene que ser posterior a la entrada y la entrada no puede ser anterior a hoy.
- La cantidad de huéspedes no puede superar la capacidad de la propiedad.
- No se puede reservar una propiedad propia.
- No se puede reservar en fechas que se superpongan con otra reserva confirmada de la misma propiedad (`409`). El día de salida de una reserva puede ser el de entrada de otra.
- Las reservas canceladas no ocupan fechas y ya no se pueden modificar.

### Códigos de error

| Código | Cuándo |
| --- | --- |
| 400 | Datos inválidos, JSON mal formado o ID con formato incorrecto |
| 401 | Falta el token, es inválido o expiró; credenciales incorrectas |
| 403 | Cuenta sin verificar o acción sobre un recurso de otro usuario |
| 404 | Recurso o ruta inexistente |
| 409 | Datos duplicados, fechas ocupadas o categoría con propiedades |
| 500 | Error inesperado (el detalle solo se muestra en la consola del servidor) |

## Postman

La colección está en `docs/StayManager.postman_collection.json`.

1. Importala en Postman y, en las variables de la colección, revisá que `baseUrl` apunte a la API: `http://localhost:3000/api` en local o `https://staymanager-api.onrender.com/api` para la versión desplegada.
2. Ejecutá **Login**: el token se guarda solo en la variable `token` y se usa en todas las rutas protegidas.
3. Al crear una categoría, una propiedad o una reserva, su ID se guarda en `categoryId`, `propertyId` o `reservationId` para usarlo en los demás requests.

Para verificar una cuenta, copiá el token del enlace que llega por email en la variable `verificationToken`.

## Despliegue

La API está desplegada en [Render](https://render.com) como **Web Service** (plan Free):

1. Crear un **Web Service** a partir de este repositorio.
2. Build command: `npm install`. Start command: `npm start`.
3. Cargar todas las variables de entorno de la tabla anterior. En `CORS_ORIGIN` y `FRONTEND_URL` va la URL del frontend desplegado.
4. En MongoDB Atlas, en **Network Access**, permitir conexiones desde cualquier IP (`0.0.0.0/0`), porque el servicio no tiene una IP fija.

En el plan gratuito, el servicio se suspende cuando no recibe tráfico, así que la primera petición después de un rato puede tardar alrededor de un minuto.

Como el servicio se creó a partir de la URL pública del repositorio, los cambios nuevos no se despliegan solos: hay que usar **Manual Deploy → Deploy latest commit** en Render.
