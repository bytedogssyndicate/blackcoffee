# BlackCoffee

BlackCoffee es un servidor full-stack de código abierto construido sobre el framework JerkJS. Es una solución ligera y flexible para construir aplicaciones web completas, tanto backend como frontend. Es un framework web genérico que puede utilizarse para diversos tipos de proyectos.

## Características Principales

- **Framework JerkJS**: Basado en el potente framework JerkJS que proporciona una arquitectura modular y extensible.
- **Sistema de Hooks**: Implementa un sistema de hooks para extender funcionalidades y personalizar el comportamiento del servidor.
- **Gestión de Rutas**: Sistema flexible para definir rutas mediante archivos JSON configurables.
- **Arquitectura MVC**: Soporte para patrón MVC con controladores, modelos y vistas para desarrollo organizado.
- **Backend y Frontend**: Capacidad para manejar tanto lógica de servidor como presentación de interfaces web.
- **Registro de Actividad**: Sistema de logging detallado para monitorear todas las interacciones del servidor.
- **Archivos Estáticos**: Servidor de contenido estático para recursos como CSS, imágenes y JavaScript.

## Arquitectura

BlackCoffee sigue una arquitectura modular con los siguientes componentes principales:

- **Servidor API**: Basado en el módulo APIServer de JerkJS
- **Sistema de Logging**: Con diferentes niveles de detalle
- **Cargador de Rutas**: Sistema dinámico para cargar rutas desde archivos JSON
- **Controladores**: Clases que extienden ControllerBase para manejar lógica de negocio
- **Modelos**: Capa de acceso a datos
- **Vistas**: Sistema de plantillas para generar contenido HTML

## Configuración

El servidor se configura principalmente a través de variables de entorno:

- `PORT`: Puerto donde se ejecutará el servidor (por defecto: 3000)
- `REQUEST_TIMEOUT`: Tiempo máximo de espera para peticiones (por defecto: 300000ms)
- `CONNECTION_TIMEOUT`: Tiempo máximo de conexión (por defecto: 300000ms)
- `CUSTOM_ROUTES_PATH`: Ruta personalizada para el archivo de rutas
- `USE_DEFAULT_ROUTES`: Indica si usar rutas por defecto (por defecto: false)

## Hooks Disponibles

BlackCoffee implementa varios hooks para extender su funcionalidad:

- `post_controller_load`: Se ejecuta tras cargar un controlador
- `pre_route_load`: Se ejecuta antes de cargar rutas
- `post_route_load`: Se ejecuta tras cargar rutas
- `request_received`: Se ejecuta cuando se recibe una petición
- `request_completed`: Se ejecuta cuando se completa una petición
- `token_validation_*`: Hooks relacionados con validación de tokens

## Uso

Para iniciar el servidor:

```bash
node BlackCoffee.js
```

El servidor se iniciará en `http://localhost:3000` (o el puerto especificado en la variable de entorno PORT).

## Estructura de Directorios

```
blackcoffee/
├── BlackCoffee.js          # Punto de entrada principal
├── routes.json             # Definición de rutas
├── controllers/            # Controladores de la aplicación
├── models/                 # Modelos de datos
├── views/                  # Plantillas de vistas
├── public/                 # Recursos estáticos
└── utils/                  # Utilidades varias
```

## Personalización

BlackCoffee permite una alta personalización gracias a su sistema de hooks y su arquitectura modular. Puedes:

- Extender funcionalidades con nuevos hooks
- Modificar el comportamiento de rutas
- Añadir nuevos controladores y modelos
- Personalizar el sistema de logging
- Integrar con diferentes fuentes de datos

## Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo LICENSE para más detalles.