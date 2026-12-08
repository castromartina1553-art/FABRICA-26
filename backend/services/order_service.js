import { getDependency } from '../dependency.js';

export class OrderService {
    constructor() {
        this.orderRepo = getDependency('orderRepo');
        this.productRepo = getDependency('productRepo');
    }

    async getList() {
        return await this.orderRepo.find().sort({ fecha: -1 });
    }

    async getByCliente(cliente) {
        return await this.orderRepo.find({ cliente }).sort({ fecha: -1 });
    }

    async createOrder(orderData) {
        if (!orderData.items || orderData.items.length === 0) {
            throw new Error('El carrito está vacío');
        }

        let total = 0;
        const itemsProcesados = [];

        // 1. Validar stock y calcular subtotales reales desde la BD
        for (const item of orderData.items) {
            const product = await this.productRepo.findOne({ produname: item.produname });
            if (!product) {
                throw new Error(`El producto "${item.produname}" no existe`);
            }
            if (product.stock < item.cantidad) {
                throw new Error(`Stock insuficiente para "${item.produname}" (disponible: ${product.stock})`);
            }

            const subtotal = product.precio * item.cantidad;
            total += subtotal;

            itemsProcesados.push({
                produname: product.produname,
                precio: product.precio,
                cantidad: item.cantidad,
                subtotal
            });
        }

        // 2. Descontar stock en MongoDB
        for (const item of itemsProcesados) {
            await this.productRepo.updateOne(
                { produname: item.produname },
                { $inc: { stock: -item.cantidad } }
            );
        }

        // 3. Guardar el pedido
        return await this.orderRepo.create({
            cliente: orderData.cliente || 'Cliente Web',
            telefono: orderData.telefono || '',
            items: itemsProcesados,
            total,
            estado: 'pendiente'
        });
    }

    async updateStatus(id, estado) {
        const order = await this.orderRepo.findById(id);
        if (!order) throw new Error('Pedido no encontrado');
        return await this.orderRepo.updateOne({ _id: id }, { estado });
    }
}