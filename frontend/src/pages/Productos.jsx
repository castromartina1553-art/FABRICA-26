import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../services/useApi';
import useGlobal from '../services/useGlobal';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import logoCb from '../logo-cb.jpeg';

export default function Productos() {
  const api = useApi();
  const { role } = useGlobal();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = role === 'admin';
  const isOperador = role === 'operador';
  const canProduce = isAdmin || isOperador;

  async function loadProducts() {
    try {
      setLoading(true);
      const data = await api.getJson('/products');
      const list = Array.isArray(data) ? data : (data?.products || data?.data || []);
      setProducts(list);
    } catch (error) {
      toast.error(error?.message || 'Error al cargar el inventario');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAddProduction(prod, lote = 10) {
    try {
      const nuevoStock = Number(prod.stock) + lote;
      await api.patchJson(`/products/${encodeURIComponent(prod.produname)}`, {
        stock: nuevoStock,
      });
      toast.success(`+${lote} unidades sumadas a "${prod.produname}"`);
      loadProducts();
    } catch (error) {
      toast.error(error?.message || 'No se pudo actualizar el stock');
    }
  }

  async function handleDelete(produname) {
    const result = await Swal.fire({
      title: '¿Eliminar producto?',
      text: `Se eliminará "${produname}" del catálogo y del inventario.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#111827',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (result.isConfirmed) {
      try {
        await api.deleteJson(`/products/${encodeURIComponent(produname)}`);
        toast.success('Producto eliminado');
        loadProducts();
      } catch (error) {
        toast.error(error?.message || 'Error al eliminar');
      }
    }
  }

  const totalUnidades = products.reduce((acc, p) => acc + Number(p.stock || 0), 0);
  const stockBajoCount = products.filter(p => Number(p.stock) <= 15).length;

  return (
    <div className="cb-container">
      {/* Cabecera */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>Fábrica y Control de Stock</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--cb-muted)' }}>
            Inventario en planta, carga de lotes producidos y catálogo activo
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {isAdmin && (
            <Link to="/productos/new" className="cb-btn cb-btn-accent">
              + Nuevo Artículo
            </Link>
          )}
          <button type="button" className="cb-btn cb-btn-outline" onClick={loadProducts}>
            Actualizar
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div className="cb-card">
          <span style={{ fontSize: '0.82rem', color: 'var(--cb-muted)' }}>Artículos en catálogo</span>
          <strong style={{ display: 'block', fontSize: '1.75rem', marginTop: '0.25rem' }}>
            {products.length}
          </strong>
        </div>
        <div className="cb-card">
          <span style={{ fontSize: '0.82rem', color: 'var(--cb-muted)' }}>Unidades totales en stock</span>
          <strong style={{ display: 'block', fontSize: '1.75rem', marginTop: '0.25rem' }}>
            {totalUnidades.toLocaleString('es-AR')}
          </strong>
        </div>
        <div className="cb-card">
          <span style={{ fontSize: '0.82rem', color: 'var(--cb-muted)' }}>Alertas stock bajo (≤15)</span>
          <strong
            style={{
              display: 'block',
              fontSize: '1.75rem',
              marginTop: '0.25rem',
              color: stockBajoCount > 0 ? 'var(--cb-warning)' : 'var(--cb-success)',
            }}
          >
            {stockBajoCount}
          </strong>
        </div>
      </div>

      {/* Tabla */}
      <div className="cb-card">
        {loading ? (
          <p style={{ color: 'var(--cb-muted)' }}>Cargando inventario...</p>
        ) : (
          <div className="cb-table-wrapper">
            <table className="cb-table">
              <thead>
                <tr>
                  <th>Artículo</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  {canProduce && <th>Acciones de Fábrica</th>}
                </tr>
              </thead>
              <tbody>
                {products.map(prod => {
                  const stockNum = Number(prod.stock);
                  return (
                    <tr key={prod.produname}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={prod.imagen || logoCb}
                            alt={prod.produname}
                            onError={e => { e.currentTarget.src = logoCb; }}
                            style={{
                              width: '44px',
                              height: '44px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                              border: '1px solid var(--cb-border)',
                              backgroundColor: '#ffffff',
                            }}
                          />
                          <div>
                            <strong>{prod.produname}</strong>
                            {prod.descripcion && (
                              <div style={{ fontSize: '0.8rem', color: 'var(--cb-muted)' }}>
                                {prod.descripcion}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{prod.categoria || 'General'}</td>
                      <td>${Number(prod.precio).toLocaleString('es-AR')}</td>
                      <td>
                        {stockNum <= 0 ? (
                          <span className="cb-badge cb-badge-out">0 unid.</span>
                        ) : stockNum <= 15 ? (
                          <span className="cb-badge cb-badge-low">{stockNum} unid.</span>
                        ) : (
                          <span className="cb-badge cb-badge-ok">{stockNum} unid.</span>
                        )}
                      </td>
                     {canProduce && (
                      <td style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="cb-btn cb-btn-accent"
                          onClick={() => handleAddProduction(prod, 10)}
                        >
                        +10 Lote
                        </button>
                        <Link
                        to={`/productos/${encodeURIComponent(prod.produname)}/edit`}
                        className="cb-btn cb-btn-primary"
                        >
                        Editar
                        </Link>
                        <button
                        type="button"
                        className="cb-btn cb-btn-danger"
                        onClick={() => handleDelete(prod.produname)}
                        >
                        Eliminar
                        </button>
                      </td>
                  )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}