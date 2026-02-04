# Manual de Creación de Vistas sin ViewEngine en JERK Framework

## Introducción

Las vistas son una parte fundamental del patrón MVC (Modelo-Vista-Controlador) que utiliza el framework JERK. Imagina que tu aplicación web es como una revista: los modelos son como los artículos (la información), los controladores son como los editores (la lógica que decide qué artículos publicar), y las vistas son como las páginas impresas (lo que realmente ven los lectores).

Este manual explica cómo crear vistas en el framework JERK sin utilizar el motor de vistas ViewEngine, escribiendo directamente HTML con interpolación de variables JavaScript. Esta aproximación ofrece más control directo sobre el HTML generado y puede ser útil en ciertos escenarios donde necesitas un control más preciso sobre el contenido.

### ¿Por qué usar vistas sin ViewEngine?

Aunque ViewEngine es una herramienta poderosa, hay situaciones donde escribir vistas directamente puede ser beneficioso:

1. **Control total**: Tienes control completo sobre el HTML generado
2. **Personalización**: Puedes crear soluciones específicas para necesidades particulares
3. **Rendimiento**: En algunos casos, puede ser más ligero que usar un motor de plantillas
4. **Flexibilidad**: Puedes implementar tu propia lógica de renderizado
5. **Aprendizaje**: Te ayuda a entender mejor cómo funciona la generación de HTML dinámico

## Configuración Inicial

Cuando no se utiliza ViewEngine, las vistas se pueden crear como cadenas de texto o archivos HTML estáticos con interpolación manual de variables. Esta aproximación requiere más trabajo manual pero te da control total sobre el proceso.

## Creación de Vistas como Cadenas de Texto

### Método Básico: Interpolación Directa

La forma más directa de crear vistas sin ViewEngine es mediante cadenas de texto con interpolación de variables. Este método es ideal para vistas simples o cuando necesitas un control muy específico sobre el HTML generado.

```javascript
class HomeController {
  // Método para generar HTML directamente
  generateHomeView(data) {
    const { titulo, usuarios = [], mensaje } = data;

    return `
      <!DOCTYPE html>
      <html>
      <head>
          <title>${this.escapeHTML(titulo)}</title>
          <meta charset="UTF-8">
      </head>
      <body>
          <header>
              <h1>${this.escapeHTML(titulo)}</h1>
          </header>

          <main>
              ${mensaje ? `<div class="alert">${this.escapeHTML(mensaje)}</div>` : ''}

              <section>
                  <h2>Usuarios</h2>
                  <ul>
                      ${usuarios.map(usuario => `
                          <li>
                              <strong>${this.escapeHTML(usuario.nombre)}</strong> -
                              ${this.escapeHTML(usuario.email)}
                              <span class="${usuario.activo ? 'activo' : 'inactivo'}">
                                  (${usuario.activo ? 'Activo' : 'Inactivo'})
                              </span>
                          </li>
                      `).join('')}
                  </ul>
              </section>
          </main>
      </body>
      </html>
    `;
  }

  // Método para escapar HTML y prevenir XSS
  escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  // Método para renderizar la vista
  renderView(res, htmlContent) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(htmlContent);
  }

  // Método del controlador
  async index(req, res) {
    const data = {
      titulo: 'Mi Aplicación',
      mensaje: '¡Bienvenido!',
      usuarios: [
        { nombre: 'Juan Pérez', email: 'juan@example.com', activo: true },
        { nombre: 'María López', email: 'maria@example.com', activo: false },
        { nombre: 'Carlos García', email: 'carlos@example.com', activo: true }
      ]
    };

    const html = this.generateHomeView(data);
    this.renderView(res, html);
  }
}

module.exports = HomeController;
```

### ¿Qué hace este código?

Este ejemplo demuestra cómo:
1. Recibir datos en una función
2. Insertar esos datos en una plantilla HTML
3. Escapar el contenido para prevenir XSS
4. Generar HTML dinámico
5. Enviar la respuesta al cliente

## Uso de Funciones de Plantilla

### Crear funciones reutilizables para componentes

Una mejor práctica es crear funciones reutilizables para componentes comunes. Esto te permite construir vistas complejas de manera modular.

```javascript
class ViewRenderer {
  // Función para generar un componente de alerta
  static renderAlert(message, type = 'info') {
    return `
      <div class="alert alert-${this.escapeHTML(type)}">
        ${this.escapeHTML(message)}
      </div>
    `;
  }

  // Función para generar una tarjeta de usuario
  static renderUserCard(user) {
    const statusClass = user.activo ? 'activo' : 'inactivo';
    const statusText = user.activo ? 'Activo' : 'Inactivo';

    return `
      <div class="user-card">
        <h3>${this.escapeHTML(user.nombre)}</h3>
        <p>${this.escapeHTML(user.email)}</p>
        <p class="${statusClass}">${statusText}</p>
        <a href="/users/${encodeURIComponent(user.id || '')}/edit">Editar</a>
      </div>
    `;
  }

  // Función para generar una lista de usuarios
  static renderUserList(users) {
    if (!Array.isArray(users) || users.length === 0) {
      return '<p>No hay usuarios disponibles</p>';
    }

    return `
      <div class="users-grid">
        ${users.map(user => this.renderUserCard(user)).join('')}
      </div>
    `;
  }

  // Función para escapar HTML
  static escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  // Función para sanitizar URLs
  static sanitizeURL(url) {
    try {
      new URL(url);
      return url;
    } catch (e) {
      return '#';
    }
  }
}

// Uso en un controlador
class UserController {
  async list(req, res) {
    try {
      // Suponiendo que tienes un modelo de usuarios
      const usuarios = [
        { id: 1, nombre: 'Juan Pérez', email: 'juan@example.com', activo: true },
        { id: 2, nombre: 'María López', email: 'maria@example.com', activo: false }
      ];

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Lista de Usuarios</title>
          <meta charset="UTF-8">
          <style>
            .user-card { border: 1px solid #ccc; padding: 10px; margin: 10px 0; }
            .activo { color: green; }
            .inactivo { color: red; }
            .alert { padding: 10px; margin: 10px 0; border-radius: 4px; }
            .alert-info { background-color: #d1ecf1; border-color: #bee5eb; }
          </style>
        </head>
        <body>
          <h1>Lista de Usuarios</h1>
          ${ViewRenderer.renderUserList(usuarios)}
        </body>
        </html>
      `;

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Error interno del servidor');
    }
  }
}
```

### Beneficios de este enfoque:

1. **Reutilización**: Puedes usar los mismos componentes en diferentes vistas
2. **Mantenimiento**: Cambiar un componente afecta a todas las vistas que lo usan
3. **Claridad**: El código es más legible y organizado
4. **Seguridad**: El escaping se maneja en un solo lugar

## Lectura y Procesamiento de Archivos HTML

### Cargar vistas desde archivos estáticos

Otra opción es crear vistas como archivos HTML separados y luego procesarlos con variables. Esto puede ser útil para vistas más complejas o cuando prefieres mantener el HTML separado del código JavaScript.

```javascript
const fs = require('fs').promises;
const path = require('path');

class StaticViewRenderer {
  constructor(viewsPath = './views') {
    this.viewsPath = viewsPath;
  }

  // Método para leer y procesar una vista
  async renderView(viewName, data = {}) {
    // Construir la ruta del archivo
    const viewPath = path.join(this.viewsPath, `${viewName}.html`);

    try {
      // Leer el archivo de vista
      let template = await fs.readFile(viewPath, 'utf8');

      // Reemplazar variables en el template
      template = this.replaceVariables(template, data);

      return template;
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error(`Vista no encontrada: ${viewPath}`);
      }
      throw error;
    }
  }

  // Método para reemplazar variables en el template
  replaceVariables(template, data) {
    // Reemplazar variables simples: {{variable}}
    template = template.replace(/\{\{(\w+)\}\}/g, (match, varName) => {
      const value = data[varName];
      return value !== undefined ? this.escapeHTML(String(value)) : match;
    });

    // Reemplazar variables anidadas: {{objeto.propiedad}}
    template = template.replace(/\{\{([\w\.]+)\}\}/g, (match, varPath) => {
      const value = this.getNestedValue(data, varPath);
      return value !== undefined ? this.escapeHTML(String(value)) : match;
    });

    return template;
  }

  // Método para obtener valores anidados
  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }

  // Método para escapar HTML
  escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }
}

// Uso en un controlador
class ProductController {
  constructor() {
    this.viewRenderer = new StaticViewRenderer('./views');
  }

  async showProducts(req, res) {
    try {
      const products = [
        { id: 1, name: 'Producto 1', price: 10.99, inStock: true },
        { id: 2, name: 'Producto 2', price: 24.99, inStock: false }
      ];

      const data = {
        title: 'Productos Disponibles',
        products: products,
        currentDate: new Date().toLocaleDateString()
      };

      const html = await this.viewRenderer.renderView('products/index', data);

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Error interno del servidor');
    }
  }
}
```

### Archivo de vista: `./views/products/index.html`

```html
<!DOCTYPE html>
<html>
<head>
    <title>{{title}}</title>
    <meta charset="UTF-8">
    <style>
        .product-card { border: 1px solid #ddd; padding: 15px; margin: 10px 0; }
        .in-stock { color: green; }
        .out-of-stock { color: red; }
    </style>
</head>
<body>
    <h1>{{title}}</h1>
    <p>Fecha actual: {{currentDate}}</p>

    <div class="products-container">
        <!-- Aquí se insertarían los productos -->
    </div>
</body>
</html>
```

## Manejo Avanzado de Condicionales y Bucles

### Implementación de lógica de plantilla más compleja

Para vistas más complejas, puedes implementar tu propio sistema de condicionales y bucles:

```javascript
class AdvancedTemplateRenderer {
  // Método para procesar condicionales
  static processConditionals(template, data) {
    // Procesar condicionales: {{if variable}}contenido{{endif}}
    const ifPattern = /\{\{if\s+([\w\.]+)\}\}(.*?)\{\{endif\}\}/gs;

    return template.replace(ifPattern, (match, varPath, content) => {
      const value = this.getNestedValue(data, varPath);
      return value ? content : '';
    });
  }

  // Método para procesar bucles
  static processLoops(template, data) {
    // Procesar bucles: {{foreach:array}}contenido{{endforeach}}
    const foreachPattern = /\{\{foreach:(\w+)\}\}(.*?)\{\{endforeach\}\}/gs;

    return template.replace(foreachPattern, (match, arrayName, content) => {
      const array = data[arrayName];
      if (!Array.isArray(array)) return '';

      return array.map(item => {
        // Reemplazar variables del ítem en el contenido del bucle
        let itemContent = content;

        // Reemplazar variables del ítem (ej. {{item.nombre}})
        for (const [key, value] of Object.entries(item)) {
          const regex = new RegExp(`{{item\\.${key}}}`, 'g');
          itemContent = itemContent.replace(regex, this.escapeHTML(String(value)));
        }

        return itemContent;
      }).join('');
    });
  }

  // Método para obtener valores anidados
  static getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }

  // Método para escapar HTML
  static escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  // Método principal para renderizar plantilla
  static render(template, data) {
    // Procesar bucles primero
    template = this.processLoops(template, data);

    // Luego procesar condicionales
    template = this.processConditionals(template, data);

    // Finalmente reemplazar variables simples
    template = template.replace(/\{\{(\w+)\}\}/g, (match, varName) => {
      const value = data[varName];
      return value !== undefined ? this.escapeHTML(String(value)) : match;
    });

    return template;
  }
}
```

## Seguridad y Consideraciones

### 1. Prevención de XSS (Cross-Site Scripting)

La seguridad es crucial cuando creas vistas sin ViewEngine. Siempre debes escapar los datos que vienen del usuario antes de insertarlos en HTML:

```javascript
class SecureRenderer {
  static escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  static sanitizeInput(input) {
    // Sanitizar URLs
    if (typeof input === 'string' && input.startsWith('http')) {
      try {
        new URL(input);
        return input;
      } catch (e) {
        return '#';
      }
    }

    // Escapar otros tipos de entrada
    return this.escapeHTML(input);
  }
}
```

### 2. Validación de datos

Valida los datos antes de procesarlos para evitar errores y vulnerabilidades:

```javascript
class ValidatedRenderer {
  static validateData(data, schema) {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field];

      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field} es requerido`);
      }

      if (value && rules.type && typeof value !== rules.type) {
        errors.push(`${field} debe ser de tipo ${rules.type}`);
      }

      if (value && rules.maxLength && String(value).length > rules.maxLength) {
        errors.push(`${field} excede la longitud máxima de ${rules.maxLength} caracteres`);
      }
    }

    if (errors.length > 0) {
      throw new Error(`Errores de validación: ${errors.join(', ')}`);
    }

    return true;
  }

  static renderWithValidation(template, data, schema) {
    this.validateData(data, schema);
    return this.render(template, data);
  }

  static render(template, data) {
    // Lógica de renderizado aquí
    return template.replace(/\{\{(\w+)\}\}/g, (match, varName) => {
      const value = data[varName];
      return value !== undefined ? this.escapeHTML(String(value)) : match;
    });
  }

  static escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }
}
```

## Ejemplo Completo de Controlador sin ViewEngine

```javascript
const fs = require('fs').promises;
const path = require('path');

class ContactController {
  constructor() {
    this.viewsPath = './views';
  }

  // Método para escapar HTML
  escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  // Método para renderizar formulario de contacto
  async showContactForm(req, res) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
          <title>Contacto</title>
          <meta charset="UTF-8">
          <style>
              .form-group { margin-bottom: 15px; }
              label { display: block; margin-bottom: 5px; }
              input, textarea { width: 100%; padding: 8px; }
              button { padding: 10px 20px; background: #007cba; color: white; border: none; cursor: pointer; }
          </style>
      </head>
      <body>
          <h1>Contáctanos</h1>
          <form method="POST" action="/contact">
              <div class="form-group">
                  <label for="name">Nombre:</label>
                  <input type="text" id="name" name="name" required>
              </div>
              <div class="form-group">
                  <label for="email">Email:</label>
                  <input type="email" id="email" name="email" required>
              </div>
              <div class="form-group">
                  <label for="message">Mensaje:</label>
                  <textarea id="message" name="message" rows="5" required></textarea>
              </div>
              <button type="submit">Enviar</button>
          </form>
      </body>
      </html>
    `;

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  }

  // Método para procesar el envío del formulario
  async processContact(req, res) {
    // Aquí iría la lógica para procesar los datos del formulario
    // Por simplicidad, solo mostramos un mensaje de éxito

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
          <title>Gracias</title>
          <meta charset="UTF-8">
      </head>
      <body>
          <h1>¡Gracias por contactarnos!</h1>
          <p>Su mensaje ha sido recibido correctamente.</p>
          <a href="/">Volver al inicio</a>
      </body>
      </html>
    `;

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  }
}

module.exports = ContactController;
```

## Ventajas y Desventajas

### Ventajas de no usar ViewEngine:

1. **Mayor control directo**: Tienes control total sobre el HTML generado
2. **Menor sobrecarga**: No hay dependencias adicionales ni procesamiento intermedio
3. **Flexibilidad**: Puedes implementar tu propia lógica de renderizado
4. **Personalización**: Puedes usar cualquier biblioteca de plantillas externa
5. **Transparencia**: Puedes ver exactamente qué HTML se está generando

### Desventajas de no usar ViewEngine:

1. **Más código boilerplate**: Necesitas escribir más código para tareas comunes
2. **Mayor riesgo de XSS**: Debes manejar manualmente la seguridad
3. **Menos funcionalidades integradas**: No tienes filtros, helpers o layouts predefinidos
4. **Mayor complejidad**: Las vistas complejas con lógica condicional requieren más trabajo
5. **Menos reutilización**: Puedes tener que repetir código común en varias vistas

## Buenas Prácticas

### 1. Seguridad Primero

Siempre escapa el contenido que proviene de usuarios:

```javascript
// MAL - Vulnerable a XSS
const html = `<p>${userInput}</p>`;

// BIEN - Seguro contra XSS
const html = `<p>${this.escapeHTML(userInput)}</p>`;
```

### 2. Modularidad

Divide tu código en funciones pequeñas y reutilizables:

```javascript
// Buena práctica: Funciones pequeñas y específicas
function renderUserCard(user) {
  return `<div class="user">${this.escapeHTML(user.name)}</div>`;
}

function renderUserList(users) {
  return users.map(user => renderUserCard(user)).join('');
}
```

### 3. Validación de Datos

Valida los datos antes de usarlos en las vistas:

```javascript
function validateUserData(data) {
  if (!data.name || typeof data.name !== 'string') {
    throw new Error('Nombre inválido');
  }
  // ... más validaciones
}
```

### 4. Manejo de Errores

Implementa manejo de errores adecuado:

```javascript
async renderView(viewName, data) {
  try {
    // Lógica de renderizado
  } catch (error) {
    // Loggear el error
    console.error('Error al renderizar vista:', error);
    // Devolver una vista de error
    return this.renderErrorView(error);
  }
}
```

## Consejos para Principiantes

1. **Empieza simple**: Comienza con vistas básicas que solo muestren variables antes de intentar usar lógica compleja
2. **Cuida la seguridad**: Aprende sobre XSS y cómo prevenirlo desde el principio
3. **Usa funciones**: Divide tu código en funciones pequeñas para mejorar la legibilidad
4. **Prueba constantemente**: Verifica que tus vistas se rendericen correctamente con diferentes conjuntos de datos
5. **Valida entradas**: Siempre valida los datos que recibes antes de usarlos en vistas
6. **Escapa contenido**: Escapa todo contenido que provenga de usuarios o fuentes externas
7. **Organiza tu código**: Mantén tus funciones de renderizado en un lugar lógico
8. **Documenta tu código**: Añade comentarios explicativos, especialmente para lógica compleja
9. **Considera alternativas**: Evalúa si ViewEngine o otra solución podría ser más adecuada para tu caso
10. **Sé consistente**: Sigue patrones similares en todas tus vistas

## Conclusión

Crear vistas sin ViewEngine ofrece un control más directo sobre la generación de HTML, pero requiere más atención a la seguridad y la implementación de funcionalidades comunes. Esta aproximación puede ser útil para aplicaciones simples o cuando necesitas un control muy específico sobre la salida HTML.

Al seguir las buenas prácticas y consejos mencionados en esta guía, podrás crear vistas seguras y eficientes sin depender de motores de plantillas externos. Recuerda que la seguridad es primordial, especialmente cuando manejas datos que provienen de usuarios o fuentes externas.