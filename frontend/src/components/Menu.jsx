import MenuItem from './MenuItem';
import useGlobal from '../services/useGlobal';
import logoCb from '../logo-cb.jpeg';

export default function Menu({ visible = true }) {
  const { role, username } = useGlobal();
  const isAdmin = role === 'admin';
  const isOp = role === 'operador';

  function logout() {
    localStorage.removeItem('session');
    window.location.href = '/';
  }

  return (
    <nav
      className="cb-navbar"
      style={{ display: visible ? 'flex' : 'none' }}
    >
      <div className="cb-brand">
        <img src={logoCb} alt="Castro Barro" />
        <div className="cb-brand-text">
          <strong>CASTRO BARRO</strong>
          <span>Fábrica & Ventas</span>
        </div>
      </div>

      <div className="cb-menu-links">
        <MenuItem to="/">Inicio / Catálogo</MenuItem>
        {isOp && <MenuItem to="/productos">Fábrica y Stock</MenuItem>}
        {isAdmin && <MenuItem to="/users">Usuarios</MenuItem>}
        <MenuItem to="/about">Acerca de</MenuItem>
      </div>

      <div className="cb-menu-user">
        {username ? (
          <>
            <span className="cb-user-badge">Hola, {username}</span>
            <MenuItem onClick={logout}>Salir</MenuItem>
          </>
        ) : (
          <MenuItem to="/login">Login</MenuItem>
        )}
      </div>
    </nav>
  );
}