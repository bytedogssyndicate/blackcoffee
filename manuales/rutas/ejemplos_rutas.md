# Ejemplos de Uso de Rutas en JERK Framework

## 1. Rutas Estáticas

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

## 2. Rutas Dinámicas Básicas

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

### Con addRoute()
```javascript
// Ruta dinámica básica
server.addRoute('GET', '/hello', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('¡Hola Mundo!');
});
```

## 3. Rutas Parametrizadas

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

## 4. Rutas con Autenticación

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

- Las rutas estáticas solo pueden usar el método GET
- Las rutas parametrizadas usan la sintaxis `:nombreParametro`
- El sistema de rutas incluye un cache para expresiones regulares de rutas parametrizadas
- Las rutas se buscan en orden: coincidencia exacta, rutas estáticas, rutas parametrizadas
- El sistema de hooks permite extender el comportamiento de las rutas
- Se puede usar tanto el archivo routes.json como el método addRoute() para definir rutas