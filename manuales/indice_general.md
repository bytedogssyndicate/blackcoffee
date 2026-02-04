# Documentación del Framework JERK

Bienvenido a la documentación oficial del Framework JERK. Este conjunto de manuales te guiará a través de los diferentes componentes del framework, desde la creación de rutas básicas hasta la implementación de modelos complejos con diferentes enfoques.

## Índice de Contenidos

### 1. Rutas
- **Guía de Ejemplos de Rutas** (`rutas/guia_ejemplos_rutas.md`)
  - Rutas estáticas
  - Rutas dinámicas básicas
  - Rutas parametrizadas
  - Rutas con autenticación
  - Rutas con content-type específico
  - Métodos HTTP diferentes
  - Rutas anidadas con Router

### 2. Controladores
- **Manual de Creación de Controladores** (`controladores/manual_controladores.md`)
  - Introducción a los controladores
  - Estructura básica de un controlador
  - Extender ControllerBase
  - Creación de un controlador simple
  - Controladores con modelos
  - Manejo de entradas
  - Validación de datos
  - Uso de vistas
  - Patrones comunes de controladores
  - Buenas prácticas

### 3. Modelos
- **Manual de Creación de Modelos con QueryBuilder** (`modelos/manual_modelos_con_querybuilder.md`)
  - Introducción al uso de QueryBuilder
  - Configuración inicial
  - Estructura básica de un modelo con QueryBuilder
  - Ejemplos prácticos

- **Manual de Creación de Modelos sin QueryBuilder** (`modelos/manual_modelos_sin_querybuilder.md`)
  - Introducción a modelos sin QueryBuilder
  - Estructura básica de un modelo sin QueryBuilder
  - Consultas SQL directas
  - Ejemplos prácticos

### 4. Vistas
- **Manual de Creación de Vistas con ViewEngine** (`vistas/manual_vistas_con_viewengine.md`)
  - Introducción a ViewEngine
  - Configuración inicial
  - Sintaxis de plantillas
  - Creación de vistas básicas
  - Layouts y partials
  - Filtros disponibles
  - Helpers disponibles
  - Registro de filtros personalizados
  - Registro de helpers personalizados
  - Validación de sintaxis
  - Buenas prácticas

- **Manual de Creación de Vistas sin ViewEngine** (`vistas/manual_vistas_sin_viewengine.md`)
  - Introducción a vistas sin ViewEngine
  - Configuración inicial
  - Creación de vistas como cadenas de texto
  - Uso de funciones de plantilla
  - Lectura y procesamiento de archivos HTML
  - Manejo avanzado de condicionales y bucles
  - Seguridad y consideraciones
  - Ejemplo completo de controlador
  - Ventajas y desventajas

## Acerca del Framework

JERK es un framework MVC para Node.js que proporciona una arquitectura sólida para el desarrollo de aplicaciones web. Ofrece flexibilidad en cuanto a cómo deseas implementar cada componente, permitiéndote elegir entre diferentes enfoques según tus necesidades específicas.

## Cómo Usar Esta Documentación

Cada manual está diseñado para ser autocontenido, pero se recomienda leerlos en orden si eres nuevo en el framework:

1. Comienza con la **Guía de Ejemplos de Rutas** para entender cómo se definen las rutas
2. Continúa con el **Manual de Controladores** para aprender cómo procesar solicitudes
3. Explora los **Manuales de Modelos** para entender las diferentes formas de interactuar con la base de datos
4. Finaliza con los **Manuales de Vistas** para aprender a presentar la información al usuario

Cada sección incluye ejemplos prácticos y buenas prácticas que te ayudarán a construir aplicaciones robustas y mantenibles con el Framework JERK.