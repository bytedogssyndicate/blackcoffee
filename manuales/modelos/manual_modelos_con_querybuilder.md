# Manual de Creación de Modelos con QueryBuilder en JERK Framework

## Introducción

Los modelos son una parte fundamental del patrón MVC (Modelo-Vista-Controlador) que utiliza el framework JERK. Imagina que tu aplicación web es como una biblioteca: los modelos son como los libros mismos, conteniendo la información real que necesitas almacenar y recuperar. Los modelos se encargan de interactuar con tu base de datos para guardar, leer, actualizar y eliminar información.

Este manual explica cómo crear modelos en el framework JERK utilizando QueryBuilder para construir consultas SQL de manera más segura y legible. QueryBuilder es como un asistente que te ayuda a construir sentencias SQL de forma programática, evitando errores comunes como la inyección SQL y facilitando la lectura del código.

### ¿Por qué usar QueryBuilder?

QueryBuilder es una herramienta poderosa que ofrece varias ventajas:

1. **Seguridad**: Ayuda a prevenir inyecciones SQL al manejar automáticamente la sanitización de datos
2. **Legibilidad**: El código es más claro y fácil de entender
3. **Flexibilidad**: Permite construir consultas complejas de manera sencilla
4. **Portabilidad**: Facilita cambiar entre diferentes tipos de bases de datos

## Configuración Inicial

Antes de crear modelos con QueryBuilder, asegúrate de tener instalada la dependencia:

```bash
npm install qbuilderjs
```

Esta dependencia es una biblioteca externa que proporciona la funcionalidad de QueryBuilder. Al instalarla, tendrás acceso a métodos que te permitirán construir consultas SQL de forma segura y organizada.

## Conceptos Básicos de Modelos

### ¿Qué es un modelo?

Un modelo en JERK es una clase que representa una entidad de tu aplicación (como usuarios, productos, artículos, etc.) y se encarga de todas las operaciones relacionadas con la base de datos para esa entidad. Por ejemplo, si tienes una aplicación de blog, podrías tener modelos para Artículos, Autores, Comentarios, etc.

### Relación con la base de datos

Cada modelo típicamente corresponde a una tabla en tu base de datos. Por ejemplo, un modelo `Usuario` podría corresponder a una tabla `usuarios` en tu base de datos con columnas como `id`, `nombre`, `email`, `fecha_registro`, etc.

## Estructura Básica de un Modelo con QueryBuilder

Un modelo básico con QueryBuilder extiende la clase `ModelBase` y utiliza QueryBuilder para construir sus consultas:

```javascript
const ModelBase = require('../lib/mvc/modelBase');
const QueryBuilder = require('qbuilderjs'); // Importar QueryBuilder

class UsuarioModel extends ModelBase {
  constructor(options = {}) {
    super(options);

    // Configurar QueryBuilder con el adaptador de base de datos
    this.qb = new QueryBuilder({
      client: options.client || 'mysql', // o 'postgresql', 'sqlite3', etc.
      table: options.tableName || 'usuarios'
    });
  }

  // Método para crear un nuevo usuario
  async crearUsuario(datos) {
    try {
      // Usar QueryBuilder para construir la consulta INSERT
      const query = this.qb
        .insert(datos)
        .into(this.tableName);

      // Ejecutar la consulta a través del adaptador
      const resultado = await this.adapter.query(query.toSQL(), query.getValues());

      return resultado;
    } catch (error) {
      throw new Error(`Error al crear usuario: ${error.message}`);
    }
  }

  // Método para obtener todos los usuarios
  async obtenerTodos() {
    try {
      // Usar QueryBuilder para construir la consulta SELECT
      const query = this.qb
        .select('*')
        .from(this.tableName);

      // Ejecutar la consulta a través del adaptador
      const resultado = await this.adapter.query(query.toSQL(), query.getValues());

      return resultado;
    } catch (error) {
      throw new Error(`Error al obtener usuarios: ${error.message}`);
    }
  }

  // Método para obtener un usuario por ID
  async obtenerPorId(id) {
    try {
      // Usar QueryBuilder para construir la consulta SELECT con WHERE
      const query = this.qb
        .select('*')
        .from(this.tableName)
        .where('id', '=', id);

      // Ejecutar la consulta a través del adaptador
      const resultado = await this.adapter.query(query.toSQL(), query.getValues());

      return resultado.length > 0 ? resultado[0] : null;
    } catch (error) {
      throw new Error(`Error al obtener usuario por ID: ${error.message}`);
    }
  }

  // Método para actualizar un usuario
  async actualizarUsuario(id, datos) {
    try {
      // Usar QueryBuilder para construir la consulta UPDATE
      const query = this.qb
        .update(datos)
        .table(this.tableName)
        .where('id', '=', id);

      // Ejecutar la consulta a través del adaptador
      const resultado = await this.adapter.query(query.toSQL(), query.getValues());

      return resultado;
    } catch (error) {
      throw new Error(`Error al actualizar usuario: ${error.message}`);
    }
  }

  // Método para eliminar un usuario
  async eliminarUsuario(id) {
    try {
      // Usar QueryBuilder para construir la consulta DELETE
      const query = this.qb
        .delete()
        .from(this.tableName)
        .where('id', '=', id);

      // Ejecutar la consulta a través del adaptador
      const resultado = await this.adapter.query(query.toSQL(), query.getValues());

      return resultado;
    } catch (error) {
      throw new Error(`Error al eliminar usuario: ${error.message}`);
    }
  }
}

module.exports = UsuarioModel;
```

### Desglose de la estructura:

- `require('../lib/mvc/modelBase')`: Importa la clase base para modelos
- `extends ModelBase`: Hace que nuestro modelo herede funcionalidades comunes
- `constructor()`: Inicializa el modelo y configura QueryBuilder
- `this.qb = new QueryBuilder()`: Crea una instancia de QueryBuilder configurada para nuestra tabla
- Métodos CRUD: Implementan las operaciones básicas (Crear, Leer, Actualizar, Eliminar)

## Operaciones CRUD con QueryBuilder

Las operaciones CRUD (Crear, Leer, Actualizar, Eliminar) son las operaciones fundamentales que puedes realizar con cualquier modelo. Veamos cómo se implementan con QueryBuilder:

### 1. Crear (Create)

La operación de creación inserta nuevos registros en la base de datos:

```javascript
async crearUsuario(datos) {
  try {
    // Usar QueryBuilder para construir la consulta INSERT
    const query = this.qb
      .insert(datos)
      .into(this.tableName);

    // Ejecutar la consulta a través del adaptador
    const resultado = await this.adapter.query(query.toSQL(), query.getValues());

    return resultado;
  } catch (error) {
    throw new Error(`Error al crear usuario: ${error.message}`);
  }
}
```

### 2. Leer (Read)

La operación de lectura recupera información de la base de datos:

```javascript
// Obtener todos los registros
async obtenerTodos() {
  try {
    const query = this.qb
      .select('*')
      .from(this.tableName);

    const resultado = await this.adapter.query(query.toSQL(), query.getValues());
    return resultado;
  } catch (error) {
    throw new Error(`Error al obtener usuarios: ${error.message}`);
  }
}

// Obtener un registro específico
async obtenerPorId(id) {
  try {
    const query = this.qb
      .select('*')
      .from(this.tableName)
      .where('id', '=', id);

    const resultado = await this.adapter.query(query.toSQL(), query.getValues());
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
    const query = this.qb
      .update(datos)
      .table(this.tableName)
      .where('id', '=', id);

    const resultado = await this.adapter.query(query.toSQL(), query.getValues());
    return resultado;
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
    const query = this.qb
      .delete()
      .from(this.tableName)
      .where('id', '=', id);

    const resultado = await this.adapter.query(query.toSQL(), query.getValues());
    return resultado;
  } catch (error) {
    throw new Error(`Error al eliminar usuario: ${error.message}`);
  }
}
```

## Consultas Avanzadas con QueryBuilder

QueryBuilder también permite construir consultas más complejas:

### Consultas con condiciones múltiples

```javascript
async buscarUsuarios(nombre, edadMinima) {
  try {
    let query = this.qb
      .select('*')
      .from(this.tableName)
      .where('nombre', 'LIKE', `%${nombre}%`);

    if (edadMinima) {
      query = query.where('edad', '>=', edadMinima);
    }

    const resultado = await this.adapter.query(query.toSQL(), query.getValues());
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
    const query = this.qb
      .select('*')
      .from(this.tableName)
      .orderBy(orderBy, 'ASC')
      .limit(limit);

    const resultado = await this.adapter.query(query.toSQL(), query.getValues());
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
    const query = this.qb
      .select('estado', this.qb.raw('COUNT(*) as total'))
      .from(this.tableName)
      .groupBy('estado');

    const resultado = await this.adapter.query(query.toSQL(), query.getValues());
    return resultado;
  } catch (error) {
    throw new Error(`Error al contar usuarios por estado: ${error.message}`);
  }
}
```

## Buenas Prácticas con QueryBuilder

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

  try {
    const query = this.qb
      .insert(datos)
      .into(this.tableName);

    const resultado = await this.adapter.query(query.toSQL(), query.getValues());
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

    const query = this.qb
      .select('*')
      .from(this.tableName)
      .where('id', '=', id);

    const resultado = await this.adapter.query(query.toSQL(), query.getValues());
    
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

### 3. Transacciones

Para operaciones que involucran múltiples consultas que deben ejecutarse juntas:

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
2. **Consulta la documentación**: Familiarízate con los métodos disponibles en QueryBuilder
3. **Prueba constantemente**: Verifica que tus modelos funcionen correctamente con datos de prueba
4. **Usa nombres descriptivos**: Da nombres claros a tus métodos y variables
5. **Sé consistente**: Sigue patrones similares en todos tus modelos
6. **Documenta tu código**: Añade comentarios explicativos, especialmente para consultas complejas
7. **Maneja errores adecuadamente**: Implementa try-catch en todas las operaciones de base de datos

## Manejo de BigInt y Serialización

Un problema común al trabajar con bases de datos es el manejo de valores BigInt, que pueden causar errores como `TypeError: Cannot mix BigInt and other types, use explicit conversions`. Para evitar este problema, es importante convertir explícitamente los valores BigInt a strings o números.

### Problema de BigInt

Cuando la base de datos devuelve valores BigInt (por ejemplo, IDs de registros), intentar operaciones matemáticas directamente con ellos puede causar errores:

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

### Patrón Recomendado

Aquí está el patrón completo para manejar BigInt en tus modelos:

```javascript
async obtenerDatosConPaginacion(filters = {}, page = 1, limit = 10) {
  try {
    // ... construir la consulta ...

    // Ejecutar la consulta paginada
    const rows = await this.adapter.query(paginatedQuery, params);

    // Contar total de registros (convertir BigInt a número)
    const countResult = await this.adapter.query(countQuery, countParams);
    const total = parseInt(countResult[0]?.total) || 0;

    // Calcular total de páginas
    const totalPages = Math.ceil(total / limit);

    // Procesar filas para convertir BigInts a strings (evitar problemas de serialización)
    const processedRows = rows.map(row => {
      const processedRow = {};
      for (const [key, value] of Object.entries(row)) {
        processedRow[key] = typeof value === 'bigint' ? value.toString() : value;
      }
      return processedRow;
    });

    return {
      rows: processedRows,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages
    };
  } catch (error) {
    throw new Error(`Error al obtener datos: ${error.message}`);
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

Evita construir consultas SQL directamente sin usar parámetros para prevenir inyecciones SQL.

#### ❌ Mal:
```javascript
const sql = `SELECT * FROM usuarios WHERE id = ${id}`;
```

#### ✅ Bien:
```javascript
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

Los modelos con QueryBuilder en JERK proporcionan una forma segura y eficiente de interactuar con tu base de datos. Al seguir las buenas prácticas descritas en esta guía, podrás crear modelos robustos que sean fáciles de mantener y extender.

Además, es crucial evitar los errores comunes como la importación incorrecta de dependencias, el uso inadecuado del adaptador de base de datos y el manejo inapropiado de tipos de datos como BigInt.

QueryBuilder simplifica la creación de consultas SQL complejas mientras mantiene la seguridad y la legibilidad del código. Con la práctica, te sentirás cómodo construyendo modelos que manejen eficientemente toda la lógica de persistencia de datos de tu aplicación.