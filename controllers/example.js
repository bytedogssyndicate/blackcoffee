const { ControllerBase } = require('jerkjs');
const ProductModel = require('../models/ExampleModel');

class ProductController extends ControllerBase {
  constructor(options = {}) {
    super(options);
    this.model = new ProductModel();
  }

  // Método para mostrar la página principal con productos
  async index(req, res) {
    try {
      const products = await this.model.getAllProducts();

      // Preparar datos para la vista
      this.set('title', 'Tienda de Productos');
      this.set('products', products);
      this.set('activePage', 'home');

      // Renderizar la vista
      const html = this.view('products/index', {
        title: 'Tienda de Productos',
        products: products,
        activePage: 'home'
      });

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (error) {
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }

  // Método para obtener productos en formato JSON
  async getAllProducts(req, res) {
    try {
      const products = await this.model.getAllProducts();

      // Devolver directamente el array de productos para compatibilidad con el frontend
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(products));
    } catch (error) {
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }

  // Método para obtener un producto específico por ID
  async getProductById(req, res) {
    try {
      const id = this.input('id', null);
      if (!id) {
        return this.json(res, {
          success: false,
          error: 'ID de producto es requerido'
        }, 400);
      }
      
      const product = await this.model.getProductById(id);
      if (!product) {
        return this.json(res, {
          success: false,
          error: 'Producto no encontrado'
        }, 404);
      }
      
      this.json(res, {
        success: true,
        data: product
      });
    } catch (error) {
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }

  // Método para crear un nuevo producto
  async createProduct(req, res) {
    try {
      // En una implementación real, aquí obtendríamos los datos del cuerpo de la solicitud
      const productData = {
        name: this.input('name', ''),
        description: this.input('description', ''),
        price: parseFloat(this.input('price', 0)),
        category: this.input('category', '')
      };
      
      const newProduct = await this.model.createProduct(productData);
      
      this.json(res, {
        success: true,
        data: newProduct
      }, 201);
    } catch (error) {
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }

  // Método para mostrar la página de contacto
  async showContact(req, res) {
    try {
      this.set('title', 'Contacto');
      this.set('activePage', 'contact');

      const html = this.view('contact/form', {
        title: 'Contacto',
        activePage: 'contact'
      });

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (error) {
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }

  // Método para manejar el envío del formulario de contacto
  async handleContact(req, res) {
    try {
      const contactData = {
        name: this.input('name', ''),
        email: this.input('email', ''),
        message: this.input('message', '')
      };
      
      // Aquí iría la lógica para procesar el formulario de contacto
      // Por ahora, simplemente devolvemos éxito
      
      this.json(res, {
        success: true,
        message: 'Mensaje recibido correctamente'
      });
    } catch (error) {
      this.json(res, {
        success: false,
        error: error.message
      }, 500);
    }
  }
}

// Exportar métodos individualmente para que RouteLoader pueda acceder a ellos
const controllerInstance = new ProductController();

module.exports = {
  index: (req, res) => {
    controllerInstance.setRequestResponse(req, res);
    controllerInstance.index(req, res);
  },
  getAllProducts: (req, res) => {
    controllerInstance.setRequestResponse(req, res);
    controllerInstance.getAllProducts(req, res);
  },
  getProductById: (req, res) => {
    controllerInstance.setRequestResponse(req, res);
    controllerInstance.getProductById(req, res);
  },
  createProduct: (req, res) => {
    controllerInstance.setRequestResponse(req, res);
    controllerInstance.createProduct(req, res);
  },
  showContact: (req, res) => {
    controllerInstance.setRequestResponse(req, res);
    controllerInstance.showContact(req, res);
  },
  handleContact: (req, res) => {
    controllerInstance.setRequestResponse(req, res);
    controllerInstance.handleContact(req, res);
  }
};