import mongoose from 'mongoose';

export default mongoose.model ('produ', new mongoose.Schema({ //definimos un modelo para mongodb
    produname: {type: String, required: true, unique: true},
    precio: {type: String, required: true},
    descripcion: {type: String, default: ''},
    stock: {type: String, required: true},
    categoria: {type: String, default: 'General'},
    imagen: {type: String, default: ' '},
})); 

