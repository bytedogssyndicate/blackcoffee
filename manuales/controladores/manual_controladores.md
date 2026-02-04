# Manual de Creación de Controladores en JERK Framework

## Introducción

Los controladores son uno de los componentes fundamentales del patrón MVC (Modelo-Vista-Controlador) que utiliza el framework JERK. Imagina que tu aplicación web es como un restaurante: las rutas son como las mesas donde los clientes hacen sus pedidos, los modelos son como la cocina donde se preparan los ingredientes, y los controladores son como los camareros que toman los pedidos, coordinan con la cocina y entregan el plato final al cliente.

En términos técnicos, los controladores en JERK Framework son clases que extienden `ControllerBase` y contienen la lógica de negocio para manejar las solicitudes HTTP. Actúan como intermediarios entre las rutas y los modelos, procesando los datos de entrada, realizando operaciones y devolviendo respuestas apropiadas.

### ¿Por qué son importantes los controladores?

Los controladores son esenciales porque:
- Organizan la lógica de tu aplicación de manera estructurada
- Permiten reutilizar código entre diferentes partes de tu aplicación
- Facilitan el mantenimiento y la escalabilidad de tu código
- Proporcionan una capa de seguridad entre las rutas y los modelos

## Estructura Básica de un Controlador

Un controlador básico en JERK Framework sigue esta estructura fundamental:

```javascript
const ControllerBase = require('./controllerBase');

class NombreController extends ControllerBase {
  constructor() {
    super();
    // Inicialización adicional del controlador
  }

  // Métodos del controlador
  async metodoHandler(req, res) {
    // Lógica del controlador
  }
}

module.exports = NombreController;
```

### Desglose de la estructura:

- `require('./controllerBase')`: Importa la clase base que proporciona funcionalidades comunes
- `extends ControllerBase`: Hace que nuestro controlador herede todas las funcionalidades de la clase base
- `constructor()`: Método que se ejecuta cuando se crea una instancia del controlador
- `super()`: Llama al constructor de la clase padre (ControllerBase)
- `async metodoHandler(req, res)`: Método que maneja una solicitud HTTP, donde `req` es la solicitud y `res` es la respuesta

## Extender ControllerBase

Todos los controladores deben extender la clase `ControllerBase` que proporciona funcionalidades comunes. Esta clase base es como una caja de herramientas que incluye métodos útiles para simplificar tu trabajo:

- `set(key, value)` - Establece variables para la vista
- `view(viewName, data)` - Renderiza una vista
- `render(res, viewName, data)` - Renderiza y envía una vista como respuesta HTTP
- `json(res, data, statusCode)` - Devuelve una respuesta JSON
- `input(key, defaultValue)` - Obtiene valores de entrada (query, body, params)
- `loadModel(modelName)` - ~~DEPRECATED~~ - Carga un modelo para su uso en el controlador (no recomendado debido a problemas de inicialización)
- `redirect(res, url)` - Redirecciona a otra URL

Estos métodos son como herramientas preconstruidas que te ahorran tiempo y te permiten enfocarte en la lógica específica de tu aplicación.

## Creación de un Controlador Simple

Vamos a crear un ejemplo práctico para entender mejor cómo funcionan los controladores. Supongamos que queremos crear un controlador para una página de bienvenida.

### Ejemplo 1: Controlador de Bienvenida

```javascript
const ControllerBase = require('../lib/mvc/controllerBase');

class WelcomeController extends ControllerBase {
  constructor() {
    super();
  }

  // Método para mostrar la página de bienvenida
  async showWelcome(req, res) {
    // Establecer variables para la vista
    this.set('title', 'Bienvenido');
    this.set('message', '¡Hola! Bienvenido al framework JERK');

    // Renderizar la vista
    const html = this.view('welcome', {
      currentTime: new Date().toISOString(),
      userAgent: req.headers['user-agent']
    });

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
  }

  // Método para saludar a un usuario específico
  async greetUser(req, res) {
    // Obtener el nombre del usuario de los parámetros de la ruta
    const userName = this.input('name', 'Invitado');

    // Alternativamente, si viene como parámetro de ruta:
    // const userName = req.params.name || 'Invitado';

    this.json(res, {
      greeting: `¡Hola, ${userName}!`,
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = WelcomeController;
```

### ¿Qué hace este controlador?

Este controlador de bienvenida tiene dos funciones principales:
1. `showWelcome`: Muestra una página de bienvenida con información dinámica como la hora actual
2. `greetUser`: Saluda a un usuario específico, obteniendo su nombre de los parámetros de la solicitud

## Controladores con Modelos

Uno de los aspectos más poderosos de los controladores es su capacidad para interactuar con modelos, que son responsables de gestionar los datos de tu aplicación. Piensa en los modelos como la capa que se comunica directamente con tu base de datos.

### ¿Por qué usar modelos con controladores?

Imagina que estás construyendo una tienda en línea. El controlador manejaría las solicitudes de los usuarios (como "mostrar todos los productos" o "añadir al carrito"), mientras que el modelo se encargaría de ir a la base de datos a buscar o guardar esa información.

### Ejemplo práctico: Controlador de Usuarios

```javascript
const ControllerBase = require('../lib/mvc/controllerBase');
const UserModel = require('../models/UserModel'); // Importar directamente el modelo

class UserController extends ControllerBase {
  constructor() {
    super();
    // Crear instancia directa del modelo (forma recomendada)
    this.userModel = new UserModel();
  }

  // Obtener todos los usuarios
  async getAllUsers(req, res) {
    try {
      const users = await this.userModel.findAll();

      this.json(res, {
        success: true,
        data: users,
        count: users.length
      });
    } catch (error) {
      console.error('Error obteniendo usuarios:', error);
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }

  // Obtener un usuario por ID
  async getUserById(req, res) {
    try {
      const userId = parseInt(req.params.id);
      const user = await this.userModel.findById(userId);

      if (!user) {
        this.json(res, {
          success: false,
          error: 'Usuario no encontrado'
        }, 404);
        return;
      }

      this.json(res, {
        success: true,
        data: user
      });
    } catch (error) {
      console.error('Error obteniendo usuario:', error);
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }

  // Crear un nuevo usuario
  async createUser(req, res) {
    try {
      const userData = req.body;

      // Validar datos de entrada
      if (!userData.name || !userData.email) {
        this.json(res, {
          success: false,
          error: 'Nombre y email son requeridos'
        }, 400);
        return;
      }

      const newUser = await this.userModel.create(userData);

      this.json(res, {
        success: true,
        data: newUser,
        message: 'Usuario creado exitosamente'
      }, 201);
    } catch (error) {
      console.error('Error creando usuario:', error);
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }

  // Actualizar un usuario
  async updateUser(req, res) {
    try {
      const userId = parseInt(req.params.id);
      const userData = req.body;

      const affectedRows = await this.userModel.update(userId, userData);

      if (affectedRows === 0) {
        this.json(res, {
          success: false,
          error: 'Usuario no encontrado'
        }, 404);
        return;
      }

      this.json(res, {
        success: true,
        message: 'Usuario actualizado exitosamente'
      });
    } catch (error) {
      console.error('Error actualizando usuario:', error);
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }

  // Eliminar un usuario
  async deleteUser(req, res) {
    try {
      const userId = parseInt(req.params.id);

      const deletedRows = await this.userModel.delete(userId);

      if (deletedRows === 0) {
        this.json(res, {
          success: false,
          error: 'Usuario no encontrado'
        }, 404);
        return;
      }

      this.json(res, {
        success: true,
        message: 'Usuario eliminado exitosamente'
      });
    } catch (error) {
      console.error('Error eliminando usuario:', error);
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }
}
```

### ¿Qué hace este controlador de usuarios?

Este controlador implementa las operaciones CRUD (Crear, Leer, Actualizar, Eliminar) para usuarios:
- `getAllUsers`: Obtiene todos los usuarios de la base de datos
- `getUserById`: Obtiene un usuario específico por su ID
- `createUser`: Crea un nuevo usuario en la base de datos
- `updateUser`: Actualiza la información de un usuario existente
- `deleteUser`: Elimina un usuario de la base de datos

Cada método incluye manejo de errores para garantizar que la aplicación responda adecuadamente a situaciones inesperadas.

## Manejo de Entradas

Una parte crucial de cualquier controlador es su capacidad para recibir y procesar datos de entrada. Estos datos pueden provenir de diferentes fuentes:

### ¿De dónde provienen los datos de entrada?

1. **Parámetros de ruta** (`req.params`): Datos que forman parte de la URL, como `/users/123` donde `123` es el ID del usuario
2. **Parámetros de consulta** (`req.query`): Datos que vienen después del signo `?` en la URL, como `/users?page=1&limit=10`
3. **Cuerpo de la solicitud** (`req.body`): Datos enviados en el cuerpo de la solicitud, común en operaciones POST y PUT

### Ejemplo de manejo de entradas

```javascript
class DataController extends ControllerBase {
  async handleData(req, res) {
    // Obtener de parámetros de ruta: /users/:id
    const userId = req.params.id;

    // Obtener de parámetros de consulta: /users?page=1&limit=10
    const page = req.query.page || 1;
    const limit = req.query.limit || 10;

    // Obtener del cuerpo de la solicitud (POST, PUT, PATCH)
    const userData = req.body;

    // Usando el método input() de ControllerBase (busca en body, query y params)
    const searchTerm = this.input('search', '');
    const isActive = this.input('active', true);

    // Procesar los datos...
    this.json(res, {
      userId,
      pagination: { page, limit },
      userData,
      filters: { searchTerm, isActive }
    });
  }
}
```

El método `input()` es especialmente útil porque busca el valor en todas las fuentes posibles (body, query y params) en un solo paso.

## Validación de Datos

La validación de datos es una práctica esencial para garantizar la integridad y seguridad de tu aplicación. Es como tener un portero que verifica que todas las personas que entran al edificio cumplan con ciertos requisitos.

### ¿Por qué es importante validar los datos?

1. **Seguridad**: Previene ataques como inyección SQL o scripts maliciosos
2. **Integridad de datos**: Asegura que la información almacenada sea correcta y consistente
3. **Experiencia de usuario**: Proporciona retroalimentación clara cuando algo está mal

### Ejemplo de validación de datos

```javascript
class ValidationController extends ControllerBase {
  // Método auxiliar para validar datos
  validateUserData(userData) {
    const errors = [];

    if (!userData.name || userData.name.trim().length === 0) {
      errors.push('El nombre es requerido');
    }

    if (!userData.email || !this.isValidEmail(userData.email)) {
      errors.push('Email inválido');
    }

    if (userData.age && (isNaN(userData.age) || userData.age < 0)) {
      errors.push('Edad debe ser un número positivo');
    }

    return errors;
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  async createUser(req, res) {
    const userData = req.body;

    // Validar datos
    const validationErrors = this.validateUserData(userData);

    if (validationErrors.length > 0) {
      this.json(res, {
        success: false,
        errors: validationErrors
      }, 400);
      return;
    }

    // Proceder con la creación del usuario...
    try {
      const user = await this.userModel.create(userData);
      this.json(res, {
        success: true,
        data: user
      });
    } catch (error) {
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }
}
```

## Uso de Vistas

Los controladores también pueden interactuar con vistas para generar interfaces de usuario dinámicas. Las vistas son como las páginas HTML que ves en tu navegador, pero con la capacidad de mostrar información que cambia según los datos que recibe el controlador.

### ¿Cómo funcionan las vistas con los controladores?

Piensa en una vista como una plantilla de documento. El controlador le proporciona los datos específicos que deben llenar los espacios vacíos en la plantilla, y el resultado es una página web personalizada para cada usuario o situación.

### Ejemplo de uso de vistas

```javascript
class ViewController extends ControllerBase {
  async showUserProfile(req, res) {
    const userId = req.params.id;

    try {
      const user = await this.userModel.findById(userId);

      if (!user) {
        // Establecer variables para la vista de error
        this.set('title', 'Usuario no encontrado');
        this.set('errorMessage', 'El usuario solicitado no existe');

        const errorHtml = this.view('error', { errorCode: 404 });
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end(errorHtml);
        return;
      }

      // Establecer variables para la vista de perfil
      this.set('title', `Perfil de ${user.name}`);

      // Renderizar y enviar la vista
      this.render(res, 'user/profile', {
        user: user,
        profileUrl: `/users/${user.id}`,
        editUrl: `/users/${user.id}/edit`
      });
    } catch (error) {
      this.render(res, 'error', {
        title: 'Error interno',
        errorMessage: 'Ocurrió un error al cargar el perfil',
        errorDetails: error.message
      });
    }
  }
}
```

## Patrones Comunes de Controladores

Existen patrones de diseño comunes que se utilizan frecuentemente en el desarrollo de controladores. Uno de los más populares es el patrón RESTful.

### ¿Qué es un controlador RESTful?

REST (Representational State Transfer) es un estilo arquitectónico que define cómo deben comunicarse los sistemas. Un controlador RESTful sigue convenciones específicas para manejar diferentes tipos de operaciones:

- GET /resources - Obtener una lista de recursos
- GET /resources/:id - Obtener un recurso específico
- POST /resources - Crear un nuevo recurso
- PUT /resources/:id - Actualizar un recurso existente
- DELETE /resources/:id - Eliminar un recurso

### Ejemplo de controlador RESTful

```javascript
class ApiController extends ControllerBase {
  async index(req, res) {
    // GET /resource - Lista recursos
    try {
      const resources = await this.model.findAll();
      this.json(res, { data: resources });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async show(req, res) {
    // GET /resource/:id - Muestra un recurso específico
    try {
      const resource = await this.model.findById(req.params.id);
      if (!resource) {
        this.json(res, { error: 'Not found' }, 404);
        return;
      }
      this.json(res, { data: resource });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async store(req, res) {
    // POST /resource - Crea un nuevo recurso
    try {
      const resource = await this.model.create(req.body);
      this.json(res, { data: resource }, 201);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async update(req, res) {
    // PUT/PATCH /resource/:id - Actualiza un recurso
    try {
      const updated = await this.model.update(req.params.id, req.body);
      this.json(res, { data: updated });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async destroy(req, res) {
    // DELETE /resource/:id - Elimina un recurso
    try {
      await this.model.delete(req.params.id);
      this.json(res, { message: 'Deleted successfully' });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  handleError(res, error) {
    console.error(error);
    this.json(res, { error: error.message }, 500);
  }
}
```

## Buenas Prácticas

Para escribir controladores eficientes y mantenibles, considera estas recomendaciones:

1. **Nombres descriptivos**: Usa nombres claros para tus controladores y métodos que reflejen su propósito
2. **Responsabilidad única**: Cada método debe tener una única responsabilidad claramente definida
3. **Manejo de errores**: Siempre encapsula operaciones potencialmente fallidas en bloques try-catch
4. **Validación**: Valida los datos de entrada antes de procesarlos o guardarlos
5. **Separación de lógica**: Mantén la lógica compleja en servicios aparte, no en los controladores
6. **Uso de modelos**: Interactúa con la base de datos a través de modelos, no directamente. **IMPORTANTE**: En lugar de usar `this.loadModel('ModelName')`, es preferible importar directamente el modelo con `require()` y crear una instancia con `new ModelName()`, ya que `loadModel()` puede causar problemas de inicialización.
7. **Código limpio**: Escribe código legible y bien comentado
8. **Consistencia**: Sigue patrones consistentes en toda tu aplicación

## Consejos para Principiantes

Si estás empezando con controladores en JERK, aquí tienes algunos consejos útiles:

1. **Empieza simple**: Comienza con controladores básicos que solo retornen JSON antes de intentar renderizar vistas complejas
2. **Entiende el flujo**: Asegúrate de comprender cómo fluye la información desde la ruta hasta el controlador y posiblemente al modelo
3. **Prueba constantemente**: Prueba tus controladores frecuentemente para detectar problemas temprano
4. **Usa el manejo de errores**: Implementa try-catch desde el principio para facilitar la depuración
5. **Consulta la documentación**: Familiarízate con los métodos disponibles en ControllerBase
6. **Sé paciente**: El patrón MVC puede parecer complicado al principio, pero con práctica se vuelve natural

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

## Conclusión

Los controladores en JERK Framework proporcionan una capa de abstracción esencial entre las rutas y la lógica de negocio, facilitando la organización del código y la reutilización de funcionalidades comunes. Extender `ControllerBase` brinda acceso a métodos útiles para el manejo de vistas, modelos y respuestas HTTP.

Además, es crucial seguir las prácticas recomendadas para evitar errores comunes, como la exportación incorrecta de handlers o la importación inadecuada de dependencias. Con la práctica y siguiendo las buenas prácticas descritas en esta guía, podrás crear controladores eficientes, seguros y fáciles de mantener que formen parte de aplicaciones robustas y escalables.