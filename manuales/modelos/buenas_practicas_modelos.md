# Buenas Prácticas para la Creación de Modelos en JERK Framework

## Introducción

Este documento complementa el Manual de Creación de Modelos y describe las prácticas recomendadas para evitar errores comunes al crear modelos en el framework JERK.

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

## Estructura Recomendada de un Modelo

### Con QueryBuilder:

```javascript
const { ModelBase } = require('jerkjs');
const { QueryBuilder } = require('jerkjs');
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

    // Inicializar QueryBuilder con el adaptador centralizado
    this.queryBuilder = new QueryBuilder(adapter, 'mi_tabla');
  }

  async metodoConsulta(datos) {
    try {
      // Usar QueryBuilder para construir la consulta de forma segura
      const resultado = await this.queryBuilder
        .select('*')
        .where('campo', '=', datos.campo)
        .get();

      return resultado;
    } catch (error) {
      throw new Error(`Error en metodoConsulta: ${error.message}`);
    }
  }
}

module.exports = MiModelo;
```

### Sin QueryBuilder (consultas SQL directas):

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

  async metodoConsulta(datos) {
    try {
      // Consulta SQL directa con parámetros para evitar inyecciones
      const sql = `SELECT * FROM ${this.tableName} WHERE campo = ?`;
      const resultado = await this.adapter.query(sql, [datos.campo]);

      return resultado;
    } catch (error) {
      throw new Error(`Error en metodoConsulta: ${error.message}`);
    }
  }
}

module.exports = MiModelo;
```

## Consideraciones Adicionales

1. **Manejo de Errores**: Siempre encapsula la lógica de los métodos en bloques try-catch
2. **Validación de Datos**: Valida los datos de entrada antes de usarlos en consultas
3. **Uso de Adaptador Compartido**: Utiliza el adaptador centralizado para mantener consistencia en las conexiones
4. **Tipos de Datos Especiales**: Considera la serialización de tipos como BigInt para evitar problemas con JSON.stringify
5. **Cerrar Conexiones**: Asegúrate de que las conexiones se manejen adecuadamente, especialmente en entornos de producción

## Conclusión

Al seguir estas prácticas, podrás evitar errores comunes al crear modelos en el framework JERK, asegurando que tus modelos se conecten correctamente a la base de datos y ejecuten consultas de forma segura y eficiente.