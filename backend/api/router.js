import { configureUserRouter } from './user_router.js';
import { configureLoginRouter } from './login_router.js';
import { configureProduRouter } from './produ_router.js';
import { configureOrderRouter } from './order_router.js'; // Importar la función de configuración del router de pedidos


export function configureRouter(router){
    console.log('Configurando rutas..')
    configureUserRouter(router);
    configureLoginRouter(router);
    configureProduRouter(router);
    configureOrderRouter(router); // Agregar la configuración del router de pedidos
}
