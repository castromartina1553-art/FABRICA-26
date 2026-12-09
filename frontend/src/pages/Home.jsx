import { useState, useEffect, useMemo } from 'react';
import useApi from '../services/useApi';
import useCart from '../services/useCart';
import logoCb from '../logo-cb.jpeg';
import { useLocation } from 'react-router-dom';

const CATEGORIAS = ['Todos', 'Escobas', 'Lampazos', 'Cepillos', 'Plumeros'];

export default function Home() {
  const api = useApi();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todos');
  const [orden, setOrden] = useState('relevancia');

  // Estado formulario contacto rápido
  const [contact, setContact] = useState({ nombre: '', correo: '', mensaje: '' });
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#catalogo') {
      const el = document.getElementById('catalogo');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [hash]);

  async function loadProducts() {
    try {
      setLoading(true);
      const data = await api.getJson('/products');
      const list = Array.isArray(data) ? data : (data?.products || data?.data || []);
      setProducts(list);
    } catch (error) {
      console.error('Error cargando catálogo:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
    window.addEventListener('cb-reload-products', loadProducts);
    return () => window.removeEventListener('cb-reload-products', loadProducts);
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredProducts = useMemo(() => {
    let list = products.filter(p => {
      const matchesSearch = p.produname.toLowerCase().includes(search.toLowerCase());
      const matchesCat =
        categoriaActiva === 'Todos' ||
        (p.categoria || '').toLowerCase() === categoriaActiva.toLowerCase() ||
        p.produname.toLowerCase().includes(categoriaActiva.slice(0, -1).toLowerCase());
      return matchesSearch && matchesCat;
    });

    if (orden === 'menor-precio') {
      list = [...list].sort((a, b) => a.precio - b.precio);
    } else if (orden === 'mayor-precio') {
      list = [...list].sort((a, b) => b.precio - a.precio);
    }
    return list;
  }, [products, search, categoriaActiva, orden]);

  function handleWhatsAppContact(e) {
    e.preventDefault();
    const texto = `Hola Castro Barro! Soy ${contact.nombre || 'un cliente'}. ${contact.mensaje}`;
    window.open(`https://wa.me/5492640000000?text=${encodeURIComponent(texto)}`, '_blank');
  }

  return (
    <div>
      {/* 1. HERO BANNER LUMINOSO */}
      <section
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid var(--cb-border)',
          padding: '3.5rem 0',
        }}
      >
        <div
          className="cb-container"
          style={{
            paddingTop: 0,
            paddingBottom: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.78rem',
                fontWeight: 800,
                letterSpacing: '1.2px',
                color: 'var(--cb-accent)',
                textTransform: 'uppercase',
                marginBottom: '0.75rem',
              }}
            >
              Venta directa de fábrica
            </span>
            <h1
              style={{
                fontSize: 'clamp(2.1rem, 4vw, 3.2rem)',
                lineHeight: 1.1,
                margin: '0 0 1.1rem',
                color: 'var(--cb-black)',
              }}
            >
              Todo para la limpieza, hecho para durar.
            </h1>
            <p
              style={{
                fontSize: '1.05rem',
                lineHeight: 1.6,
                color: 'var(--cb-muted)',
                margin: '0 0 1.75rem',
                maxWidth: '520px',
              }}
            >
              Fabricamos y vendemos escobas, lampazos, cepillos y artículos de limpieza para
              hogares, comercios, ferreterías e instituciones.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <a href="#catalogo" className="cb-btn cb-btn-accent" style={{ padding: '0.75rem 1.4rem' }}>
                Ver catálogo
              </a>
              <a href="#mayorista" className="cb-btn cb-btn-outline" style={{ padding: '0.75rem 1.4rem' }}>
                Comprar por mayor
              </a>
            </div>
          </div>

          {/* Tarjeta derecha con logo CB */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid var(--cb-border)',
              borderRadius: '24px',
              padding: '2.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 10px 25px rgba(15, 23, 42, 0.05)',
            }}
          >
            <img
              src={logoCb}
              alt="Castro Barro"
              style={{
                maxHeight: '210px',
                width: 'auto',
                mixBlendMode: 'multiply',
              }}
            />
          </div>
        </div>

        {/* 3 PILARES */}
        <div
          className="cb-container"
          style={{
            paddingBottom: 0,
            paddingTop: '2.5rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.25rem',
          }}
        >
          <div className="cb-card" style={{ backgroundColor: '#f8fafc' }}>
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem' }}>🏭 Fabricación propia</h3>
            <p style={{ margin: 0, color: 'var(--cb-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Controlamos cada etapa para una calidad constante en cerdas, cabos y bases.
            </p>
          </div>
          <div className="cb-card" style={{ backgroundColor: '#f8fafc' }}>
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem' }}>📦 Mayor y menor</h3>
            <p style={{ margin: 0, color: 'var(--cb-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Por unidad o por bulto, con precios directos de fábrica sin intermediarios.
            </p>
          </div>
          <div className="cb-card" style={{ backgroundColor: '#f8fafc' }}>
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem' }}>🚚 Entregas</h3>
            <p style={{ margin: 0, color: 'var(--cb-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Coordinamos envío a comercios o retiro directo por nuestra planta.
            </p>
          </div>
        </div>
      </section>

      {/* 2. CATÁLOGO CON FOTOS, BUSCADOR Y PÍLDORAS */}
      <section id="catalogo" className="cb-container" style={{ paddingTop: '3rem' }}>
        <h2 style={{ fontSize: '1.85rem', margin: '0 0 0.35rem' }}>Catálogo</h2>
        <p style={{ margin: '0 0 1.5rem', color: 'var(--cb-muted)' }}>
          Elegí tus productos, armá el carrito y confirmá tu pedido directo a fábrica.
        </p>

        {/* Barra buscador + ordenar */}
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap',
            marginBottom: '1.1rem',
          }}
        >
          <input
            type="text"
            placeholder="Buscar artículo (escoba, lampazo, cepillo...)"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              flex: 1,
              minWidth: '240px',
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              border: '1px solid var(--cb-border)',
              backgroundColor: '#ffffff',
              fontSize: '0.95rem',
            }}
          />

          <select
            value={orden}
            onChange={e => setOrden(e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              border: '1px solid var(--cb-border)',
              backgroundColor: '#ffffff',
              fontSize: '0.92rem',
              minWidth: '170px',
            }}
          >
            <option value="relevancia">Ordenar: Destacados</option>
            <option value="menor-precio">Menor precio</option>
            <option value="mayor-precio">Mayor precio</option>
          </select>
        </div>

        {/* Píldoras de categoría */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          {CATEGORIAS.map(cat => (
            <button
              key={cat}
              type="button"
              className={`cb-pill ${categoriaActiva === cat ? 'active' : ''}`}
              onClick={() => setCategoriaActiva(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grilla de tarjetas con imagen */}
        {loading ? (
          <p style={{ color: 'var(--cb-muted)' }}>Cargando productos...</p>
        ) : filteredProducts.length === 0 ? (
          <div className="cb-card" style={{ textAlign: 'center', padding: '2.5rem' }}>
            <p style={{ margin: 0, color: 'var(--cb-muted)' }}>
              No encontramos artículos que coincidan con tu búsqueda.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(255px, 1fr))',
              gap: '1.35rem',
            }}
          >
            {filteredProducts.map(prod => {
              const sinStock = prod.stock <= 0;
              const stockBajo = prod.stock > 0 && prod.stock <= 15;

              return (
                <div
                  key={prod.produname}
                  className="cb-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '1.1rem',
                  }}
                >
                  <div>
                    {/* Contenedor de imagen */}
                    <div
                      style={{
                        width: '100%',
                        height: '185px',
                        borderRadius: '12px',
                        backgroundColor: '#ffffff',
                        border: '1px solid var(--cb-border)',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0.75rem',
                        marginBottom: '0.9rem',
                      }}
                    >
                      <img
                        src={prod.imagen || logoCb}
                        alt={prod.produname}
                        onError={e => { e.currentTarget.src = logoCb; }}
                        style={{
                          maxWidth: '100%',
                          maxHeight: '100%',
                          width: 'auto',
                          height: 'auto',
                          objectFit: 'contain',
                        }}
                      />
                    </div>
                    {/* Badge de stock */}
                    <div style={{ marginBottom: '0.55rem' }}>
                      {sinStock ? (
                        <span className="cb-badge cb-badge-out">Sin stock</span>
                      ) : stockBajo ? (
                        <span className="cb-badge cb-badge-low">Últimas {prod.stock}</span>
                      ) : (
                        <span className="cb-badge cb-badge-ok">En stock ({prod.stock})</span>
                      )}
                    </div>

                    <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.08rem' }}>{prod.produname}</h3>
                    {prod.descripcion && (
                      <p style={{ margin: '0 0 0.6rem', fontSize: '0.84rem', color: 'var(--cb-muted)' }}>
                        {prod.descripcion}
                      </p>
                    )}
                  </div>

                  <div>
                    <div
                      style={{
                        fontSize: '1.45rem',
                        fontWeight: 800,
                        color: 'var(--cb-black)',
                        margin: '0.5rem 0 0.85rem',
                      }}
                    >
                      ${Number(prod.precio).toLocaleString('es-AR')}
                    </div>

                    <button
                      type="button"
                      className="cb-btn cb-btn-primary"
                      style={{ width: '100%' }}
                      disabled={sinStock}
                      onClick={() => addToCart(prod)}
                    >
                      {sinStock ? 'Sin disponibilidad' : '+ Agregar al pedido'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. BANNER MAYORISTA */}
      <section id="mayorista" className="cb-container" style={{ paddingTop: '1rem' }}>
        <div
          style={{
            backgroundColor: 'var(--cb-black)',
            color: '#ffffff',
            borderRadius: '20px',
            padding: '2.25rem 2.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.65rem' }}>
              ¿Sos comercio o revendedor?
            </h2>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: '1rem' }}>
              Compras por bulto o lote directo de fábrica, con precios especiales y entrega coordinada.
            </p>
          </div>
          <a href="#contacto" className="cb-btn cb-btn-accent" style={{ padding: '0.8rem 1.5rem' }}>
            Pedir lista mayorista
          </a>
        </div>
      </section>

      {/* 4. SOBRE NOSOTROS */}
      <section className="cb-container" style={{ paddingTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', margin: '0 0 0.35rem' }}>Sobre nosotros</h2>
        <p style={{ margin: '0 0 1.5rem', color: 'var(--cb-muted)' }}>
          Una fábrica dedicada a la elaboración y venta directa de artículos de limpieza.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.25rem',
          }}
        >
          <div className="cb-card">
            <h3 style={{ marginTop: 0 }}>Materiales resistentes</h3>
            <p style={{ margin: 0, color: 'var(--cb-muted)', lineHeight: 1.6 }}>
              Cerdas, bases, cabos y ensambles pensados para uso intensivo, tanto en el hogar
              como en comercios e instituciones.
            </p>
          </div>
          <div className="cb-card">
            <h3 style={{ marginTop: 0 }}>Líneas de productos</h3>
            <p style={{ margin: 0, color: 'var(--cb-muted)', lineHeight: 1.6 }}>
              Escobas de interior y barrendero, lampazos de algodón y microfibra, cepillos de
              mano, lavaplatos y repuestos.
            </p>
          </div>
        </div>
      </section>

      {/* 5. CONTACTO DIRECTO */}
      <section id="contacto" className="cb-container" style={{ paddingTop: '1.5rem', paddingBottom: '3.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', margin: '0 0 0.35rem' }}>Contacto</h2>
        <p style={{ margin: '0 0 1.5rem', color: 'var(--cb-muted)' }}>
          Escribinos y te respondemos a la brevedad.
        </p>

        <form
          onSubmit={handleWhatsAppContact}
          className="cb-card"
          style={{ maxWidth: '580px', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
        >
          <input
            type="text"
            placeholder="Tu nombre"
            value={contact.nombre}
            onChange={e => setContact(c => ({ ...c, nombre: e.target.value }))}
            required
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              border: '1px solid var(--cb-border)',
            }}
          />
          <input
            type="email"
            placeholder="Tu correo (opcional)"
            value={contact.correo}
            onChange={e => setContact(c => ({ ...c, correo: e.target.value }))}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              border: '1px solid var(--cb-border)',
            }}
          />
          <textarea
            rows={4}
            placeholder="¿Qué necesitás? Contanos cantidades y productos."
            value={contact.mensaje}
            onChange={e => setContact(c => ({ ...c, mensaje: e.target.value }))}
            required
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              border: '1px solid var(--cb-border)',
              fontFamily: 'inherit',
            }}
          />
          <button type="submit" className="cb-btn cb-btn-accent" style={{ padding: '0.8rem' }}>
            Enviar por WhatsApp
          </button>
        </form>
      </section>
    </div>
  );
}