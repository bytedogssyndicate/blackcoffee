const { ModelBase } = require('jerkjs');
const { getSharedAdapter } = require('../utils/dbAdapter');

class ProductModel extends ModelBase {
  constructor(options = {}) {
    // Obtener el adaptador centralizado
    const adapter = getSharedAdapter();

    super({
      ...options,
      tableName: options.tableName || 'products',
      adapter: adapter
    });
  }

  // Método para obtener todos los productos
  async getAllProducts() {
    try {
      // En lugar de hacer una consulta real a la base de datos,
      // devolvemos datos de ejemplo para demostrar el funcionamiento
      return [
        { id: 1, name: 'Laptop', description: 'Computadora portátil de alta gama', price: 1200, category: 'Electrónica' },
        { id: 2, name: 'Teléfono', description: 'Smartphone con cámara de alta resolución', price: 800, category: 'Electrónica' },
        { id: 3, name: 'Teclado', description: 'Teclado mecánico RGB', price: 100, category: 'Accesorios' },
        { id: 4, name: 'Mouse', description: 'Mouse inalámbrico ergonómico', price: 50, category: 'Accesorios' },
        { id: 5, name: 'Monitor', description: 'Monitor 4K de 27 pulgadas', price: 400, category: 'Electrónica' }
      ];
    } catch (error) {
      throw new Error(`Error al obtener productos: ${error.message}`);
    }
  }

  // Método para obtener un producto por ID
  async getProductById(id) {
    try {
      const products = await this.getAllProducts();
      return products.find(product => product.id == id) || null;
    } catch (error) {
      throw new Error(`Error al obtener producto por ID: ${error.message}`);
    }
  }

  // Método para crear un nuevo producto
  async createProduct(productData) {
    try {
      // Validar los datos del producto
      if (!productData.name || !productData.description || !productData.price || !productData.category) {
        throw new Error('Todos los campos son obligatorios: name, description, price, category');
      }

      // En una implementación real, aquí haríamos la inserción en la base de datos
      // Por ahora, devolvemos un objeto simulando la creación
      return {
        id: Math.floor(Math.random() * 1000), // ID simulado
        ...productData
      };
    } catch (error) {
      throw new Error(`Error al crear producto: ${error.message}`);
    }
  }

  // Método para actualizar un producto
  async updateProduct(id, productData) {
    try {
      // En una implementación real, aquí haríamos la actualización en la base de datos
      // Por ahora, devolvemos un objeto simulando la actualización
      return {
        id: parseInt(id),
        ...productData
      };
    } catch (error) {
      throw new Error(`Error al actualizar producto: ${error.message}`);
    }
  }

  // Método para eliminar un producto
  async deleteProduct(id) {
    try {
      // En una implementación real, aquí haríamos la eliminación en la base de datos
      // Por ahora, simulamos la eliminación
      return { success: true, message: `Producto con ID ${id} eliminado` };
    } catch (error) {
      throw new Error(`Error al eliminar producto: ${error.message}`);
    }
  }
}

module.exports = ProductModel;