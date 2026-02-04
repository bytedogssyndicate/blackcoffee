# Guía Completa de Rutas en JERK Framework

## Introducción a las Rutas

Las rutas son uno de los componentes fundamentales de cualquier aplicación web. En términos simples, una ruta define qué sucede cuando un usuario visita una URL específica en tu aplicación. Por ejemplo, cuando alguien visita `https://midominio.com/usuarios`, la ruta correspondiente determinará qué información se muestra o qué acción se realiza.

En el framework JERK, las rutas se pueden definir de dos maneras principales:
1. A través de un archivo JSON (`routes.json`)
2. Programáticamente usando el método `addRoute()`

Ambas formas tienen sus ventajas y en esta guía aprenderás cómo usar cada una de ellas de manera efectiva.

## 1. Rutas Estáticas

Las rutas estáticas son ideales para servir archivos como imágenes, hojas de estilo CSS, archivos JavaScript, documentos PDF, etc. Son especialmente útiles para servir contenido que no cambia con frecuencia, como los archivos de tu interfaz de usuario.

### ¿Qué son las rutas estáticas?

Imagina que tienes una carpeta `public` en tu proyecto que contiene archivos como `style.css`, `logo.png` y `index.html`. Las rutas estáticas te permiten servir estos archivos directamente al navegador del usuario sin necesidad de procesamiento adicional.

### Definición de Ruta Estática en routes.json

```json
[
  {
    "path": "/static",
    "method": "GET",
    "static": {
      "dir": "./public",
      "index": ["index.html", "index.htm"],
      "cacheControl": "public, max-age=3600"
    }
  }
]
```

En este ejemplo:
- `"path": "/static"` define la URL base donde se servirán los archivos
- `"method": "GET"` indica que solo acepta solicitudes GET
- `"static"` contiene la configuración específica para servir archivos estáticos
- `"dir": "./public"` indica la carpeta desde donde se servirán los archivos
- `"index"` define los archivos por defecto que se mostrarán al acceder a una carpeta
- `"cacheControl"` configura cómo los navegadores deben almacenar en caché los archivos

### Definición de Ruta Estática con addRoute()

```javascript
const server = new APIServer();

// Ruta estática usando addRoute
server.addRoute({
  method: 'GET',
  path: '/assets',
  static: {
    dir: './public/assets',
    index: ['index.html'],
    cacheControl: 'public, max-age=3600'
  }
});
```

Esta forma es ideal cuando deseas definir rutas de manera dinámica o cuando necesitas lógica adicional al momento de configurar la ruta.

## 2. Rutas Dinámicas Básicas

Las rutas dinámicas son aquellas que ejecutan código personalizado cuando son accedidas. Son ideales para páginas que muestran contenido que puede cambiar, como perfiles de usuario, listados de productos o formularios.

### ¿Cómo funcionan las rutas dinámicas?

Una ruta dinámica puede ejecutar una función específica que genera contenido personalizado para cada solicitud. Esta función puede acceder a la base de datos, procesar información y devolver una respuesta diferente según sea necesario.

### En routes.json

```json
[
  {
    "path": "/hello",
    "method": "GET",
    "controller": "./controllers/HelloController.js",
    "handler": "sayHello"
  }
]
```

En este ejemplo:
- `"path"` define la URL que activará la ruta
- `"method"` define el tipo de solicitud HTTP permitida
- `"controller"` apunta al archivo que contiene la lógica
- `"handler"` especifica la función específica que se ejecutará

### Con addRoute()

```javascript
// Ruta dinámica básica
server.addRoute('GET', '/hello', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('¡Hola Mundo!');
});
```

Este enfoque es más directo y útil para rutas simples o cuando necesitas una lógica personalizada sin crear un controlador completo.

## 3. Rutas Parametrizadas

Las rutas parametrizadas son especialmente útiles cuando necesitas crear rutas flexibles que pueden manejar diferentes valores. Por ejemplo, para mostrar el perfil de cualquier usuario o los detalles de cualquier producto.

### ¿Por qué usar rutas parametrizadas?

Imagina que quieres mostrar perfiles de usuario. En lugar de crear una ruta separada para cada usuario (como `/perfil_usuario1`, `/perfil_usuario2`, etc.), puedes crear una sola ruta parametrizada como `/usuarios/:id` que funcione para cualquier ID de usuario.

### En routes.json

```json
[
  {
    "path": "/users/:id",
    "method": "GET",
    "controller": "./controllers/UserController.js",
    "handler": "getUserById"
  },
  {
    "path": "/products/:category/:id",
    "method": "GET",
    "controller": "./controllers/ProductController.js",
    "handler": "getProductByCategoryAndId"
  }
]
```

Aquí, `:id` y `:category` son parámetros que pueden tomar cualquier valor. Cuando alguien visite `/users/123`, el valor `123` estará disponible en tu controlador como `req.params.id`.

### Con addRoute()

```javascript
// Ruta parametrizada
server.addRoute('GET', '/users/:id', (req, res) => {
  const userId = req.params.id;
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ id: userId, name: `Usuario ${userId}` }));
});

// Ruta con múltiples parámetros
server.addRoute('GET', '/categories/:category/products/:id', (req, res) => {
  const { category, id } = req.params;
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    category: category,
    productId: id,
    message: `Producto ${id} en categoría ${category}`
  }));
});
```

En estos ejemplos, puedes ver cómo acceder a los parámetros a través de `req.params`.

## 4. Rutas con Autenticación

Muchas aplicaciones web requieren que los usuarios estén autenticados para acceder a ciertas partes. Las rutas con autenticación te permiten proteger contenido sensible.

### ¿Por qué usar autenticación?

La autenticación es crucial para proteger datos personales, información confidencial o funcionalidades administrativas. JERK soporta diferentes métodos de autenticación como JWT (tokens web JSON) y sesiones.

### En routes.json

```json
[
  {
    "path": "/secure-data",
    "method": "GET",
    "controller": "./controllers/SecureController.js",
    "handler": "getSecureData",
    "auth": "jwt",
    "authOptions": {
      "jwtSecret": "tu-secreto-jwt-aqui"
    }
  },
  {
    "path": "/profile",
    "method": "GET",
    "controller": "./controllers/UserController.js",
    "handler": "getProfile",
    "auth": "session"
  }
]
```

En este ejemplo, la primera ruta requiere autenticación JWT y la segunda requiere autenticación por sesión.

### Con addRoute()

```javascript
// Ruta con autenticación JWT
server.addRoute({
  method: 'GET',
  path: '/secure-data',
  handler: (req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Datos seguros', user: req.user }));
  },
  auth: 'jwt',
  authOptions: {
    jwtSecret: 'tu-secreto-jwt-aqui'
  }
});
```

## 5. Rutas con Content-Type Específico

El content-type define el tipo de contenido que se envía al cliente. Es importante para que los navegadores y otros clientes sepan cómo interpretar la respuesta.

### ¿Por qué especificar el content-type?

Cuando envías datos JSON, HTML, PDF o cualquier otro formato, es importante indicar el tipo de contenido para que el cliente pueda procesarlo correctamente. Por ejemplo, si envías JSON sin especificar que es `application/json`, algunos clientes podrían no interpretarlo correctamente.

### En routes.json

```json
[
  {
    "path": "/api/users",
    "method": "GET",
    "controller": "./controllers/UserController.js",
    "handler": "getAllUsers",
    "contentType": "application/json"
  },
  {
    "path": "/report.pdf",
    "method": "GET",
    "controller": "./controllers/ReportController.js",
    "handler": "generatePdf",
    "contentType": "application/pdf"
  }
]
```

### Con addRoute()

```javascript
// Ruta con content-type específico
server.addRoute({
  method: 'GET',
  path: '/api/users',
  handler: (req, res) => {
    res.end(JSON.stringify([{ id: 1, name: 'Juan' }, { id: 2, name: 'Ana' }]));
  },
  contentType: 'application/json'
});

// Ruta para generar PDF
server.addRoute({
  method: 'GET',
  path: '/report.pdf',
  handler: (req, res) => {
    // Generar contenido PDF aquí
    const pdfContent = '%PDF-1.4\n%...\n'; // Contenido PDF simulado
    res.end(pdfContent);
  },
  contentType: 'application/pdf'
});
```

## 6. Métodos HTTP Diferentes

HTTP define varios métodos que indican la intención de la solicitud. Los más comunes son GET, POST, PUT y DELETE, que corresponden a operaciones de lectura, creación, actualización y eliminación respectivamente.

### ¿Por qué usar diferentes métodos HTTP?

Usar los métodos HTTP apropiados ayuda a mantener una API RESTful, lo que significa que sigue las convenciones estándar de la web. Esto hace que tu API sea más predecible y fácil de usar para otros desarrolladores.

### En routes.json

```json
[
  {
    "path": "/api/users",
    "method": "GET",
    "controller": "./controllers/UserController.js",
    "handler": "getAllUsers"
  },
  {
    "path": "/api/users",
    "method": "POST",
    "controller": "./controllers/UserController.js",
    "handler": "createUser"
  },
  {
    "path": "/api/users/:id",
    "method": "PUT",
    "controller": "./controllers/UserController.js",
    "handler": "updateUser"
  },
  {
    "path": "/api/users/:id",
    "method": "DELETE",
    "controller": "./controllers/UserController.js",
    "handler": "deleteUser"
  }
]
```

### Con addRoute()

```javascript
// CRUD completo con diferentes métodos HTTP
server.addRoute('GET', '/api/users', (req, res) => {
  res.end(JSON.stringify([{ id: 1, name: 'Usuario 1' }]));
});

server.addRoute('POST', '/api/users', (req, res) => {
  // Crear usuario
  res.end(JSON.stringify({ success: true, message: 'Usuario creado' }));
});

server.addRoute('PUT', '/api/users/:id', (req, res) => {
  const userId = req.params.id;
  // Actualizar usuario
  res.end(JSON.stringify({ success: true, message: `Usuario ${userId} actualizado` }));
});

server.addRoute('DELETE', '/api/users/:id', (req, res) => {
  const userId = req.params.id;
  // Eliminar usuario
  res.end(JSON.stringify({ success: true, message: `Usuario ${userId} eliminado` }));
});
```

## 7. Rutas Anidadas con Router

Cuando tu aplicación crece, puede volverse difícil gestionar todas las rutas en un solo lugar. Las rutas anidadas te permiten organizar tus rutas de manera lógica y modular.

### ¿Por qué usar rutas anidadas?

Las rutas anidadas te ayudan a mantener tu código organizado. Por ejemplo, puedes agrupar todas las rutas relacionadas con usuarios bajo un prefijo `/api/users`, lo que facilita la comprensión y mantenimiento de tu aplicación.

### Ejemplo de rutas anidadas

```javascript
const { Router } = require('./lib/core/router');

// Crear routers separados
const userRouter = new Router();
userRouter
  .get('/:id', (req, res) => {
    res.end(JSON.stringify({ id: req.params.id, name: 'Usuario' }));
  })
  .post('/', (req, res) => {
    res.end(JSON.stringify({ success: true, message: 'Usuario creado' }));
  });

const apiRouter = new Router();
apiRouter.addNestedRouter('/users', userRouter);

// Agregar el router anidado al servidor
const mainRouter = new Router();
mainRouter.addNestedRouter('/api', apiRouter);

// Aplicar rutas al servidor
for (const route of mainRouter.getRoutes()) {
  server.addRoute(route.method, route.path, route.handler);
}
```

## 8. Consideraciones Importantes

Al trabajar con rutas en JERK, ten en cuenta estos puntos importantes:

- **Las rutas estáticas solo pueden usar el método GET**: Esto se debe a que están diseñadas para servir archivos, no para procesar datos.
- **Las rutas parametrizadas usan la sintaxis `:nombreParametro`**: Esta es la forma estándar de definir parámetros en las rutas.
- **El sistema de rutas incluye un cache para expresiones regulares de rutas parametrizadas**: Esto mejora el rendimiento al evitar recompilar expresiones regulares innecesariamente.
- **Las rutas se buscan en orden: coincidencia exacta, rutas estáticas, rutas parametrizadas**: Este orden es importante para evitar conflictos entre rutas.
- **El sistema de hooks permite extender el comportamiento de las rutas**: Puedes personalizar el comportamiento de las rutas en diferentes puntos de su ciclo de vida.
- **Se puede usar tanto el archivo routes.json como el método addRoute() para definir rutas**: Ambas formas son válidas y puedes usar la que mejor se adapte a tu situación.

## Consejos para Principiantes

1. **Empieza simple**: Comienza con rutas básicas y ve aumentando la complejidad gradualmente.
2. **Usa rutas descriptivas**: Nombra tus rutas de manera que sea claro qué hacen.
3. **Sé consistente**: Usa un patrón uniforme para nombrar tus rutas y organizar tu código.
4. **Considera la seguridad**: Siempre piensa en la seguridad cuando definas rutas, especialmente aquellas que requieren autenticación.
5. **Prueba tus rutas**: Asegúrate de probar todas tus rutas para verificar que funcionan como esperas.

Con esta guía, deberías tener una comprensión sólida de cómo trabajar con rutas en el framework JERK. Recuerda que la práctica es clave para dominar estos conceptos.