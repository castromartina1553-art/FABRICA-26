import { createDrawerNavigator } from '@react-navigation/drawer';
import useGlobal from './services/useGlobal';
import Catalogo from './screens/Catalogo';
import Carrito from './screens/Carrito';
import PedidosMobile from './screens/PedidosMobile';
import FabricaStock from './screens/FabricaStock';
import Users from './screens/Users';
import About from './screens/About';
import Login from './screens/Login';

const Drawer = createDrawerNavigator();

export default function Router() {
  const { username, role } = useGlobal();

  const isAdmin = role === 'admin';
  const canManage = role === 'admin' || role === 'operador';

  return (
    <Drawer.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#FFFFFF' },
        headerTintColor: '#111827',
        drawerActiveTintColor: '#0284C7',
      }}
    >
      {!username ? (
        <>
          <Drawer.Screen
            name="Login"
            component={Login}
            options={{ title: 'Ingresar / Registrarse' }}
          />
          <Drawer.Navigator
            key={username ? 'logged-in' : 'logged-out'}
            screenOptions={{
              headerStyle: { backgroundColor: '#FFFFFF' },
              headerTintColor: '#111827',
              drawerActiveTintColor: '#0284C7',
            }}
          ></Drawer.Navigator>
          <Drawer.Screen name="About" component={About} options={{ title: 'Nosotros' }} />
        </>
      ) : (
        <>
          <Drawer.Screen name="Catalogo" component={Catalogo} options={{ title: 'Catálogo' }} />
          <Drawer.Screen name="Carrito" component={Carrito} options={{ title: 'Carrito de Pedido' }} />
          <Drawer.Screen
            name="Pedidos"
            component={PedidosMobile}
            options={{ title: canManage ? 'Pedidos Fábrica' : 'Mis Pedidos' }}
          />
          {canManage && (
            <Drawer.Screen
              name="FabricaStock"
              component={FabricaStock}
              options={{ title: 'Fábrica y Stock' }}
            />
          )}
          {isAdmin && (
            <Drawer.Screen name="Users" component={Users} options={{ title: 'Usuarios' }} />
          )}
          <Drawer.Screen name="About" component={About} options={{ title: 'Nosotros' }} />
          <Drawer.Screen
            name="Login"
            component={Login}
            options={{ title: `Cuenta (${username})` }}
          />
        </>
      )}
    </Drawer.Navigator>
  );
}