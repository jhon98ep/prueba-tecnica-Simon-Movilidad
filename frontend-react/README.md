# Dashboard Web de Monitoreo de Flotas

Frontend web del sistema de monitoreo IoT para flotas vehiculares. Consume la API del backend para autenticación con JWT, ingesta y consulta de datos de sensores, y actualizaciones en tiempo real por WebSocket. Incluye mapa interactivo, gráficos históricos, alertas predictivas visibles solo para administradores, caché offline con IndexedDB y enmascarado de identificadores según rol.

## Stack

- React 18
- TypeScript 5
- Vite 5
- React Router 6
- Leaflet + React Leaflet (mapa con OpenStreetMap)
- Recharts (gráficos históricos)
- idb (caché offline con IndexedDB)

## Requisitos previos

- Node.js 18 o superior
- Backend del proyecto en ejecución en `http://localhost:8080`

## Instalación

```bash
npm install
```

## Configuración

Copia el archivo de ejemplo y ajusta las URLs si es necesario:

```bash
cp .env.example .env
```

Contenido de `.env`:

```
VITE_URL_API=http://localhost:8080
VITE_URL_WS=ws://localhost:8080/ws
```

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_URL_API` | URL base de la API REST | `http://localhost:8080` |
| `VITE_URL_WS` | URL del servidor WebSocket | `ws://localhost:8080/ws` |

## Ejecución en desarrollo

```bash
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Compilación para producción

```bash
npm run build
```

Los archivos compilados se generan en `dist/`.

## Vista previa de la compilación

```bash
npm run preview
```

## Verificación de tipos

```bash
npx tsc --noEmit
```

## Estructura del proyecto

```
frontend-react/
├── src/
│   ├── api/
│   │   ├── cliente.ts          cliente HTTP con manejo de errores
│   │   └── sensores.ts         llamadas a endpoints de auth y sensores
│   ├── componentes/
│   │   ├── TarjetaLectura.tsx      tarjeta con datos de una lectura
│   │   ├── AlertaCombustible.tsx   tarjeta de alerta con severidad
│   │   ├── MapaVehiculos.tsx       mapa interactivo con Leaflet
│   │   └── GraficoHistorico.tsx    gráfico con Recharts
│   ├── hooks/
│   │   ├── useAutenticacion.tsx    contexto de auth con token y rol
│   │   ├── useSensores.ts          lecturas con fallback offline
│   │   └── useWebSocket.ts         conexión WS con reconexión
│   ├── offline/
│   │   └── almacen.ts          caché con IndexedDB
│   ├── paginas/
│   │   ├── Login.tsx           pantalla de login y registro
│   │   └── Dashboard.tsx       panel principal
│   ├── tipos/
│   │   └── index.ts            tipos compartidos
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env.example
```

## Funcionalidades

### Autenticación

La pantalla de login permite iniciar sesión o registrar un usuario nuevo. Al registrarse se puede elegir rol `admin` u `operador`. El token JWT y el rol se guardan en `localStorage` y se exponen al resto de la aplicación mediante el contexto `useAutenticacion`.

### Dashboard

El panel principal muestra:

- **Indicador de conexión** con estado en línea o sin conexión.
- **Rol del usuario** autenticado.
- **Aviso de caché** cuando los datos provienen de IndexedDB en lugar del backend.
- **Mapa interactivo** con la última ubicación conocida de cada vehículo.
- **Gráfico histórico** de velocidad, combustible y temperatura.
- **Alertas críticas** visibles solo para usuarios con rol `admin`.
- **Listado de lecturas recientes** con velocidad, combustible, temperatura, consumo y ubicación.

### Mapa

Implementado con Leaflet y mosaicos de OpenStreetMap. Cada vehículo aparece con un marcador en su última ubicación conocida. Al hacer clic en un marcador se muestra un popup con velocidad, combustible y temperatura.

### Gráficos históricos

Implementados con Recharts. Se dibujan tres series sobre las últimas lecturas:

- Velocidad en km/h (azul)
- Combustible en litros (verde)
- Temperatura en grados Celsius (naranja)

### Alertas predictivas

El backend emite alertas cuando la autonomía calculada es menor a 1 hora. El frontend las recibe por WebSocket y las muestra **solo si el rol es `admin`**. Las alertas se clasifican por severidad:

- **Crítica:** autonomía menor a 30 minutos.
- **Alta:** autonomía entre 30 y 60 minutos.

### Enmascarado de identificadores

El backend enmascara el `vehiculoId` para usuarios con rol distinto de `admin`. El frontend simplemente muestra lo que recibe. Un operador verá identificadores como `DEV-ABC-****XC54`, mientras que un administrador verá el identificador real.

### Caché offline

Implementado con IndexedDB a través de la librería `idb`. Cada vez que se obtienen lecturas del backend, se guardan en el navegador. Si el backend no responde, la aplicación carga las últimas lecturas guardadas y muestra un aviso. Cuando la conexión se recupera, se recargan datos frescos automáticamente.

### Tiempo real

La conexión WebSocket se establece al montar el hook `useSensores`. Si la conexión se pierde, se intenta reconectar cada 2 segundos. Los eventos soportados son:

- `nueva_lectura`: agrega la lectura al inicio de la lista.
- `alerta_combustible`: agrega la alerta al listado (visible solo para admin).

## Flujo de autenticación

1. El usuario ingresa correo y contraseña en la pantalla de login.
2. El frontend llama a `POST /auth/login` o `POST /auth/registro`.
3. El backend responde con `{ token, rol }`.
4. El contexto guarda ambos valores en `localStorage`.
5. Las peticiones a `/sensores` incluyen el header `Authorization: Bearer <token>`.
6. La UI consulta `rol` para decidir si muestra alertas.

## Comportamiento offline

1. Al cargar el dashboard, se intenta obtener lecturas del backend.
2. Si la petición tiene éxito, se guardan en IndexedDB y se muestran.
3. Si la petición falla, se leen las lecturas de IndexedDB y se marca `usandoCache: true`.
4. El dashboard muestra un aviso cuando los datos provienen de caché.
5. Al recuperar la conexión, el hook `useSensores` vuelve a consultar el backend.

Las alertas no se persisten en caché porque dependen del estado del backend. Solo las lecturas se cachean.

## Simulación de tráfico

Para ver el dashboard funcionando con datos, ejecuta el script de simulación del backend descrito en su README, o manualmente:

```bash
TOKEN="<token de login>"

curl -X POST http://localhost:8080/sensores \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vehiculoId": "ABC-1234-XC54",
    "latitud": -12.0464,
    "longitud": -77.0428,
    "velocidad": 45.5,
    "combustible": 0.5,
    "temperatura": 72.3,
    "consumoPromedio": 1.2
  }'
```

Con `combustible=0.5` y `consumoPromedio=1.2`, la autonomía es aproximadamente 0.42 horas. Si el usuario es admin, verá la alerta crítica aparecer en tiempo real. Si es operador, no la verá y el identificador llegará enmascarado.

## Verificación de flujo completo

1. Inicia el backend.
2. Inicia el frontend con `npm run dev`.
3. Abre `http://localhost:5173`.
4. Registra un usuario con rol `admin`.
5. Verifica que `localStorage` contiene `token_vehiculos` y `rol_vehiculos`.
6. Envía una lectura con combustible bajo usando `curl`.
7. Comprueba que la alerta aparece en el panel.
8. Cierra sesión y registra un usuario con rol `operador`.
9. Envía otra lectura con combustible bajo.
10. Comprueba que la alerta no aparece y que el identificador llega enmascarado.
11. Detén el backend y recarga la página. Verifica que las lecturas siguen visibles con el aviso de caché.

## Decisiones de diseño

- **Caché con IndexedDB en lugar de localStorage:** IndexedDB permite almacenar objetos estructurados y filtrar por índice, lo cual es más eficiente para listas de lecturas. localStorage solo almacena strings y bloquea el hilo principal.
- **Leaflet en lugar de Google Maps:** Leaflet no requiere API key y usa OpenStreetMap, lo cual facilita la ejecución local sin configuración adicional.
- **Recharts en lugar de librerías más pesadas:** Recharts es declarativo, ligero y suficiente para tres series temporales.
- **Rol en `localStorage` junto al token:** el rol se guarda separado para evitar decodificar el JWT en el cliente. En producción convendría decodificarlo del token para evitar inconsistencias si el rol cambia en el servidor.
- **WebSocket sin autenticación en el handshake:** el servidor no valida el token en la conexión WebSocket. Los eventos llegan a cualquier cliente conectado. En producción se validaría mediante token en query string.
- **Reconexión automática cada 2 segundos:** suficiente para desarrollo. En producción convendría backoff exponencial con jitter.