#!/bin/node
/**
 * Aplicación BlackCoffee con JerkJS
 * Servidor backend para construir aplicaciones web
 */

// Cargar variables de entorno desde archivo .env
require('dotenv').config();

const jerk = require('jerkjs');
const {
  APIServer,
  Logger,
  RouteLoader,
  hooks
} = jerk;

// Crear instancia del logger
const logger = new Logger({ level: 'info' });

// Array para almacenar los controladores disponibles
let availableControllers = [];

// Hook que se ejecuta cuando se carga un controlador
hooks.addAction('post_controller_load', (controllerModule, absolutePath) => {
  logger.info(`[[HOOK]] - Controlador cargado: ${absolutePath}`);
  
  const controllerName = absolutePath.split('/').pop().replace('.js', '');
  let handlerNames = Object.keys(controllerModule).filter(key =>
    typeof controllerModule[key] === 'function'
  );
  
  availableControllers.push({
    name: controllerName,
    path: absolutePath,
    handlers: handlerNames
  });
  
  logger.info(`[[HOOK]] - Handlers disponibles en ${controllerName}:`, handlerNames);
});

// Hook que se ejecuta antes de cargar rutas
hooks.addAction('pre_route_load', (filePath, serverInstance) => {
  logger.info(`[[HOOK]] - A punto de cargar rutas desde: ${filePath}`);
});

// Map global para almacenar información de endpoints
global.registeredEndpoints = new Map();

// Hook que se ejecuta después de cargar rutas
hooks.addAction('post_route_load', (routes, serverInstance) => {
  logger.info(`[[HOOK]] - Rutas cargadas exitosamente: ${routes.length} rutas`);
  routes.forEach((route, index) => {
    const handlerInfo = route.handler ? ` -> ${route.handler}` : '';
    logger.info(`[[HOOK]] - Ruta ${index + 1}: ${route.method} ${route.path}${handlerInfo}`);
    // Almacenar la información de la ruta en el Map global
    const routeKey = `${route.method.toUpperCase()}_${route.path}`;
    global.registeredEndpoints.set(routeKey, {
      method: route.method,
      path: route.path,
      controller: route.controller,
      handler: route.handler,
      auth: route.auth || 'none',
      description: route.description || `Endpoint para ${route.path}`,
      createdAt: new Date().toISOString()
    });
  });

  logger.info(`[[HOOK]] - ${global.registeredEndpoints.size} endpoints almacenados en el registro global`);
});

// Hook para registrar accesos al servidor
hooks.addAction('request_received', (req, res) => {
  logger.info(`[[ACCESS]] - Nuevo acceso recibido: ${req.method} ${req.url} desde ${req.connection.remoteAddress || 'unknown'}`);
});

// Hook para registrar descargas o finalización de solicitudes
hooks.addAction('request_completed', (req, res) => {
  logger.info(`[[DOWNLOAD/COMPLETED]] - Solicitud completada: ${req.method} ${req.url}`);
});

// Hooks para seguimiento de validación de tokens
hooks.addAction('token_validation_start', (validationData) => {
  logger.info(`[[TOKEN_VALIDATION_START]] - Inicio de validación de token: ${validationData.token}`);
});

hooks.addAction('token_validation_success', (validationData) => {
  logger.info(`[[TOKEN_VALIDATION_SUCCESS]] - Token válido: ${validationData.token}, ID: ${validationData.tokenRecord.id}`);
});

hooks.addAction('token_validation_failed', (validationData) => {
  logger.info(`[[TOKEN_VALIDATION_FAILED]] - Token inválido: ${validationData.token}, Razón: ${validationData.reason}`);
});

hooks.addAction('token_validation_error', (validationData) => {
  logger.info(`[[TOKEN_VALIDATION_ERROR]] - Error validando token: ${validationData.token}, Error: ${validationData.error}`);
});

async function startApp() {
  // Crear instancia del servidor
  const server = new APIServer({
    port: parseInt(process.env.PORT) || 3000,
    host: '0.0.0.0',
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT) || 300000, // 5 minutos por defecto (era 2 minutos)
    connectionTimeout: parseInt(process.env.CONNECTION_TIMEOUT) || 300000 // 5 minutos por defecto (era 2 minutos)
  });

  try {
    // Middleware para capturar inicio de solicitudes
    server.use((req, res, next) => {
      // Disparar hook de solicitud recibida
      hooks.doAction('request_received', req, res);

      // Guardar la función original de res.end
      const originalEnd = res.end;

      // Sobrescribir res.end para capturar cuando se completa la solicitud
      res.end = function(chunk, encoding, callback) {
        // Llamar a la función original
        const result = originalEnd.call(this, chunk, encoding, callback);

        // Disparar hook de solicitud completada
        hooks.doAction('request_completed', req, res);

        return result;
      };

      next();
    });

    // Determinar qué archivo de rutas usar basado en variables de entorno
    // Prioridad: CUSTOM_ROUTES_PATH > USE_DEFAULT_ROUTES > routes.json por defecto
    let routesFilePath = './routes.json'; // Valor por defecto

    if (process.env.CUSTOM_ROUTES_PATH) {
      routesFilePath = process.env.CUSTOM_ROUTES_PATH;
      logger.info(`Usando ruta personalizada para rutas: ${routesFilePath}`);
    } else if (process.env.USE_DEFAULT_ROUTES === 'true') {
      routesFilePath = './routes-default.json';
      logger.info(`Usando rutas por defecto: ${routesFilePath}`);
    } else {
      logger.info(`Usando rutas estándar: ${routesFilePath}`);
    }

    // Cargar rutas desde archivo JSON
    const routeLoader = new RouteLoader();
    await routeLoader.loadRoutes(server, routesFilePath);

    // Mostrar los controladores disponibles (usando hooks)
    logger.info('\n=== CONTROLADORES DISPONIBLES ===');
    availableControllers.forEach((controller, index) => {
      logger.info(`[[CONTROLLER ${index + 1}]] - Nombre: ${controller.name}`);
      logger.info(`[[PATH]] - Ruta: ${controller.path}`);
      logger.info(`[[HANDLERS]] - Funciones: ${controller.handlers.join(', ')}`);
      logger.info('---');
    });


    // Iniciar el servidor
    server.start();

    logger.info(`\nServidor BlackCoffee iniciado en http://localhost:${server.port}`);
    logger.info('La aplicación está lista para servir peticiones web');

  } catch (error) {
    logger.error('Error iniciando la aplicación:', error.message);
    logger.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

startApp();

module.exports = { startApp };
