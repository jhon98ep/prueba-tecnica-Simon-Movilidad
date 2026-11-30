# Guía de Despliegue Local (SETUP)

Este documento detalla los pasos necesarios para ejecutar el sistema completo (Backend, Frontend Web y App Móvil) en un entorno local, así como la configuración de los datos de prueba.

## Requisitos Previos

- Go 1.22 o superior instalado.
- Node.js 18 o superior instalado.
- PostgreSQL 14 o superior en ejecución.
- Git instalado.

## 1. Base de Datos

Abre una terminal y crea la base de datos (las tablas se crean automáticamente al iniciar el backend):

```bash
createdb -U postgres vehiculos
```

*Nota: Revisar de que el usuario `postgres` tenga la contraseña correcta y que el servicio esté corriendo en el puerto `5432`.*

## 2. Backend (Go)

Abre una nueva terminal y ejecuta:

```bash
cd backend-go
cp .env.example .env
```

Edita el archivo `.env` y asegúrate de que la cadena de conexión tenga tu contraseña real de PostgreSQL:

```env
CADENA_BD=postgres://postgres:TU_CONTRASENA@localhost:5432/vehiculos?sslmode=disable
```

Instala las dependencias y arranca el servidor:

```bash
go mod download
go run cmd/api/main.go
```

El servidor estará escuchando en `http://localhost:8080`. Deja esta terminal abierta.

## 3. Script de Simulación de Datos (Obligatorio)

Para que el dashboard no esté vacío y puedas probar los roles y las alertas, el proyecto incluye un script que crea los usuarios y genera datos históricos y en tiempo real.

Abre una **nueva terminal** en la raíz del backend y ejecuta:

```powershell
powershell -ExecutionPolicy Bypass -File .\simular-datos.ps1
```

**¿Qué hace este script?**
1. Crea el usuario administrador (`admin@demo.com`) y el operador (`operador@demo.com`).
2. Inyecta 20 lecturas históricas para 3 vehículos ubicados en Bogotá, Colombia.
3. Ejecuta un bucle controlado que envía 20 lecturas más en tiempo real para simular el movimiento, terminando automáticamente.

Al finalizar, verás el mensaje: `Simulacion finalizada exitosamente.`

## 4. Frontend Web (React)

Abre una **nueva terminal** y ejecuta:

```bash
cd frontend-react
npm install
cp .env.example .env
npm run dev
```

Abre tu navegador en `http://localhost:5173`.

### Credenciales de Prueba

Una vez que el script de simulación haya finalizado, puedes ingresar con:

| Rol | Correo | Contraseña | Comportamiento |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@demo.com` | `admin123` | Ve las alertas de combustible y los IDs de vehículos reales. |
| **Operador** | `operador@demo.com` | `operador123` | **No** ve las alertas y los IDs se muestran enmascarados (ej. `DEV-WGY-****-123`). |

## 5. App Móvil (React Native)

1. Abre `movil-react-native/app.json` y en la sección `expo.extra.urlApi`, coloca la IP local de tu computadora (por ejemplo, `http://192.168.1.10:8080`). 
   - *Para emuladores de Android, usa `http://10.0.2.2:8080`.*
2. Abre una nueva terminal y ejecuta:

```bash
cd movil-react-native
npm install
npx expo start
```

Escanea el código QR con la aplicación **Expo Go** en tu teléfono (asegúrate de estar en la misma red Wi-Fi) o presiona `a` para abrir el emulador de Android.

## Verificación Rápida

- [ ] El backend responde en `http://localhost:8080`.
- [ ] Puedes hacer login en el frontend web sin errores.
- [ ] El dashboard muestra el mapa centrado en Colombia, gráficos con datos y alertas rojas (si eres admin).
- [ ] Al detener el backend (Ctrl+C) y recargar el frontend, la aplicación muestra un aviso de caché offline.