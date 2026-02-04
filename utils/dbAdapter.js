/**
 * Módulo de adaptador centralizado para la base de datos
 * dbAdapter.js
 *
 * Proporciona una instancia singleton del adaptador MariaDB
 * para ser utilizada por todos los modelos del sistema
 */

const { MariaDBAdapter } = require('jerkjs');

// Variable para almacenar la instancia única del adaptador
let sharedAdapterInstance = null;

/**
 * Obtiene la instancia del adaptador de base de datos
 * Si no existe una instancia activa, crea una nueva
 * @returns {Object} - Instancia del adaptador de base de datos
 */
function getSharedAdapter() {
  if (!sharedAdapterInstance) {
    // Configuración de la conexión desde variables de entorno
    const dbConfig = {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'BlackCoffee_db',
      connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 10,
      acquireTimeout: 10000, // Reducido para evitar cuelgues
      timeout: 10000,        // Reducido para evitar cuelgues
      // Opciones adicionales para mejorar la estabilidad
      connectTimeout: 10000, // Reducido para evitar cuelgues
      allowLocalInfiles: true,
      initSql: 'SET SESSION sql_mode = "TRADITIONAL"',
      extraFiles: [],
      insertIdAsNumber: false,
      bigIntAsNumber: false,
      dateStrings: false
    };

    // Crear una nueva instancia del adaptador MariaDB
    sharedAdapterInstance = new MariaDBAdapter(dbConfig);

    // Guardar la función original de query
    const originalQuery = sharedAdapterInstance.query;

    // Reemplazar el método query con uno que maneje la desconexión
    sharedAdapterInstance.query = async function(query, params = []) {
      try {
        // Intentar la consulta directamente
        return await originalQuery.call(this, query, params);
      } catch (error) {
        // Si hay un error de conexión, lanzar un error más específico
        if (error.errno || error.code === 'ECONNREFUSED' ||
            error.code === 'ENOTFOUND' || error.code === 'PROTOCOL_CONNECTION_LOST') {
          console.error('[DB_ADAPTER] Error de conexión a la base de datos:', error.message);
          throw new Error('No hay conexión disponible a la base de datos. Por favor, verifique que el servidor de base de datos esté activo.');
        }
        // Si es otro tipo de error, lanzarlo tal cual
        throw error;
      }
    };

    console.log('[DB_ADAPTER] Adaptador centralizado creado exitosamente');
  }

  return sharedAdapterInstance;
}

/**
 * Cierra la conexión del adaptador centralizado
 */
async function closeSharedAdapter() {
  if (sharedAdapterInstance && sharedAdapterInstance.pool) {
    try {
      await sharedAdapterInstance.pool.end();
      console.log('[DB_ADAPTER] Adaptador centralizado cerrado exitosamente');
      sharedAdapterInstance = null;
    } catch (error) {
      console.error('[DB_ADAPTER] Error cerrando el adaptador centralizado:', error.message);
      throw error;
    }
  }
}

module.exports = {
  getSharedAdapter,
  closeSharedAdapter
};