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
            const cantidad = Number(item.cantidad);
            if (!Number.isFinite(cantidad) || cantidad <= 0) {
                throw new Error(`Cantidad inválida para "${item.produname}"`);
            }

            const product = await this.productRepo.findOne({ produname: item.produname });
            if (!product) {
                throw new Error(`El producto "${item.produname}" no existe`);
            }

            const stockActual = Number(product.stock);
            const precioActual = Number(product.precio);

            if (stockActual < cantidad) {
                throw new Error(`Stock insuficiente para "${item.produname}" (disponible: ${stockActual})`);
            }

            const subtotal = precioActual * cantidad;
            total += subtotal;

            itemsProcesados.push({
                produname: product.produname,
                precio: precioActual,
                cantidad,
                subtotal,
                nuevoStock: stockActual - cantidad,
            });
        }

        // 2. Descontar stock en MongoDB como número
        for (const item of itemsProcesados) {
            await this.productRepo.updateOne(
                { produname: item.produname },
                { $set: { stock: Number(item.nuevoStock) } }
            );
        }

        // 3. Guardar el pedido (sin el campo auxiliar nuevoStock)
        const itemsParaGuardar = itemsProcesados.map(({ nuevoStock, ...rest }) => rest);

        return await this.orderRepo.create({
            cliente: orderData.cliente || 'Cliente Web',
            telefono: orderData.telefono || '',
            nota: orderData.nota || '',
            items: itemsParaGuardar,
            total,
            estado: 'pendiente',
        });
    }

    async updateStatus(id, estado) {
        const order = await this.orderRepo.findById(id);
        if (!order) throw new Error('Pedido no encontrado');
        return await this.orderRepo.updateOne({ _id: id }, { estado });
    }
}