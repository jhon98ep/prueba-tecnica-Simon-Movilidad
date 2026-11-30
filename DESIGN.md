# Decisiones de Diseño y Arquitectura

Este documento detalla las decisiones técnicas, la elección del stack y los trade-offs asumidos durante el desarrollo del sistema de monitoreo IoT para flotas vehiculares.

## 1. Elección del Stack

- **Backend (Go):** Se eligió Go por su alto rendimiento en concurrencia, fundamental para manejar múltiples conexiones WebSocket simultáneas y peticiones HTTP sin bloquear hilos. Además, su sistema de tipado estático y su manejo nativo de la criptografía (`crypto/hmac`) facilitaron la implementación del JWT manual.
- **Base de Datos (PostgreSQL):** Se seleccionó PostgreSQL por su robustez, soporte para tipos de datos geográficos (aunque en esta iteración se usaron coordenadas simples) y su capacidad para manejar índices compuestos eficientemente (ej. búsquedas por `vehiculo_id` y fecha).
- **Frontend Web (React + Vite):** React permite una actualización eficiente de la UI en tiempo real mediante estados. Vite se eligió sobre Create React App por su velocidad de compilación y su manejo nativo de variables de entorno. Para los mapas se usó **Leaflet** (con OpenStreetMap) en lugar de Google Maps para evitar la necesidad de API keys en la evaluación, facilitando la ejecución local. Para los gráficos, **Recharts** ofreció el balance perfecto entre ligereza y capacidad de renderizar series temporales.
- **App Móvil (React Native + Expo):** Expo aceleró la configuración del entorno y las notificaciones push locales. Se usó **AsyncStorage** para el caché offline por ser suficiente para volúmenes de datos pequeños, y **react-native-maps** para mantener consistencia con el mapa web.

## 2. Arquitectura del Repositorio

Se optó por una arquitectura de **monorepo**. Centralizar el backend, frontend web, app móvil y scripts de simulación en un solo repositorio facilita la evaluación, permite compartir contratos de datos y simplifica el despliegue local mediante un único `SETUP.md`. En un entorno de producción a gran escala, se evaluaría migrar a gestores como Nx o Turborepo.

## 3. Trade-offs Técnicos Asumidos

### 3.1. Autenticación JWT Manual y Asignación de Roles
- **Decisión:** El JWT se firma con HS256 usando criptografía nativa de Go, sin librerías externas (como `golang-jwt`), tal como exigía el requisito. La comparación de firmas usa `hmac.Equal` para evitar ataques de tiempo.
- **Trade-off:** El registro de usuarios acepta el rol solicitado (`admin` u `operador`) sin un flujo de invitación. En un entorno real, un usuario no debería poder autoasignarse como administrador; se requeriría un flujo de invitación firmado o una clave secreta de registro para el rol `admin`.

### 3.2. Enmascarado de IDs en WebSockets
- **Decisión:** El backend enmascara los IDs de los vehículos (`DEV-****-XC54`) para usuarios no administradores en las respuestas HTTP.
- **Trade-off (WebSockets):** El servidor WebSocket actual no autentica el handshake (no lee el token en la conexión). Por ende, cuando el backend difunde un evento `nueva_lectura` en tiempo real, lo envía con el ID real a todos los clientes. Para evitar fugas de información, el **frontend aplica una capa de enmascarado** a los eventos entrantes si el usuario no es `admin`. En producción, el Hub de WebSockets debería mapear cada conexión a un usuario y difundir datos personalizados (ID real solo a admins, ID enmascarado a operadores).

### 3.3. Estrategia Offline
- **Decisión:** El frontend web utiliza **IndexedDB** y la app móvil utiliza **AsyncStorage** para persistir las últimas 100 lecturas. Si el backend falla, la UI recupera estos datos y muestra un aviso visual.
- **Trade-off:** Las alertas predictivas en tiempo real **no se cachean** porque son eventos efímeros de estado. Si un usuario entra en modo offline, verá el histórico de lecturas, pero no las alertas que ocurrieron mientras no tenía red. Persistir las alertas requeriría una tabla adicional en la base de datos y un endpoint de historial (trabajo futuro).

### 3.4. Notificaciones Push en Móvil
- **Decisión:** Se implementaron notificaciones **locales** con `expo-notifications`. Cuando el WebSocket recibe una alerta, se dispara la notificación en el sistema operativo.
- **Trade-off:** No se implementaron notificaciones **push remotas** (servidor a móvil) mediante Firebase (FCM) o APNs. Implementar push remotos requiere registrar el token del dispositivo en el backend y una infraestructura externa que excede el alcance de la prueba y el límite de 72 horas.

## 4. Concurrencia en el Backend

- **Hub de WebSockets:** Se implementó un patrón Hub con un `sync.RWMutex` para proteger el mapa de clientes conectados. Las escrituras a cada conexión están protegidas por un mutex individual (`sync.Mutex` dentro de la estructura `Cliente`) para evitar bloqueos globales al difundir eventos a múltiples clientes simultáneamente.

## 5. Trabajo Futuro (Si se llevara a Producción)
1. Implementar un centro de notificaciones con historial persistente en base de datos.
2. Autenticar el handshake de WebSockets usando un token en el query string y crear salas de conexión según el rol.
3. Añadir refresh tokens para la sesión JWT y reducir su tiempo de expiración.
4. Migrar el caché offline de AsyncStorage a SQLite en la app móvil para permitir consultas más complejas sin red.