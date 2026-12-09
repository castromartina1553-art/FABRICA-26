import { getDependency } from "../dependency.js";
import checkRoleMiddleware from "../middlewares/check_role_middleware.js";

export function configureUserRouter(router) {
    const UserService = getDependency('userService');

    console.log('Configurando rutas de usuario');

    router.get('/users', checkRoleMiddleware(['admin']), async (req, res) => {
        const users = await UserService.getList();
        res.json(users.map(user => ({
            username: user.username,
            displayName: user.displayName,
            email: user.email,
            role: user.role
        })));
    });

    router.get('/users/:username', checkRoleMiddleware(['admin']), async (req, res) => {
        const user = await UserService.getByUsername(req.params.username);
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
        res.json({
            username: user.username,
            displayName: user.displayName,
            email: user.email,
            role: user.role
        });
    });

    router.post('/users', async (req, res) => {
        try {
            const user = { ...req.body };
            if (!req.session || req.session.role !== 'admin') {
                user.role = 'user';
            }
            const newUser = await UserService.add(user);
            res.json({ newUser });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    });

    router.delete('/users/:username', checkRoleMiddleware(['admin']), async (req, res) => {
        try {
            await UserService.deleteByName(req.params.username);
            res.json({ message: "Usuario eliminado" });
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    // Soportamos tanto PATCH como PUT para cambiar rol o datos del usuario
    const updateHandler = async (req, res) => {
        try {
            const name = req.params.username;
            const updates = req.body;
            const updatedUser = await UserService.updateByName(name, updates);
            res.json({ updatedUser });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    };

    router.patch('/users/:username', checkRoleMiddleware(['admin']), updateHandler);
    router.put('/users/:username', checkRoleMiddleware(['admin']), updateHandler);
}