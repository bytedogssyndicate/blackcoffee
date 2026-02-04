# Manual de Creación de Vistas con ViewEngine en JERK Framework

## Introducción

Las vistas son una parte fundamental del patrón MVC (Modelo-Vista-Controlador) que utiliza el framework JERK. Imagina que tu aplicación web es como una revista: los modelos son como los artículos (la información), los controladores son como los editores (la lógica que decide qué artículos publicar), y las vistas son como las páginas impresas (lo que realmente ven los lectores).

ViewEngine es el motor de vistas profesional del framework JERK que permite crear plantillas HTML dinámicas con soporte para variables, condicionales, bucles y filtros. Es como un asistente que te ayuda a construir páginas web personalizadas para cada usuario, insertando la información correcta en los lugares adecuados.

### ¿Por qué usar ViewEngine?

ViewEngine es especialmente útil porque:

1. **Facilita la creación de páginas dinámicas**: Puedes insertar información variable en tus plantillas HTML
2. **Ofrece seguridad**: Ayuda a prevenir ataques como la inyección de scripts (XSS)
3. **Permite reutilizar componentes**: Puedes crear piezas de código que se repiten en varias páginas
4. **Mejora la organización**: Separa la lógica de presentación de la lógica de negocio
5. **Aumenta la eficiencia**: Cuenta con sistema de caché para mejorar el rendimiento

## Configuración Inicial

Para comenzar a usar ViewEngine, primero debes instanciarlo en tu aplicación:

```javascript
const { ViewEngine } = require('./lib/mvc/viewEngine');

// Crear instancia del motor de vistas
const viewEngine = new ViewEngine({
  viewsPath: './views',           // Directorio donde se encuentran las vistas
  defaultExtension: '.html',      // Extensión por defecto de las vistas
  cacheEnabled: true             // Habilitar cache para vistas compiladas
});
```

### Parámetros de configuración:

- `viewsPath`: La carpeta donde almacenarás tus archivos de vista
- `defaultExtension`: La extensión que tendrán por defecto tus archivos de vista
- `cacheEnabled`: Activa o desactiva el sistema de caché para mejorar el rendimiento

## Sintaxis de Plantillas

ViewEngine utiliza una sintaxis simple y poderosa para incrustar lógica en tus vistas. Es como tener un lenguaje especial dentro de tu HTML que te permite insertar dinámicamente información.

### Variables Simples

Las variables te permiten insertar valores dinámicos en tu HTML:

```html
<h1>{{titulo}}</h1>
<p>Bienvenido, {{nombre}}!</p>
```

En este ejemplo, `{{titulo}}` y `{{nombre}}` serán reemplazados por los valores reales que le pases a la vista desde tu controlador.

### Variables Anidadas

Puedes acceder a propiedades anidadas de objetos:

```html
<p>Email: {{usuario.email}}</p>
<p>Edad: {{usuario.perfil.edad}}</p>
```

Esto es útil cuando trabajas con objetos complejos que tienen propiedades dentro de otras propiedades.

### Condicionales

Los condicionales te permiten mostrar u ocultar contenido según ciertas condiciones:

```html
{{if usuario.activo}}
  <p class="activo">Usuario activo</p>
{{else}}
  <p class="inactivo">Usuario inactivo</p>
{{endif}}
```

Este código mostrará un mensaje u otro dependiendo del valor de `usuario.activo`.

### Bucles

Los bucles te permiten repetir contenido para cada elemento de una lista:

```html
<ul>
{{foreach:productos}}
  <li>{{item.nombre}} - ${{item.precio}}</li>
{{endforeach}}
</ul>
```

Este código generará una lista con un elemento `<li>` para cada producto en la lista `productos`.

### Bucles con Clave y Valor

Para iterar sobre objetos con claves y valores:

```html
{{foreach:datos as clave => valor}}
  <p>{{clave}}: {{valor}}</p>
{{endforeach}}
```

### Filtros

Los filtros transforman los valores antes de mostrarlos:

```html
<p>{{descripcion|truncate:50}}</p>
<p>{{fecha|date:'DD/MM/YYYY'}}</p>
<p>{{mensaje|upper}}</p>
```

En este ejemplo:
- `truncate:50` limita el texto a 50 caracteres
- `date:'DD/MM/YYYY'` formatea la fecha
- `upper` convierte el texto a mayúsculas

### Helpers

Los helpers son funciones que puedes usar directamente en tus vistas:

```html
<p>Fecha actual: {{formatDate('now', 'DD/MM/YYYY')}}</p>
```

### Inclusiones

Puedes incluir otras vistas dentro de una vista:

```html
{{include:partials/header}}
{{include:partials/footer}}
```

Esto es útil para reutilizar componentes como encabezados y pies de página.

## Creación de una Vista Básica

Vamos a crear una vista completa paso a paso:

### 1. Crear el archivo de vista

Crea un archivo en el directorio de vistas (por ejemplo, `./views/home.html`):

```html
<!DOCTYPE html>
<html>
<head>
    <title>{{titulo}}</title>
    <meta charset="UTF-8">
</head>
<body>
    <header>
        <h1>{{titulo}}</h1>
        <nav>
            <ul>
                <li><a href="/">Inicio</a></li>
                <li><a href="/about">Acerca de</a></li>
            </ul>
        </nav>
    </header>

    <main>
        {{if mensaje}}
            <div class="alert">{{mensaje}}</div>
        {{endif}}

        <section>
            <h2>Usuarios</h2>
            <ul>
            {{foreach:usuarios}}
                <li>
                    <strong>{{item.nombre}}</strong> - {{item.email}}
                    {{if item.activo}}
                        <span class="activo">(Activo)</span>
                    {{else}}
                        <span class="inactivo">(Inactivo)</span>
                    {{endif}}
                </li>
            {{endforeach}}
            </ul>
        </section>
    </main>

    <footer>
        <p>&copy; {{anioActual|date:'YYYY'}} {{empresa}}</p>
    </footer>
</body>
</html>
```

### 2. Renderizar la vista desde un controlador

```javascript
const ControllerBase = require('../lib/mvc/controllerBase');

class HomeController extends ControllerBase {
  constructor() {
    super();
  }

  async index(req, res) {
    // Preparar datos para la vista
    const data = {
      titulo: 'Mi Aplicación',
      mensaje: '¡Bienvenido!',
      empresa: 'Mi Empresa',
      anioActual: new Date(),
      usuarios: [
        { nombre: 'Juan Pérez', email: 'juan@example.com', activo: true },
        { nombre: 'María López', email: 'maria@example.com', activo: false },
        { nombre: 'Carlos García', email: 'carlos@example.com', activo: true }
      ]
    };

    // Renderizar y enviar la vista
    this.render(res, 'home', data);
  }
}

module.exports = HomeController;
```

## Layouts y Partials

### ¿Qué son los layouts y partials?

Los layouts y partials son una forma de reutilizar código HTML común en varias vistas. Es como tener plantillas que puedes usar como base para múltiples páginas.

### Crear un layout base

Crea un archivo `./views/layouts/main.html`:

```html
<!DOCTYPE html>
<html>
<head>
    <title>{{titulo}}</title>
    <meta charset="UTF-8">
    <link rel="stylesheet" href="/css/style.css">
</head>
<body>
    {{include:partials/header}}

    <main>
        {{content}}
    </main>

    {{include:partials/footer}}

    <script src="/js/app.js"></script>
</body>
</html>
```

### Utilizar el layout en una vista

```javascript
// En tu controlador
async index(req, res) {
  const data = {
    titulo: 'Página Principal',
    usuarios: [...]
  };

  // Renderizar con layout
  this.render(res, 'home', data, {
    layout: 'layouts/main'
  });
}
```

## Filtros Disponibles

ViewEngine incluye varios filtros por defecto que puedes usar para transformar tus datos:

- `escape` - Escapa caracteres HTML para prevenir XSS
- `upper` - Convierte texto a mayúsculas
- `lower` - Convierte texto a minúsculas
- `capitalize` - Capitaliza la primera letra
- `date` - Formatea fechas
- `truncate` - Trunca texto a una longitud específica

### Ejemplos de uso de filtros:

```html
<p>{{descripcion|truncate:100,'... más'}}</p>
<p>{{fechaCreacion|date:'DD/MM/YYYY HH:mm'}}</p>
<p>{{mensaje|escape}}</p>
```

## Helpers Disponibles

ViewEngine incluye helpers por defecto que puedes usar como funciones en tus vistas:

- `formatDate` - Formatea fechas
- `isEven` - Verifica si un número es par
- `count` - Cuenta elementos en un array

### Ejemplos de uso de helpers:

```html
<p>Total de usuarios: {{count(usuarios)}}</p>
<p>{{formatDate('now', 'DD/MM/YYYY')}}</p>
```

## Registro de Filtros Personalizados

Puedes registrar filtros personalizados para extender la funcionalidad:

```javascript
// En tu controlador o en la configuración de la aplicación
const viewEngine = this.getViewEngine();
viewEngine.addFilter('currency', (value) => {
  return '$' + parseFloat(value).toFixed(2);
});

viewEngine.addFilter('pluralize', (value, singular = '', plural = 's') => {
  return value === 1 ? singular : plural;
});
```

## Registro de Helpers Personalizados

También puedes registrar helpers personalizados:

```javascript
// En tu controlador o en la configuración de la aplicación
const viewEngine = this.getViewEngine();
viewEngine.addHelper('gravatar', (email, size = 80) => {
  const hash = require('crypto').createHash('md5').update(email).digest('hex');
  return `https://www.gravatar.com/avatar/${hash}?s=${size}`;
});
```

## Validación de Sintaxis

ViewEngine puede validar la sintaxis de las vistas para ayudarte a encontrar errores:

```javascript
// Activar validación de sintaxis
const html = this.view('home', data, { validateSyntax: true });
```

## Buenas Prácticas

### 1. Organización

Mantén tus vistas organizadas en subdirectorios según la funcionalidad:

```
views/
├── home/
│   ├── index.html
│   └── about.html
├── users/
│   ├── list.html
│   └── profile.html
├── layouts/
│   └── main.html
└── partials/
    ├── header.html
    └── footer.html
```

### 2. Reutilización

Usa partials para componentes repetitivos como encabezados, menús y pies de página.

### 3. Seguridad

Utiliza el filtro `escape` para prevenir XSS cuando muestres contenido que proviene de usuarios:

```html
<p>{{mensaje|escape}}</p>
```

### 4. Performance

Habilita el cache para vistas compiladas en producción para mejorar el rendimiento.

### 5. Consistencia

Usa una convención de nomenclatura consistente para vistas, layouts y partials.

## Consejos para Principiantes

1. **Empieza simple**: Comienza con vistas básicas que solo muestren variables antes de intentar usar condicionales y bucles
2. **Prueba constantemente**: Verifica que tus vistas se rendericen correctamente con diferentes conjuntos de datos
3. **Usa layouts**: Aprovecha los layouts para evitar repetir código HTML común
4. **Reutiliza partials**: Crea partials para componentes que se repiten en varias páginas
5. **Valida la sintaxis**: Usa la validación de sintaxis durante el desarrollo para encontrar errores rápidamente
6. **Cuida la seguridad**: Siempre escapa contenido que proviene de usuarios
7. **Organiza tu código**: Mantén tus vistas limpias y bien estructuradas
8. **Documenta tu código**: Añade comentarios en vistas complejas para facilitar la comprensión

## Ejemplo Completo

### Vista: `./views/users/list.html`

```html
{{include:partials/header}}
<div class="container">
    <h1>{{titulo}}</h1>

    {{if mensaje}}
        <div class="alert alert-{{mensaje.tipo}}">{{mensaje.texto}}</div>
    {{endif}}

    <div class="users-list">
    {{foreach:usuarios}}
        <div class="user-card">
            <h3>{{item.nombre}}</h3>
            <p>{{item.email}}</p>
            <p class="{{if item.activo}}activo{{else}}inactivo{{endif}}">
                {{if item.activo}}Activo{{else}}Inactivo{{endif}}
            </p>
            <a href="/users/{{item.id}}/edit">Editar</a>
        </div>
    {{endforeach}}
    </div>
</div>
{{include:partials/footer}}
```

### Controlador:

```javascript
class UserController extends ControllerBase {
  async list(req, res) {
    try {
      const usuarios = await this.userModel.find({});

      const data = {
        titulo: 'Lista de Usuarios',
        usuarios: usuarios,
        mensaje: {
          texto: 'Usuarios cargados correctamente',
          tipo: 'success'
        }
      };

      this.render(res, 'users/list', data);
    } catch (error) {
      this.json(res, { error: error.message }, 500);
    }
  }
}
```

## Conclusión

ViewEngine proporciona un sistema robusto y flexible para crear vistas dinámicas en el framework JERK. Con su sintaxis intuitiva y características como layouts, partials, filtros y helpers, puedes crear interfaces de usuario ricas y mantenibles.

Al seguir las buenas prácticas y consejos mencionados en esta guía, podrás aprovechar al máximo ViewEngine para crear vistas atractivas y funcionales que mejoren la experiencia de usuario en tu aplicación.