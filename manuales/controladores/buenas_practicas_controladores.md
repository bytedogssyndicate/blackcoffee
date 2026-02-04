# Buenas Prácticas para la Creación de Controladores en JERK Framework

## Introducción

Este documento complementa el Manual de Creación de Controladores y describe las prácticas recomendadas para evitar errores comunes al crear controladores en el framework JERK.

## Errores Comunes y Cómo Evitarlos

### 1. Error en la Exportación de Handlers

Uno de los errores más comunes es no exportar correctamente los handlers para que el cargador de rutas pueda acceder a ellos.

#### ❌ Mal:
```javascript
class MiController extends ControllerBase {
  async miHandler(req, res) {
    // Lógica del handler
  }
}

module.exports = MiController; // Esto causará error
```

#### ✅ Bien:
```javascript
class MiController extends ControllerBase {
  async miHandler(req, res) {
    // Lógica del handler
  }
}

// Exportar métodos individualmente para que RouteLoader pueda acceder a ellos
const controllerInstance = new MiController();

module.exports = {
  miHandler: (req, res) => {
    controllerInstance.setRequestResponse(req, res);
    controllerInstance.miHandler(req, res);
  }
};
```

### 2. Importación Incorrecta de ControllerBase

Asegúrate de importar ControllerBase desde el módulo jerkjs correctamente.

#### ✅ Correcto:
```javascript
const { ControllerBase } = require('jerkjs');
// o
const ControllerBase = require('jerkjs/lib/mvc/controllerBase');
```

### 3. Manejo de Errores en Handlers

Siempre incluye manejo de errores en tus handlers para evitar que la aplicación falle silenciosamente.

#### ✅ Bien:
```javascript
async miHandler(req, res) {
  try {
    // Lógica del handler
    this.json(res, {
      success: true,
      data: resultado
    });
  } catch (error) {
    this.json(res, {
      success: false,
      error: error.message
    }, 500);
  }
}
```

## Estructura Recomendada de un Controlador

```javascript
const { ControllerBase } = require('jerkjs');
const MiModelo = require('../models/MiModelo');

class MiController extends ControllerBase {
  constructor(options = {}) {
    super(options);
    this.modelo = new MiModelo();
  }

  async miHandler(req, res) {
    try {
      // Lógica del handler
      const resultado = await this.modelo.metodoDelModelo();
      
      this.json(res, {
        success: true,
        data: resultado
      });
    } catch (error) {
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }
}

// Exportar métodos individualmente para que RouteLoader pueda acceder a ellos
const controllerInstance = new MiController();

module.exports = {
  miHandler: (req, res) => {
    controllerInstance.setRequestResponse(req, res);
    controllerInstance.miHandler(req, res);
  }
};
```

## Consideraciones Adicionales

1. **Instancia Única**: Asegúrate de crear una única instancia del controlador para todos los handlers
2. **Manejo de Headers**: Verifica si la respuesta ya ha sido enviada antes de intentar enviarla nuevamente
3. **Serialización de Datos**: Considera la serialización de tipos especiales como BigInt para evitar errores de JSON.stringify
4. **Uso de Modelos**: Asegúrate de que los modelos estén correctamente importados y estructurados

## Conclusión

Al seguir estas prácticas, podrás evitar errores comunes al crear controladores en el framework JERK, asegurando que tus rutas se carguen correctamente y tus handlers estén disponibles para el cargador de rutas.