import { Link } from 'react-router-dom';
import logoCb from '../logo-cb.jpeg';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      style={{
        backgroundColor: 'var(--cb-black)',
        color: '#f8fafc',
        marginTop: 'auto',
        borderTop: '3px solid var(--cb-accent)',
      }}
    >
      <div
        className="cb-container"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2rem',
          paddingTop: '2.5rem',
          paddingBottom: '2rem',
        }}
      >
        {/* Columna 1: Identidad de marca */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '0.85rem',
            }}
          >
            <img
              src={logoCb}
              alt="Castro Barro"
              style={{
                height: '46px',
                width: 'auto',
                backgroundColor: '#ffffff',
                padding: '4px',
                borderRadius: '6px',
              }}
            />
            <div>
              <strong style={{ display: 'block', fontSize: '1.05rem', letterSpacing: '0.5px' }}>
                CASTRO BARRO
              </strong>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Fábrica & Venta Directa
              </span>
            </div>
          </div>
          <p style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>
            Elaboración propia de cepillos, lampazos y escobas de alta durabilidad para hogares,
            comercios e industria.
          </p>
        </div>

        {/* Columna 2: Accesos rápidos */}
        <div>
          <h4
            style={{
              margin: '0 0 0.85rem 0',
              fontSize: '0.9rem',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              color: '#94a3b8',
            }}
          >
            Navegación
          </h4>
          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              fontSize: '0.9rem',
            }}
          >
            <li>
              <Link to="/" style={{ color: '#e2e8f0', textDecoration: 'none' }}>
                Catálogo de Productos
              </Link>
            </li>
            <li>
              <Link to="/about" style={{ color: '#e2e8f0', textDecoration: 'none' }}>
                Sobre la Fábrica
              </Link>
            </li>
            <li>
              <Link to="/login" style={{ color: '#e2e8f0', textDecoration: 'none' }}>
                Acceso Personal / Clientes
              </Link>
            </li>
          </ul>
        </div>

        {/* Columna 3: Líneas y Atención */}
        <div>
          <h4
            style={{
              margin: '0 0 0.85rem 0',
              fontSize: '0.9rem',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              color: '#94a3b8',
            }}
          >
            Líneas y Ventas
          </h4>
          <p style={{ color: '#cbd5e1', fontSize: '0.88rem', margin: '0 0 0.4rem 0' }}>
            • Venta Mayorista y Minorista
          </p>
          <p style={{ color: '#cbd5e1', fontSize: '0.88rem', margin: '0 0 0.4rem 0' }}>
            • Pedidos directos de fábrica
          </p>
          <p style={{ color: '#cbd5e1', fontSize: '0.88rem', margin: 0 }}>
            • Lunes a Viernes de 9:00 a 14:00 hs
          </p>
        </div>
      </div>

      {/* Barra inferior de copyright */}
      <div
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '1rem 1.5rem',
          textAlign: 'center',
          fontSize: '0.8rem',
          color: '#94a3b8',
        }}
      >
        © {currentYear} Castro Barro — Fábrica de Cepillos, Lampazos y Escobas. Todos los derechos reservados.
      </div>
    </footer>
  );
}