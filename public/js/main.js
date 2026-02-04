// Script principal para la aplicación
document.addEventListener('DOMContentLoaded', function() {
    console.log('Aplicación JERK cargada correctamente');
    
    // Función para cargar productos dinámicamente
    async function loadProducts() {
        try {
            const response = await fetch('/api/products');
            const products = await response.json();

            // Verificar que products sea un array antes de usar forEach
            if (!Array.isArray(products)) {
                console.error('La respuesta no es un array:', products);
                return;
            }

            const productList = document.getElementById('product-list');
            productList.innerHTML = '';

            products.forEach(product => {
                const productCard = document.createElement('div');
                productCard.className = 'product-card';
                productCard.innerHTML = `
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <p><strong>Precio:</strong> $${product.price}</p>
                    <p><strong>Categoría:</strong> ${product.category}</p>
                `;
                productList.appendChild(productCard);
            });
        } catch (error) {
            console.error('Error al cargar productos:', error);
        }
    }
    
    // Cargar productos si existe el elemento correspondiente
    if (document.getElementById('product-list')) {
        loadProducts();
    }
    
    // Función para manejar el formulario de contacto
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);
            
            fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
            .then(response => response.json())
            .then(result => {
                alert(result.success ? 'Mensaje enviado correctamente' : 'Error al enviar el mensaje');
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Error al enviar el mensaje');
            });
        });
    }
});