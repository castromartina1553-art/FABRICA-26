import { Link } from 'react-router-dom';
import logoCb from '../logo-cb.jpeg';

export default function About() {
  return (
    <div className="cb-container">
      {/* Cabecera */}
      <div
        className="cb-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2rem',
          flexWrap: 'wrap',
          marginBottom: '2rem',
        }}
      >
        <img
          src={logoCb}
          alt="Castro Barro - Fábrica de Cepillos, Lampazos y Escobas"
          style={{ height: '140px', width: 'auto', mixBlendMode: 'multiply' }}
        />
        <div style={{ flex: 1, minWidth: '250px' }}>
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'var(--cb-accent)',
              letterSpacing: '1px',
            }}
          >
            Sobre Nosotros
          </span>
          <h1 style={{ margin: '0.35rem 0 0.75rem', fontSize: '1.9rem' }}>
            Castro Barro
          </h1>
          <p style={{ margin: 0, color: 'var(--cb-muted)', lineHeight: 1.6 }}>
            Somos una fábrica dedicada a la elaboración y comercialización directa de{' '}
            <strong>cepillos, lampazos y escobas</strong>. Combinamos materiales resistentes y
            terminaciones durables para abastecer tanto a hogares como a comercios,
            ferreterías e instituciones.
          </p>
        </div>
      </div>

      {/* Pilares del negocio */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        <div className="cb-card">
          <h3 style={{ marginTop: 0 }}>Fabricación Propia</h3>
          <p style={{ color: 'var(--cb-muted)', lineHeight: 1.5, marginBottom: 0 }}>
            Controlamos cada etapa de producción y stock para garantizar calidad constante en
            cerdas, bases, cabos y ensambles.
          </p>
        </div>

        <div className="cb-card">
          <h3 style={{ marginTop: 0 }}>Venta Mayorista y Minorista</h3>
          <p style={{ color: 'var(--cb-muted)', lineHeight: 1.5, marginBottom: 0 }}>
            Atendemos pedidos por unidad para el hogar y compras por bulto o lote directo de
            fábrica para revendedores.
          </p>
        </div>

        <div className="cb-card">
          <h3 style={{ marginTop: 0 }}>Líneas de Productos</h3>
          <p style={{ color: 'var(--cb-muted)', lineHeight: 1.5, marginBottom: 0 }}>
            Escobas de interior y barrendero, lampazos de algodón y microfibra, cepillos de
            mano, lavaplatos y repuestos.
          </p>
        </div>
      </div>

      {/* Llamado a la acción */}
      <div
        className="cb-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          backgroundColor: 'var(--cb-black)',
          color: '#ffffff',
        }}
      >
        <div>
          <h3 style={{ margin: '0 0 0.25rem' }}>¿Necesitas hacer un pedido?</h3>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.95rem' }}>
            Explora nuestro catálogo actualizado con stock en tiempo real.
          </p>
        </div>
        <Link to="/" className="cb-btn cb-btn-accent">
          Ver Catálogo de Productos
        </Link>
      </div>
    </div>
  );
}