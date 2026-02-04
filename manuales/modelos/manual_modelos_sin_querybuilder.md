# Manual de Creación de Modelos sin QueryBuilder en JERK Framework

## Introducción

Los modelos son una parte fundamental del patrón MVC (Modelo-Vista-Controlador) que utiliza el framework JERK. Imagina que tu aplicación web es como una biblioteca: los modelos son como los libros mismos, conteniendo la información real que necesitas almacenar y recuperar. Los modelos se encargan de interactuar con tu base de datos para guardar, leer, actualizar y eliminar información.

Este manual explica cómo crear modelos en el framework JERK sin utilizar QueryBuilder, escribiendo directamente consultas SQL. Aunque esta aproximación requiere más cuidado para evitar inyecciones SQL, puede ser útil en ciertos casos donde necesitas un control más directo sobre las consultas.

### ¿Por qué usar modelos sin QueryBuilder?

Aunque QueryBuilder es una herramienta poderosa, hay situaciones donde escribir consultas SQL directamente puede ser beneficioso:

1. **Control total**: Tienes control completo sobre la consulta SQL que se ejecuta
2. **Consultas complejas**: Para consultas SQL muy específicas o complejas que pueden ser difíciles de construir con QueryBuilder
3. **Rendimiento**: En algunos casos, las consultas escritas manualmente pueden ser más eficientes
4. **Familiaridad**: Si ya conoces bien SQL, puede ser más rápido escribir consultas directamente

## Conceptos Básicos de Modelos

### ¿Qué es un modelo?

Un modelo en JERK es una clase que representa una entidad de tu aplicación (como usuarios, productos, artículos, etc.) y se encarga de todas las operaciones relacionadas con la base de datos para esa entidad. Por ejemplo, si tienes una aplicación de blog, podrías tener modelos para Artículos, Autores, Comentarios, etc.

### Relación con la base de datos

Cada modelo típicamente corresponde a una tabla en tu base de datos. Por ejemplo, un modelo `Usuario` podría corresponder a una tabla `usuarios` en tu base de datos con columnas como `id`, `nombre`, `email`, `fecha_registro`, etc.

## Estructura Básica de un Modelo sin QueryBuilder

Un modelo básico sin QueryBuilder extiende la clase `ModelBase` y construye consultas SQL directamente:

```javascript
const ModelBase = require('../lib/mvc/modelBase');

class UsuarioModel extends ModelBase {
  constructor(options = {}) {
    super(options);
  }

  // Método para crear un nuevo usuario
  async crearUsuario(datos) {
    try {
      // Validar los datos antes de insertar
      if (!datos.nombre || !datos.email) {
        throw new Error('Nombre y email son campos obligatorios');
      }

      // Construir la consulta SQL de forma segura
      const columnas = Object.keys(datos).join(', ');
      const placeholders = Object.keys(datos).map(() => '?').join(', ');
      const query = `INSERT INTO ${this.tableName} (${columnas}) VALUES (${placeholders})`;
      const params = Object.values(datos);

      // Ejecutar la consulta a través del adaptador
      const resultado = await this.adapter.query(query, params);

      // Obtener el registro recién insertado
      const nuevoUsuario = await this.obtenerPorId(resultado.insertId || resultado.lastInsertRowid);

      return nuevoUsuario;
    } catch (error) {
      throw new Error(`Error al crear usuario: ${error.message}`);
    }
  }

  // Método para obtener todos los usuarios
  async obtenerTodos() {
    try {
      // Consulta simple para obtener todos los registros
      const query = `SELECT * FROM ${this.tableName}`;
      const resultado = await this.adapter.query(query, []);

      return resultado;
    } catch (error) {
      throw new Error(`Error al obtener usuarios: ${error.message}`);
    }
  }

  // Método para obtener un usuario por ID
  async obtenerPorId(id) {
    try {
      // Consulta con parámetros para evitar inyección SQL
      const query = `SELECT * FROM ${this.tableName} WHERE id = ?`;
      const resultado = await this.adapter.query(query, [id]);

      return resultado.length > 0 ? resultado[0] : null;
    } catch (error) {
      throw new Error(`Error al obtener usuario por ID: ${error.message}`);
    }
  }

  // Método para obtener usuarios con filtros
  async obtenerPorFiltros(filtros) {
    try {
      // Construir la cláusula WHERE dinámicamente
      const condiciones = [];
      const params = [];

      for (const [campo, valor] of Object.entries(filtros)) {
        condiciones.push(`${campo} = ?`);
        params.push(valor);
      }

      let query = `SELECT * FROM ${this.tableName}`;
      if (condiciones.length > 0) {
        query += ` WHERE ${condiciones.join(' AND ')}`;
      }

      const resultado = await this.adapter.query(query, params);

      return resultado;
    } catch (error) {
      throw new Error(`Error al obtener usuarios con filtros: ${error.message}`);
    }
  }

  // Método para actualizar un usuario
  async actualizarUsuario(id, datos) {
    try {
      // Validar que haya datos para actualizar
      if (Object.keys(datos).length === 0) {
        throw new Error('No se proporcionaron datos para actualizar');
      }

      // Construir la cláusula SET dinámicamente
      const sets = Object.keys(datos).map(campo => `${campo} = ?`).join(', ');
      const params = [...Object.values(datos), id]; // Los valores a actualizar + el ID para WHERE

      const query = `UPDATE ${this.tableName} SET ${sets} WHERE id = ?`;

      // Ejecutar la consulta a través del adaptador
      const resultado = await this.adapter.query(query, params);

      // Retornar el número de filas afectadas
      return resultado.affectedRows || resultado.changes || 0;
    } catch (error) {
      throw new Error(`Error al actualizar usuario: ${error.message}`);
    }
  }

  // Método para eliminar un usuario
  async eliminarUsuario(id) {
    try {
      // Consulta para eliminar un registro por ID
      const query = `DELETE FROM ${this.tableName} WHERE id = ?`;
      const resultado = await this.adapter.query(query, [id]);

      // Retornar el número de filas afectadas
      return resultado.affectedRows || resultado.changes || 0;
    } catch (error) {
      throw new Error(`Error al eliminar usuario: ${error.message}`);
    }
  }

  // Método para contar usuarios
  async contarUsuarios(condiciones = {}) {
    try {
      let query = `SELECT COUNT(*) as total FROM ${this.tableName}`;
      const params = [];

      if (Object.keys(condiciones).length > 0) {
        const condicionesSQL = [];
        for (const [campo, valor] of Object.entries(condiciones)) {
          condicionesSQL.push(`${campo} = ?`);
          params.push(valor);
        }
        query += ` WHERE ${condicionesSQL.join(' AND ')}`;
      }

      const resultado = await this.adapter.query(query, params);

      return resultado[0]?.total || 0;
    } catch (error) {
      throw new Error(`Error al contar usuarios: ${error.message}`);
    }
  }

  // Método para buscar usuarios con paginación
  async buscarUsuariosPaginado(pagina = 1, limite = 10, busqueda = '') {
    try {
      // Calcular offset
      const offset = (pagina - 1) * limite;

      let query = `SELECT * FROM ${this.tableName}`;
      const params = [];

      // Si hay texto de búsqueda, buscar en campos relevantes
      if (busqueda) {
        query += ` WHERE nombre LIKE ? OR email LIKE ?`;
        params.push(`%${busqueda}%`, `%${busqueda}%`);
      }

      // Añadir ordenamiento y paginación
      query += ` ORDER BY id DESC LIMIT ? OFFSET ?`;
      params.push(limite, offset);

      const usuarios = await this.adapter.query(query, params);

      // Contar total de registros para calcular páginas
      let countQuery = `SELECT COUNT(*) as total FROM ${this.tableName}`;
      let countParams = [];

      if (busqueda) {
        countQuery += ` WHERE nombre LIKE ? OR email LIKE ?`;
        countParams.push(`%${busqueda}%`, `%${busqueda}%`);
      }

      const countResult = await this.adapter.query(countQuery, countParams);
      const total = countResult[0]?.total || 0;
      const totalPages = Math.ceil(total / limite);

      return {
        usuarios,
        pagina,
        limite,
        total,
        totalPages,
        hasNext: pagina < totalPages,
        hasPrev: pagina > 1
      };
    } catch (error) {
      throw new Error(`Error al buscar usuarios paginados: ${error.message}`);
    }
  }
}

module.exports = UsuarioModel;
```

### Desglose de la estructura:

- `require('../lib/mvc/modelBase')`: Importa la clase base para modelos
- `extends ModelBase`: Hace que nuestro modelo herede funcionalidades comunes
- `constructor()`: Inicializa el modelo con las opciones proporcionadas
- Métodos CRUD: Implementan las operaciones básicas (Crear, Leer, Actualizar, Eliminar)

## Operaciones CRUD sin QueryBuilder

Las operaciones CRUD (Crear, Leer, Actualizar, Eliminar) son las operaciones fundamentales que puedes realizar con cualquier modelo. Veamos cómo se implementan sin QueryBuilder:

### 1. Crear (Create)

La operación de creación inserta nuevos registros en la base de datos:

```javascript
async crearUsuario(datos) {
  try {
    // Validar los datos antes de insertar
    if (!datos.nombre || !datos.email) {
      throw new Error('Nombre y email son campos obligatorios');
    }

    // Construir la consulta SQL de forma segura
    const columnas = Object.keys(datos).join(', ');
    const placeholders = Object.keys(datos).map(() => '?').join(', ');
    const query = `INSERT INTO ${this.tableName} (${columnas}) VALUES (${placeholders})`;
    const params = Object.values(datos);

    // Ejecutar la consulta a través del adaptador
    const resultado = await this.adapter.query(query, params);

    // Obtener el registro recién insertado
    const nuevoUsuario = await this.obtenerPorId(resultado.insertId || resultado.lastInsertRowid);

    return nuevoUsuario;
  } catch (error) {
    throw new Error(`Error al crear usuario: ${error.message}`);
  }
}
```

**Importante**: Observa cómo usamos marcadores de posición (`?`) en lugar de concatenar directamente los valores en la consulta SQL. Esto previene inyecciones SQL.

### 2. Leer (Read)

La operación de lectura recupera información de la base de datos:

```javascript
// Obtener todos los registros
async obtenerTodos() {
  try {
    // Consulta simple para obtener todos los registros
    const query = `SELECT * FROM ${this.tableName}`;
    const resultado = await this.adapter.query(query, []);

    return resultado;
  } catch (error) {
    throw new Error(`Error al obtener usuarios: ${error.message}`);
  }
}

// Obtener un registro específico
async obtenerPorId(id) {
  try {
    // Consulta con parámetros para evitar inyección SQL
    const query = `SELECT * FROM ${this.tableName} WHERE id = ?`;
    const resultado = await this.adapter.query(query, [id]);

    return resultado.length > 0 ? resultado[0] : null;
  } catch (error) {
    throw new Error(`Error al obtener usuario por ID: ${error.message}`);
  }
}
```

### 3. Actualizar (Update)

La operación de actualización modifica registros existentes:

```javascript
async actualizarUsuario(id, datos) {
  try {
    // Validar que haya datos para actualizar
    if (Object.keys(datos).length === 0) {
      throw new Error('No se proporcionaron datos para actualizar');
    }

    // Construir la cláusula SET dinámicamente
    const sets = Object.keys(datos).map(campo => `${campo} = ?`).join(', ');
    const params = [...Object.values(datos), id]; // Los valores a actualizar + el ID para WHERE

    const query = `UPDATE ${this.tableName} SET ${sets} WHERE id = ?`;

    // Ejecutar la consulta a través del adaptador
    const resultado = await this.adapter.query(query, params);

    // Retornar el número de filas afectadas
    return resultado.affectedRows || resultado.changes || 0;
  } catch (error) {
    throw new Error(`Error al actualizar usuario: ${error.message}`);
  }
}
```

### 4. Eliminar (Delete)

La operación de eliminación borra registros de la base de datos:

```javascript
async eliminarUsuario(id) {
  try {
    // Consulta para eliminar un registro por ID
    const query = `DELETE FROM ${this.tableName} WHERE id = ?`;
    const resultado = await this.adapter.query(query, [id]);

    // Retornar el número de filas afectadas
    return resultado.affectedRows || resultado.changes || 0;
  } catch (error) {
    throw new Error(`Error al eliminar usuario: ${error.message}`);
  }
}
```

## Consultas Avanzadas sin QueryBuilder

Aunque no uses QueryBuilder, puedes construir consultas más complejas:

### Consultas con condiciones múltiples

```javascript
async buscarUsuarios(nombre, edadMinima) {
  try {
    let query = `SELECT * FROM ${this.tableName} WHERE nombre LIKE ?`;
    let params = [`%${nombre}%`];

    if (edadMinima) {
      query += ` AND edad >= ?`;
      params.push(edadMinima);
    }

    const resultado = await this.adapter.query(query, params);
    return resultado;
  } catch (error) {
    throw new Error(`Error al buscar usuarios: ${error.message}`);
  }
}
```

### Consultas con ordenamiento y límites

```javascript
async obtenerUsuariosOrdenados(limit = 10, orderBy = 'nombre') {
  try {
    const query = `SELECT * FROM ${this.tableName} ORDER BY ${orderBy} ASC LIMIT ?`;
    const resultado = await this.adapter.query(query, [limit]);
    return resultado;
  } catch (error) {
    throw new Error(`Error al obtener usuarios ordenados: ${error.message}`);
  }
}
```

### Consultas con agrupación y funciones de agregación

```javascript
async contarUsuariosPorEstado() {
  try {
    const query = `SELECT estado, COUNT(*) as total FROM ${this.tableName} GROUP BY estado`;
    const resultado = await this.adapter.query(query, []);
    return resultado;
  } catch (error) {
    throw new Error(`Error al contar usuarios por estado: ${error.message}`);
  }
}
```

## Seguridad y Prevención de Inyecciones SQL

Cuando escribes consultas SQL directamente, es crucial prevenir inyecciones SQL. Aquí te explico cómo hacerlo:

### 1. Usar parámetros en lugar de concatenar valores

**MAL:**
```javascript
// ESTO ES INSEGURO - NO HAGAS ESTO
const query = `SELECT * FROM usuarios WHERE id = ${id}`;
```

**BIEN:**
```javascript
// ESTO ES SEGURO - USA PARÁMETROS
const query = `SELECT * FROM usuarios WHERE id = ?`;
const resultado = await this.adapter.query(query, [id]);
```

### 2. Validar y sanitizar entradas

```javascript
async crearUsuario(datos) {
  // Validar datos antes de insertar
  if (!datos.nombre || !datos.email) {
    throw new Error('Nombre y email son campos obligatorios');
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(datos.email)) {
    throw new Error('Formato de email inválido');
  }

  // Validar que el nombre no contenga caracteres peligrosos
  if (/['";<>]/.test(datos.nombre)) {
    throw new Error('Nombre contiene caracteres no permitidos');
  }

  try {
    const columnas = Object.keys(datos).join(', ');
    const placeholders = Object.keys(datos).map(() => '?').join(', ');
    const query = `INSERT INTO ${this.tableName} (${columnas}) VALUES (${placeholders})`;
    const params = Object.values(datos);

    const resultado = await this.adapter.query(query, params);
    return resultado;
  } catch (error) {
    throw new Error(`Error al crear usuario: ${error.message}`);
  }
}
```

### 3. Escapar caracteres especiales cuando sea necesario

```javascript
// Función para escapar caracteres especiales en cadenas SQL
function escaparSql(valor) {
  if (typeof valor !== 'string') return valor;
  
  return valor
    .replace(/\\/g, '\\\\')  // Escapar backslashes
    .replace(/'/g, "\\'")    // Escapar comillas simples
    .replace(/"/g, '\\"')    // Escapar comillas dobles
    .replace(/\0/g, '\\0')   // Escapar nulos
    .replace(/\n/g, '\\n')   // Escapar saltos de línea
    .replace(/\r/g, '\\r')   // Escapar retornos de carro
    .replace(/\x1a/g, '\\Z'); // Escapar EOF
}
```

## Buenas Prácticas sin QueryBuilder

### 1. Validación de datos

Siempre valida los datos antes de insertarlos o actualizarlos:

```javascript
async crearUsuario(datos) {
  // Validar datos antes de insertar
  if (!datos.nombre || !datos.email) {
    throw new Error('Nombre y email son campos obligatorios');
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(datos.email)) {
    throw new Error('Formato de email inválido');
  }

  // Validar que el nombre tenga longitud adecuada
  if (datos.nombre.length < 2 || datos.nombre.length > 50) {
    throw new Error('Nombre debe tener entre 2 y 50 caracteres');
  }

  try {
    const columnas = Object.keys(datos).join(', ');
    const placeholders = Object.keys(datos).map(() => '?').join(', ');
    const query = `INSERT INTO ${this.tableName} (${columnas}) VALUES (${placeholders})`;
    const params = Object.values(datos);

    const resultado = await this.adapter.query(query, params);
    return resultado;
  } catch (error) {
    throw new Error(`Error al crear usuario: ${error.message}`);
  }
}
```

### 2. Manejo de errores

Implementa un manejo de errores robusto:

```javascript
async obtenerPorId(id) {
  try {
    // Validar que el ID sea un número
    if (!Number.isInteger(Number(id))) {
      throw new Error('ID inválido');
    }

    const query = `SELECT * FROM ${this.tableName} WHERE id = ?`;
    const resultado = await this.adapter.query(query, [id]);
    
    if (resultado.length === 0) {
      return null; // Indicar que no se encontró el registro
    }

    return resultado[0];
  } catch (error) {
    // Registrar el error para fines de depuración
    console.error('Error al obtener usuario por ID:', error);
    throw new Error(`Error al obtener usuario: ${error.message}`);
  }
}
```

### 3. Uso de transacciones para operaciones múltiples

```javascript
async transferirSaldo(usuarioOrigenId, usuarioDestinoId, monto) {
  try {
    // Aquí usarías transacciones si tu adaptador las soporta
    // Esto es un ejemplo conceptual
    await this.actualizarUsuario(usuarioOrigenId, { saldo: this.calcularNuevoSaldoOrigen(usuarioOrigenId, monto) });
    await this.actualizarUsuario(usuarioDestinoId, { saldo: this.calcularNuevoSaldoDestino(usuarioDestinoId, monto) });
    
    return { success: true, message: 'Transferencia realizada exitosamente' };
  } catch (error) {
    throw new Error(`Error al transferir saldo: ${error.message}`);
  }
}
```

## Consejos para Principiantes

1. **Empieza simple**: Comienza con operaciones CRUD básicas antes de intentar consultas complejas
2. **Usa parámetros**: Siempre usa parámetros en lugar de concatenar valores directamente en las consultas
3. **Valida entradas**: Verifica que los datos que recibes sean válidos antes de usarlos
4. **Prueba constantemente**: Verifica que tus modelos funcionen correctamente con datos de prueba
5. **Usa nombres descriptivos**: Da nombres claros a tus métodos y variables
6. **Sé consistente**: Sigue patrones similares en todos tus modelos
7. **Documenta tu código**: Añade comentarios explicativos, especialmente para consultas complejas
8. **Maneja errores adecuadamente**: Implementa try-catch en todas las operaciones de base de datos
9. **Conoce SQL**: Familiarízate con los conceptos básicos de SQL para escribir consultas eficientes
10. **Practica la seguridad**: Asegúrate de entender cómo prevenir inyecciones SQL

## Comparación: Con vs Sin QueryBuilder

| Aspecto | Con QueryBuilder | Sin QueryBuilder |
|---------|------------------|------------------|
| Seguridad | Automática | Manual (requiere cuidado) |
| Legibilidad | Alta | Depende del desarrollador |
| Flexibilidad | Moderada | Máxima |
| Curva de aprendizaje | Moderada | Baja (si conoces SQL) |
| Control | Limitado | Total |
| Velocidad de desarrollo | Rápida | Variable |

## Manejo de BigInt y Serialización

Un problema común al trabajar con bases de datos es el manejo de valores BigInt, que pueden causar errores como `TypeError: Cannot mix BigInt and other types, use explicit conversions`. Este problema es especialmente relevante cuando se trabaja con IDs de registros grandes o conteos que exceden el rango de los números normales de JavaScript.

### Problema de BigInt

Cuando la base de datos devuelve valores BigInt (por ejemplo, IDs de registros o conteos totales), intentar operaciones matemáticas directamente con ellos puede causar errores:

```javascript
// ESTO CAUSA ERROR:
const total = countResult[0]?.total; // Si total es BigInt
const totalPages = Math.ceil(total / limit); // Error: Cannot mix BigInt and other types
```

### Solución: Conversión Explícita

La solución es convertir los valores BigInt a números o strings según sea necesario:

```javascript
// CORRECTO:
const total = parseInt(countResult[0]?.total) || 0; // Convertir BigInt a número
const totalPages = Math.ceil(total / limit); // Ahora funciona correctamente

// Para resultados que se van a serializar como JSON:
const processedRows = rows.map(row => {
  const processedRow = {};
  for (const [key, value] of Object.entries(row)) {
    processedRow[key] = typeof value === 'bigint' ? value.toString() : value;
  }
  return processedRow;
});
```

### Patrón Recomendado para Consultas con Paginación

Aquí está el patrón completo para manejar BigInt en consultas con paginación:

```javascript
async obtenerUsuariosConPaginacion(pagina = 1, limite = 10, filtros = {}) {
  try {
    // Calcular offset
    const offset = (pagina - 1) * limite;

    // Construir la consulta SQL con parámetros
    let query = `SELECT * FROM ${this.tableName}`;
    const params = [];

    // Añadir condiciones si existen filtros
    if (Object.keys(filtros).length > 0) {
      const condiciones = [];
      for (const [campo, valor] of Object.entries(filtros)) {
        condiciones.push(`${campo} = ?`);
        params.push(valor);
      }
      query += ` WHERE ${condiciones.join(' AND ')}`;
    }

    // Añadir ordenamiento y paginación
    query += ` ORDER BY id DESC LIMIT ? OFFSET ?`;
    params.push(limite, offset);

    // Ejecutar la consulta paginada
    const usuarios = await this.adapter.query(query, params);

    // Contar total de registros (convertir BigInt a número)
    let countQuery = `SELECT COUNT(*) as total FROM ${this.tableName}`;
    let countParams = [];

    if (Object.keys(filtros).length > 0) {
      const condiciones = [];
      for (const [campo, valor] of Object.entries(filtros)) {
        condiciones.push(`${campo} = ?`);
        countParams.push(valor);
      }
      countQuery += ` WHERE ${condiciones.join(' AND ')}`;
    }

    const countResult = await this.adapter.query(countQuery, countParams);
    const total = parseInt(countResult[0]?.total) || 0; // Convertir BigInt a número
    const totalPages = Math.ceil(total / limite);

    // Procesar filas para convertir BigInts a strings (evitar problemas de serialización)
    const processedUsuarios = usuarios.map(row => {
      const processedRow = {};
      for (const [key, value] of Object.entries(row)) {
        processedRow[key] = typeof value === 'bigint' ? value.toString() : value;
      }
      return processedRow;
    });

    return {
      usuarios: processedUsuarios,
      pagina,
      limite,
      total,
      totalPages,
      hasNext: pagina < totalPages,
      hasPrev: pagina > 1
    };
  } catch (error) {
    throw new Error(`Error al obtener usuarios con paginación: ${error.message}`);
  }
}
```

### Patrón para Consultas de Conteo

Para consultas que devuelven conteos, es especialmente importante manejar BigInt:

```javascript
async contarRegistros(condiciones = {}) {
  try {
    let query = `SELECT COUNT(*) as total FROM ${this.tableName}`;
    const params = [];

    if (Object.keys(condiciones).length > 0) {
      const condicionesSQL = [];
      for (const [campo, valor] of Object.entries(condiciones)) {
        condicionesSQL.push(`${campo} = ?`);
        params.push(valor);
      }
      query += ` WHERE ${condicionesSQL.join(' AND ')}`;
    }

    const resultado = await this.adapter.query(query, params);

    // Convertir BigInt a número para evitar problemas de operaciones matemáticas
    return parseInt(resultado[0]?.total) || 0;
  } catch (error) {
    throw new Error(`Error al contar registros: ${error.message}`);
  }
}
```

Este patrón asegura que:
1. Los valores BigInt se convierten a números para operaciones matemáticas
2. Los resultados se convierten a strings para evitar problemas de serialización JSON
3. La aplicación maneja correctamente los valores grandes que la base de datos devuelve como BigInt

## Errores Comunes y Cómo Evitarlos

### 1. Error en la Importación de ModelBase

Uno de los errores más comunes es importar incorrectamente la clase ModelBase.

#### ❌ Mal:
```javascript
const ModelBase = require('../lib/mvc/modelBase'); // Ruta incorrecta
```

#### ✅ Bien:
```javascript
const { ModelBase } = require('jerkjs');
// o
const ModelBase = require('jerkjs/lib/mvc/modelBase');
```

### 2. Uso Incorrecto del Adaptador de Base de Datos

Es importante usar el adaptador centralizado para mantener conexiones consistentes.

#### ✅ Correcto:
```javascript
const { ModelBase } = require('jerkjs');
const { getSharedAdapter } = require('../utils/dbAdapter');

class MiModelo extends ModelBase {
  constructor(options = {}) {
    // Obtener el adaptador centralizado
    const adapter = getSharedAdapter();

    super({
      ...options,
      tableName: options.tableName || 'mi_tabla',
      adapter: adapter
    });
  }
}
```

### 3. Consultas SQL Inseguras

El mayor riesgo al escribir consultas SQL directamente es la inyección SQL. Siempre usa parámetros para evitar este problema.

#### ❌ Mal:
```javascript
// Vulnerable a inyección SQL
const sql = `SELECT * FROM usuarios WHERE id = ${id}`;
```

#### ✅ Bien:
```javascript
// Seguro usando parámetros
const sql = `SELECT * FROM usuarios WHERE id = ?`;
const resultado = await this.adapter.query(sql, [id]);
```

### 4. Manejo Incorrecto de BigInt

Un error común es no manejar adecuadamente los valores BigInt devueltos por la base de datos.

#### ❌ Mal:
```javascript
// Esto puede causar error si total es BigInt
const total = countResult[0]?.total;
const totalPages = Math.ceil(total / limit);
```

#### ✅ Bien:
```javascript
// Convertir BigInt a número
const total = parseInt(countResult[0]?.total) || 0;
const totalPages = Math.ceil(total / limit);
```

## Conclusión

Crear modelos sin QueryBuilder te da un control total sobre tus consultas SQL, pero requiere más atención a la seguridad y la correcta construcción de las consultas. Al seguir las buenas prácticas descritas en esta guía, podrás crear modelos seguros y eficientes que interactúen directamente con tu base de datos.

Además, es crucial evitar los errores comunes como la importación incorrecta de dependencias, el uso inadecuado del adaptador de base de datos, la creación de consultas SQL inseguras y el manejo inapropiado de tipos de datos como BigInt.

Recuerda que la seguridad es primordial cuando escribes consultas SQL directamente. Siempre usa parámetros en lugar de concatenar valores directamente, y valida todos los datos de entrada. Además, asegúrate de manejar correctamente los tipos de datos como BigInt para evitar problemas de serialización y operaciones matemáticas. Con la práctica y el conocimiento adecuado de SQL, podrás construir modelos robustos que manejen eficientemente toda la lógica de persistencia de datos de tu aplicación.