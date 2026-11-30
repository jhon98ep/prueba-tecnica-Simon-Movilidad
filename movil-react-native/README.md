# App Movil de Monitoreo de Flotas

Aplicacion movil del sistema de monitoreo IoT para flotas vehiculares. Consume la misma API que el frontend web y agrega notificaciones push y sincronizacion offline.

## Stack

- React Native con Expo
- TypeScript
- React Navigation
- AsyncStorage
- expo-notifications
- react-native-maps
- WebSocket nativo

## Requisitos

- Node.js 18+
- Expo Go en el dispositivo, o emulador Android/iOS
- Backend en ejecucion accesible desde la red local

## Instalacion

```bash
npm install
```

## Configuracion

Edita `app.json` y ajusta `expo.extra.urlApi` con la IP local de la maquina donde corre el backend.

| Entorno | URL sugerida |
|---|---|
| Dispositivo fisico en la misma red | `http://<IP_LOCAL>:8080` |
| Emulador Android | `http://10.0.2.2:8080` |
| Simulador iOS | `http://localhost:8080` |

## Ejecucion

```bash
npx expo start
```

Escanear el codigo QR con Expo Go o presionar `a` para Android o `i` para iOS.

## Verificacion de tipos

```bash
npx tsc --noEmit
```

## Funcionalidades

- Login y registro con seleccion de rol.
- Persistencia de token y rol con AsyncStorage.
- Mapa con la ultima ubicacion de cada vehiculo.
- Listado de lecturas recientes con velocidad, combustible, temperatura y consumo.
- Alertas de combustible visibles solo para administradores.
- Notificaciones push locales cuando llega una alerta y el usuario es admin.
- Cache offline con AsyncStorage y aviso visual cuando los datos provienen del cache.

## Estructura

```
movil-react-native/
├── src/
│   ├── api/             cliente HTTP y llamadas a sensores
│   ├── contexto/        contexto de autenticacion
│   ├── hooks/           WebSocket y sensores con cache
│   ├── offline/         almacen con AsyncStorage
│   ├── notificaciones/  configuracion de push locales
│   ├── componentes/     tarjetas de lectura y alerta
│   ├── pantallas/       login y panel
│   ├── navegacion/      stack protegido
│   └── tipos/           tipos compartidos
├── App.tsx
├── app.json
└── package.json
```

## Decisiones de diseno

- **AsyncStorage en lugar de SQLite:** suficiente para cachear las ultimas 100 lecturas. SQLite se justifica si se necesitan consultas complejas offline.
- **Notificaciones locales en lugar de push remotas:** el backend no implementa registro de tokens push. Las notificaciones se disparan localmente cuando llega un evento WebSocket, lo cual cumple el requisito de notificar alertas sin infraestructura adicional.
- **Mapa con react-native-maps:** permite usar Google Maps en Android y Apple Maps en iOS sin API key adicional en desarrollo.
- **WebSocket sin autenticacion en handshake:** igual que en el frontend web, el servidor no valida el token durante el upgrade. En produccion se validaria por query string.