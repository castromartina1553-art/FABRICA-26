import { getDependency } from "../dependency.js";
import checkRoleMiddleware from "../middlewares/check_role_middleware.js";

export function configureUserRouter(router) {
    const UserService = getDependency('userService');

    console.log('Configurando rutas de usuario');
   
    router.get('/users', checkRoleMiddleware (['admin']), async (req, res) => {
        const users = await UserService.getList();
        res.json(users.map(user => ({ 
            username: user.username,
            displayName: user.displayName,
            email: user.email,
            role: user.role
        })));
    });

    router.get('/users/:name', checkRoleMiddleware(['admin']), async (req, res) => {
        const user = await UserService.getByUsername(req.params.username);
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

    router.delete('/users/:username', async (req, res) => {
        const deleted = await UserService.deleteByName(req.params.username);
        if (!deleted) return res.status(404).json({ message: "Usuario no encontrado" });
        res.json({ message: "Usuario eliminado" });
    });

    router.patch('/users/:username', async (req, res) => {
        const name = req.params.username;
        const updates = req.body;
        const updatedUser = await UserService.updateByName(name, updates);
        res.json({ updatedUser });
    });
}
//funciones asincronicas