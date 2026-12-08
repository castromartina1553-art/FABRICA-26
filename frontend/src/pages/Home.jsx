import { useEffect, useState } from 'react';
import useApi from '../services/useApi';
import logoCb from '../logo-cb.jpeg';

export default function Home() {
  const { getJson } = useApi();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [orderMessage, setOrderMessage] = useState('');

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        const data = await getJson('/products');
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        setError('No se pudo cargar el catálogo de productos.');
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const filteredProducts = products.filter((p) =>
    p.produname.toLowerCase().includes(search.toLowerCase())
  );

  function addToCart(product) {
    setOrderMessage('');
    setCart((prev) => {
      const existing = prev.find((item) => item.produname === product.produname);
      if (existing) {
        if (existing.cantidad >= product.stock) return prev;
        return prev.map((item) =>
          item.produname === product.produname
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prev, { ...product, cantidad: 1 }];
    });
  }

  function removeFromCart(produname) {
    setCart((prev) => prev.filter((item) => item.produname !== produname));
  }

  const totalVenta = cart.reduce(
    (acc, item) => acc + Number(item.precio) * item.cantidad,
    0
  );

  function handleConfirmOrder() {
    if (cart.length === 0) return;
    setOrderMessage(
      `¡Pedido registrado por $${totalVenta.toLocaleString('es-AR')}! Nos comunicaremos para coordinar la entrega.`
    );
    setCart([]);
  }

  return (
    <div className="cb-container">
      {/* Banner principal de marca */}
      <div
        className="cb-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.5rem',
          marginBottom: '2rem',
          borderLeft: '6px solid var(--cb-black)',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'var(--cb-accent)',
              letterSpacing: '1px',
            }}
          >
            Venta Directa de Fábrica
          </span>
          <h1 style={{ margin: '0.35rem 0', fontSize: '1.8rem' }}>
            Castro Barro
          </h1>
          <p style={{ margin: 0, color: 'var(--cb-muted)' }}>
            Fábrica de Cepillos, Lampazos y Escobas. Calidad industrial y hogar.
          </p>
        </div>
        <img
          src={logoCb}
          alt="Logo Castro Barro"
          style={{ height: '90px', mixBlendMode: 'multiply' }}
        />
      </div>

      {/* Buscador */}
      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          placeholder="Buscar artículo (ej. Escoba, Lampazo, Cepillo)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '0.8rem 1rem',
            borderRadius: '10px',
            border: '1px solid var(--cb-border)',
            fontSize: '1rem',
          }}
        />
      </div>

      {error && (
        <div className="cb-card" style={{ color: 'var(--cb-danger)', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {/* Grilla Catálogo + Carrito de Venta */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
          alignItems: 'start',
        }}
      >
        {/* Listado de productos */}
        <div
          style={{
            gridColumn: 'span 2',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '1rem',
          }}
        >
          {loading ? (
            <p>Cargando artículos de fábrica...</p>
          ) : filteredProducts.length === 0 ? (
            <p style={{ color: 'var(--cb-muted)' }}>No se encontraron productos.</p>
          ) : (
            filteredProducts.map((prod) => (
              <div
                key={prod.produname}
                className="cb-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <span
                      className={`cb-badge ${
                        prod.stock > 0 ? 'cb-badge-ok' : 'cb-badge-out'
                      }`}
                    >
                      {prod.stock > 0 ? `Stock: ${prod.stock}` : 'Sin stock'}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>
                    {prod.produname}
                  </h3>
                  <p
                    style={{
                      fontSize: '1.4rem',
                      fontWeight: 700,
                      color: 'var(--cb-black)',
                      margin: '0 0 1rem 0',
                    }}
                  >
                    ${Number(prod.precio).toLocaleString('es-AR')}
                  </p>
                </div>

                <button
                  className="cb-btn cb-btn-primary"
                  disabled={prod.stock <= 0}
                  onClick={() => addToCart(prod)}
                  style={{
                    width: '100%',
                    opacity: prod.stock <= 0 ? 0.5 : 1,
                  }}
                >
                  {prod.stock > 0 ? '+ Agregar al pedido' : 'Agotado'}
                </button>
              </div>
            ))
          )}
        </div>

        {/* Resumen de Pedido / Venta */}
        <div className="cb-card" style={{ position: 'sticky', top: '1rem' }}>
          <h3 style={{ marginTop: 0, borderBottom: '1px solid var(--cb-border)', paddingBottom: '0.75rem' }}>
            Detalle de Compra
          </h3>

          {orderMessage && (
            <div
              style={{
                background: '#dcfce7',
                color: 'var(--cb-success)',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.9rem',
                marginBottom: '1rem',
              }}
            >
              {orderMessage}
            </div>
          )}

          {cart.length === 0 ? (
            <p style={{ color: 'var(--cb-muted)', fontSize: '0.9rem' }}>
              Selecciona cepillos, lampazos o escobas del catálogo para armar tu pedido.
            </p>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {cart.map((item) => (
                  <div
                    key={item.produname}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderBottom: '1px solid var(--cb-border)',
                      paddingBottom: '0.5rem',
                    }}
                  >
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.95rem' }}>
                        {item.produname}
                      </strong>
                      <small style={{ color: 'var(--cb-muted)' }}>
                        {item.cantidad} x ${item.precio}
                      </small>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <strong>${item.cantidad * item.precio}</strong>
                      <button
                        onClick={() => removeFromCart(item.produname)}
                        className="cb-btn cb-btn-danger"
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '1.25rem',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                }}
              >
                <span>Total:</span>
                <span>${totalVenta.toLocaleString('es-AR')}</span>
              </div>

              <button
                className="cb-btn cb-btn-accent"
                onClick={handleConfirmOrder}
                style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }}
              >
                Confirmar Pedido
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}