import { getDependency } from "../dependency.js";
import checkRoleMiddleware from "../middlewares/check_role_middleware.js";

export function configureProduRouter(router) {
    const ProductService = getDependency('productService');

    console.log('Configurando ruta de productos');

    router.get('/products', async (req, res) => {
        const products = await ProductService.getList();
        res.json(products.map(product => ({ 
            produname: product.produname,
            precio: product.precio,
            descripcion: product.descripcion || '',
            stock: product.stock,
            categoria: product.categoria || 'General',
            imagen: product.imagen || ' '
        })));
    });

    router.get('/products/:produname', async (req, res) => {
        const product = await ProductService.getByUsername(req.params.produname);
        if (!product) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }
        res.json({
            produname: product.produname,
            precio: product.precio,
            descripcion: product.descripcion || '',
            stock: product.stock,
            categoria: product.categoria || 'General',
            imagen: product.imagen || ' '
        });
    });

    router.post('/products', checkRoleMiddleware(['operador', 'admin']), async (req, res) => {
        try{
            const product = req.body; 
            const newProduct = await ProductService.add(product);
            res.json({ newProduct });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    });

    router.delete('/products/:produname',checkRoleMiddleware(['operador', 'admin']), async (req, res) => {
        try{
            await ProductService.deleteByName(req.params.produname);
             res.json({ message: "Producto eliminado" });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    });

    router.patch('/products/:produname',checkRoleMiddleware(['operador', 'admin']), async (req, res) => {
        try {
        const produname = req.params.produname;
        const updates = req.body;  
        const updatedProduct = await ProductService.updateByName(produname, updates);
        res.json({ message: "Producto actualizado", updatedProduct });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    });
}
