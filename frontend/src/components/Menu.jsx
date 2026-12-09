import { Link } from 'react-router-dom';
import MenuItem from './MenuItem';
import useGlobal from '../services/useGlobal';
import logoCb from '../logo-cb.jpeg';

export default function Menu({ visible = true, cartCount = 0, onOpenCart }) {
  const { role, username } = useGlobal();

  const isAdmin = role === 'admin';
  const isOperador = role === 'operador';
  const canManageFactory = isAdmin || isOperador;

  function logout() {
    localStorage.removeItem('session');
    window.location.href = '/';
  }

  return (
    <nav
      className="cb-navbar"
      style={{ display: visible ? 'flex' : 'none' }}
    >
      <Link to="/" className="cb-brand">
        <div className="cb-brand-logo-box">
          <img src={logoCb} alt="Castro Barro" />
        </div>
        <div className="cb-brand-text">
          <strong>CASTRO BARRO</strong>
          <span>Fábrica de Cepillos, Lampazos y Escobas</span>
        </div>
      </Link>

      <div className="cb-menu-links">
        <MenuItem
        to="/#catalogo"
        onClick={() => {
          const el = document.getElementById('catalogo');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
          }}
        >
          Catálogo
        </MenuItem>
        <MenuItem to="/about">Nosotros</MenuItem>
        {username && <MenuItem to="/pedidos">{canManageFactory ? 'Pedidos Fábrica' : 'Mis Pedidos'}</MenuItem>}
        {canManageFactory && <MenuItem to="/productos">Fábrica y Stock</MenuItem>}
        {isAdmin && <MenuItem to="/users">Usuarios</MenuItem>}
      </div>

      <div className="cb-menu-user">
        <button type="button" className="cb-cart-trigger" onClick={onOpenCart}>
          <span>🛒 Carrito</span>
          <span className="cb-cart-count">{cartCount}</span>
        </button>

        {username ? (
          <>
            <span className="cb-user-badge">
              {username} · {role}
            </span>
            <MenuItem onClick={logout}>Salir</MenuItem>
          </>
        ) : (
          <MenuItem to="/login">Ingresar</MenuItem>
        )}
      </div>
    </nav>
  );
}