import mongoose from 'mongoose';

export default mongoose.model('orders', new mongoose.Schema({
    cliente: { type: String, required: true }, // username o nombre del cliente
    telefono: { type: String, default: '' },
    items: [
        {
            produname: { type: String, required: true },
            precio: { type: Number, required: true },
            cantidad: { type: Number, required: true },
            subtotal: { type: Number, required: true }
        }
    ],
    total: { type: Number, required: true },
    estado: {
        type: String,
        enum: ['pendiente', 'en_preparacion', 'entregado', 'cancelado'],
        default: 'pendiente'
    },
    fecha: { type: Date, default: Date.now }
}));