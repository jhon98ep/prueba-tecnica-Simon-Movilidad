# API de Monitoreo de Flotas Vehiculares

Backend del sistema de monitoreo IoT para flotas vehiculares. Expone una API REST para ingesta y consulta de datos de sensores, autenticación mediante JWT firmado manualmente, cálculo predictivo de autonomía de combustible y difusión de eventos en tiempo real por WebSocket.

## Stack

- Go 1.22
- PostgreSQL 14+
- gorilla/websocket para WebSocket
- lib/pq para PostgreSQL
- golang.org/x/crypto/bcrypt para hash de contraseñas
- joho/godotenv para variables de entorno

## Requisitos previos

- Go 1.22 o superior instalado
- PostgreSQL en ejecución
- Una base de datos creada (por defecto `vehiculos`)

## Crear la base de datos

```bash
createdb vehiculos
```

O desde `psql`:

```sql
CREATE DATABASE vehiculos;
```

Las tablas se crean automáticamente al iniciar el servidor.

## Variables de entorno

Copia el archivo de ejemplo y ajusta los valores:

```bash
cp .env.example .env
```

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `PUERTO_SERVIDOR` | Puerto donde escucha la API | `:8080` |
| `CADENA_BD` | Cadena de conexión a PostgreSQL | `postgres://postgres:postgres@localhost:5432/vehiculos?sslmode=disable` |
| `CLAVE_SECRETA` | Clave para firmar los JWT | `clave-super-secreta-cambiar` |

## Instalación

```bash
go mod download
```

## Ejecución

```bash
go run cmd/api/main.go
```

El servidor queda escuchando en `http://localhost:8080`.

## Compilación

```bash
go build -o bin/api cmd/api/main.go
./bin/api
```

## Tests

```bash
go test ./... -v
```

Cubre:

- Cálculo de autonomía de combustible
- Disparo de alerta predictiva con umbral de 1 hora
- Generación y validación de JWT (firma, expiración, clave incorrecta)
- Enmascarado de identificadores de vehículo

## Endpoints

### Autenticación

#### `POST /auth/registro`

Registra un usuario nuevo y devuelve un token JWT.

Cuerpo:

```json
{
  "correo": "usuario@ejemplo.com",
  "contrasena": "minimo6caracteres",
  "rol": "admin"
}
```

El campo `rol` acepta `"admin"` u `"operador"`. Si se omite o es inválido, se asigna `"operador"`.

Respuesta `201 Created`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "rol": "admin"
}
```

Errores:

- `400` datos inválidos
- `409` correo ya registrado

#### `POST /auth/login`

Autentica un usuario existente y devuelve un token JWT.

Cuerpo:

```json
{
  "correo": "usuario@ejemplo.com",
  "contrasena": "minimo6caracteres"
}
```

Respuesta `200 OK`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "rol": "admin"
}
```

Errores:

- `401` credenciales inválidas

### Sensores

Todos los endpoints de sensores requieren el encabezado:

```
Authorization: Bearer <token>
```

#### `POST /sensores`

Registra una lectura de sensor. Emite la lectura por WebSocket y, si la autonomía calculada es menor a 1 hora, emite además una alerta.

Cuerpo:

```json
{
  "vehiculoId": "ABC-1234-XC54",
  "latitud": -12.0464,
  "longitud": -77.0428,
  "velocidad": 45.5,
  "combustible": 8.5,
  "temperatura": 72.3,
  "consumoPromedio": 2.0
}
```

Respuesta `201 Created`:

```json
{
  "id": 42,
  "vehiculoId": "ABC-1234-XC54",
  "latitud": -12.0464,
  "longitud": -77.0428,
  "velocidad": 45.5,
  "combustible": 8.5,
  "temperatura": 72.3,
  "consumoPromedio": 2.0,
  "creadoEn": "2025-11-28T14:32:11Z"
}
```

Errores:

- `400` cuerpo inválido o `vehiculoId` vacío
- `401` token ausente o inválido
- `500` error de persistencia

#### `GET /sensores`

Lista las últimas 100 lecturas, opcionalmente filtradas por vehículo.

Parámetros de consulta:

| Parámetro | Requerido | Descripción |
|---|---|---|
| `vehiculoId` | No | Filtra por identificador de vehículo |

Respuesta `200 OK`:

```json
[
  {
    "id": 42,
    "vehiculoId": "DEV-ABC-****XC54",
    "latitud": -12.0464,
    "longitud": -77.0428,
    "velocidad": 45.5,
    "combustible": 8.5,
    "temperatura": 72.3,
    "consumoPromedio": 2.0,
    "creadoEn": "2025-11-28T14:32:11Z"
  }
]
```

Si el usuario autenticado no tiene rol `admin`, el campo `vehiculoId` se devuelve enmascarado con el formato `DEV-<prefijo>****<sufijo>`.

### WebSocket

#### `GET /ws`

Establece una conexión WebSocket. El servidor difunde dos tipos de evento.

`nueva_lectura` se emite cada vez que se ingesta una lectura:

```json
{
  "tipo": "nueva_lectura",
  "payload": {
    "id": 42,
    "vehiculoId": "ABC-1234-XC54",
    "latitud": -12.0464,
    "longitud": -77.0428,
    "velocidad": 45.5,
    "combustible": 8.5,
    "temperatura": 72.3,
    "consumoPromedio": 2.0,
    "creadoEn": "2025-11-28T14:32:11Z"
  }
}
```

`alerta_combustible` se emite cuando la autonomía calculada es menor a 1 hora:

```json
{
  "tipo": "alerta_combustible",
  "payload": {
    "vehiculoId": "ABC-1234-XC54",
    "nivelCombustible": 1.5,
    "horasAutonomia": 0.75,
    "mensaje": "El nivel de combustible es critico, menos de 1 hora de autonomia"
  }
}
```

## Lógica predictiva de combustible

La autonomía se calcula como:

```
horasAutonomia = combustible / consumoPromedio
```

Si `consumoPromedio` es cero o negativo, la autonomía se considera `0`.

Se emite alerta cuando `horasAutonomia < 1.0`. El umbral está definido en `internal/services/prediccion.go` como constante `UmbralHorasAutonomia`.

## Autenticación JWT

El token se firma con HS256 usando la clave de la variable `CLAVE_SECRETA`. La implementación es manual, sin librerías externas de JWT:

- Codificación base64url de cabecera y payload
- Firma con `crypto/hmac` y `crypto/sha256`
- Verificación con `hmac.Equal` para evitar timing attacks

El token expira a las 24 horas de su emisión y contiene los reclamos `sub` (ID de usuario), `correo`, `rol`, `iat` y `exp`.

## Enmascarado de identificadores

Los usuarios con rol distinto de `admin` reciben el `vehiculoId` enmascarado en el endpoint `GET /sensores`. La función `EnmascararIDVehiculo` conserva los primeros cuatro y últimos cuatro caracteres:

```
ABC-1234-XC54  ->  DEV-ABC-****XC54
```

## Estructura del proyecto

```
backend-go/
├── cmd/
│   └── api/
│       └── main.go              punto de entrada y wiring
├── internal/
│   ├── auth/                    JWT manual y middleware
│   ├── config/                  carga de variables de entorno
│   ├── database/                conexión y esquema
│   ├── handlers/                manejadores HTTP
│   ├── models/                  estructuras de dominio
│   ├── services/                lógica de predicción y enmascarado
│   └── websocket/               hub y manejo de conexiones
├── go.mod
├── go.sum
└── .env.example
```

## Ejemplos de uso

### Registrar un administrador

```bash
curl -X POST http://localhost:8080/auth/registro \
  -H "Content-Type: application/json" \
  -d '{"correo":"admin@demo.com","contrasena":"admin123","rol":"admin"}'
```

### Iniciar sesión

```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"admin@demo.com","contrasena":"admin123"}'
```

### Ingestar una lectura con alerta

```bash
TOKEN="<token obtenido del login>"

curl -X POST http://localhost:8080/sensores \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vehiculoId": "ABC-1234-XC54",
    "latitud": -12.0464,
    "longitud": -77.0428,
    "velocidad": 30.0,
    "combustible": 0.5,
    "temperatura": 78.1,
    "consumoPromedio": 1.2
  }'
```

Con `combustible=0.5` y `consumoPromedio=1.2`, la autonomía es de aproximadamente `0.42` horas, lo que dispara la alerta y la difunde por WebSocket.

### Consultar lecturas

```bash
curl http://localhost:8080/sensores \
  -H "Authorization: Bearer $TOKEN"
```

### Suscribirse por WebSocket

```bash
websocat ws://localhost:8080/ws
```

O desde JavaScript en la consola del navegador:

```javascript
const ws = new WebSocket('ws://localhost:8080/ws');
ws.onmessage = (e) => console.log(JSON.parse(e.data));
```

## Simulación de sensores

Script rápido para generar lecturas cada 5 segundos:

```bash
while true; do
  curl -s -X POST http://localhost:8080/sensores \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"vehiculoId\": \"ABC-1234-XC54\",
      \"latitud\": $(awk -v min=-12.10 -v max=-12.00 'BEGIN{srand(); print min+rand()*(max-min)}'),
      \"longitud\": $(awk -v min=-77.10 -v max=-77.00 'BEGIN{srand(); print min+rand()*(max-min)}'),
      \"velocidad\": $(awk -v min=0 -v max=90 'BEGIN{srand(); print min+rand()*(max-min)}'),
      \"combustible\": $(awk -v min=0.3 -v max=20 'BEGIN{srand(); print min+rand()*(max-min)}'),
      \"temperatura\": $(awk -v min=60 -v max=95 'BEGIN{srand(); print min+rand()*(max-min)}'),
      \"consumoPromedio\": 2.0
    }" > /dev/null
  sleep 5
done
```

## Decisiones de diseño

- JWT manual: se implementó con `crypto/hmac` y `crypto/sha256` para cumplir el requisito de no usar librerías externas de validación. La comparación de firmas usa `hmac.Equal` para evitar timing attacks.
- Roles sin validación de invitación: el registro acepta el rol solicitado. En producción se requeriría un flujo de invitación firmado por un administrador existente.
- Enmascarado en backend: los usuarios no administradores reciben el identificador enmascarado desde el servidor, no desde el cliente. Esto evita que el identificador real viaje por la red a quien no debe verlo.
- WebSocket sin autenticación: el handshake WebSocket no valida el token para simplificar la integración con navegadores, donde enviar el header `Authorization` durante el upgrade no es directo. En producción se validaría mediante un token en query string o cookie.
- Hub con mutex: cada escritura a la conexión está protegida por un mutex independiente por cliente para permitir difusión concurrente sin bloqueos globales.