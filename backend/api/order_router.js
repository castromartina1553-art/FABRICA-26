import { getDependency } from '../dependency.js';
import checkRoleMiddleware from '../middlewares/check_role_middleware.js';

export function configureOrderRouter(router) {
    const orderService = getDependency('orderService');

    // Crear pedido desde el carrito (cualquier usuario logueado o cliente web)
    router.post('/orders', async (req, res) => {
        try {
            const cliente = req.session ? req.session.username : (req.body.cliente || 'Cliente Web');
            const newOrder = await orderService.createOrder({
                ...req.body,
                cliente
            });
            res.status(201).json(newOrder);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    });

    // Ver todos los pedidos (solo admin y operador de fábrica)
    router.get('/orders', checkRoleMiddleware(['admin', 'operador']), async (req, res) => {
        const orders = await orderService.getList();
        res.json(orders);
    });

    // Ver mis propios pedidos (para que el rol 'user' vea el estado de su compra)
    router.get('/orders/my', checkRoleMiddleware(['user', 'operador', 'admin']), async (req, res) => {
        const orders = await orderService.getByCliente(req.session.username);
        res.json(orders);
    });

    // Cambiar estado del pedido (pendiente -> en_preparacion -> entregado)
    router.patch('/orders/:id', checkRoleMiddleware(['admin', 'operador']), async (req, res) => {
        try {
            await orderService.updateStatus(req.params.id, req.body.estado);
            res.json({ message: 'Estado del pedido actualizado' });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    });
}