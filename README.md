# Sistema de Monitoreo IoT para Flotas Vehiculares

Prueba técnica para el rol de Desarrollador II en Simon Movilidad. El proyecto consiste en un sistema completo de monitoreo de flotas que incluye un backend, un frontend web y una aplicación móvil.

## Arquitectura del Proyecto

- **Backend:** API REST desarrollada en Go con soporte para WebSockets y base de datos PostgreSQL.
- **Frontend Web:** Dashboard interactivo construido con React, mapas dinámicos, gráficos históricos y almacenamiento en caché offline.
- **App Móvil:** Aplicación en React Native que replica el dashboard, con soporte para sincronización offline y notificaciones push.

## Documentación

Para mantener el repositorio organizado, la documentación técnica está dividida en los siguientes archivos:

- [Guía de Despliegue y Pruebas (SETUP.md)](./SETUP.md) - Instrucciones paso a paso para levantar los tres entornos (backend, frontend y móvil) y ejecutar los scripts de prueba.
- [Decisiones de Diseño (DESIGN.md)](./DESIGN.md) - Justificación del stack elegido, trade-offs técnicos, manejo de concurrencia y trabajo futuro.
- [Documentación del Backend](./backend-go/README.md) - Detalles sobre los endpoints, lógica de negocio y pruebas unitarias.
- [Documentación del Frontend](./frontend-react/README.md) - Detalles sobre la interfaz de usuario, mapas y estrategia de caché.
- [Documentación de la App Móvil](./movil-react-native/README.md) - Detalles sobre la aplicación móvil, notificaciones y sincronización.

## Inicio Rápido

Para ejecutar el proyecto de forma local, consulta el archivo [SETUP.md](./SETUP.md). Allí encontrarás los comandos de terminal necesarios, la configuración de las variables de entorno y las credenciales de prueba generadas automáticamente por el script de simulación.

## Video Explicativo

Como parte de los entregables de la prueba, se incluye un video demostrativo donde se explica el flujo de autenticación, el mecanismo de alertas predictivas y la estrategia offline implementada.