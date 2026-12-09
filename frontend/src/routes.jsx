import { Outlet } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Users from './pages/Users';
import User from './pages/User';
import Productos from './pages/Productos';
import ProductoForm from './pages/ProductoForm';
import Pedidos from './pages/Pedidos';

const routes = [
  {
    path: '/',
    element: (
      <MainLayout>
        <Outlet />
      </MainLayout>
    ),
    children: [
      {
        path: '/',
        element: <Home />,
      },
      {
        path: '/pedidos',
        element: <Pedidos />,
      },
      {
        path: '/productos',
        element: <Productos />,
      },
      {
        path: '/productos/new',
        element: <ProductoForm />,
      },
      {
        path: '/productos/:id/edit',
        element: <ProductoForm />,
      },
      {
        path: '/about',
        element: <About />,
      },
      {
        path: '/login',
        element: <Login />,
      },
      {
        path: '/users',
        element: <Users />,
      },
      {
        path: '/users/new',
        element: <User />,
      },
      {
        path: '/users/:username/edit',
        element: <User />,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
];

export default routes;