import { getDependency } from '../dependency.js';
import bcrypt from 'bcrypt';

export class UserService {
    constructor() {
        this.userRepo = getDependency('userRepo');
    }

    async getList() {
        return await this.userRepo.find();
    }

    async getByUsername(username) {
        return await this.userRepo.findOne({ username });
    }

    async add(user) {
        if (!user.username)
            throw new Error('El nombre es obligatorio');

        if (!user.password)
            throw new Error('La contraseña es obligatoria');

        if (user.password == '1234')
            throw new Error('La contraseña no puede ser 1234');

        const existentUser = await this.userRepo.find({
            username: user.username
        });
        if (existentUser.length)
            throw new Error('El nombre de usuario ya existe');

        user.password = await bcrypt.hash(user.password, 10);

        return this.userRepo.create(user);
    }

    async deleteByName(name) {
        const user = await this.userRepo.findOne({ username: name });
        if (!user)
            throw new Error('El usuario no existe');
        return await this.userRepo.deleteOne({ username: name });
    }

    async updateByName(name, userData) {
        const existentUser = await this.userRepo.findOne({ username: name });
        if (!existentUser) {
            throw new Error('El usuario no existe');
        }

        const updates = { ...userData };

        if (updates.password) {
            if (updates.password == '1234')
                throw new Error('La contraseña no puede ser 1234');
            updates.password = await bcrypt.hash(updates.password, 10);
        } else {
            // Si no se envió contraseña nueva (ej. al cambiar solo el rol), no la tocamos
            delete updates.password;
        }

        return await this.userRepo.findOneAndUpdate(
            { username: name },
            { $set: updates },
            { new: true }
        );
    }
}