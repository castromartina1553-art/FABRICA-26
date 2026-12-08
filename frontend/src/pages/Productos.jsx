import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../services/useApi';
import { toast } from 'react-toastify';
import useGlobal from '../services/useGlobal';

export default function Productos() {
  const { getJson, deleteJson, patchJson } = useApi();
  const { role } = useGlobal();
  const isAdmin = role === 'admin';
  const isOp= role === 'operador';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error] = useState('');

  async function fetchProducts() {
    try {
      setLoading(true);
      const data = await getJson('/products');
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error('Error al obtener el inventario de fábrica.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  async function handleAddProduction(product, cantidad = 10) {
    try {
      const nuevoStock = Number(product.stock) + cantidad;
      await patchJson(`/products/${encodeURIComponent(product.produname)}`, {
        stock: nuevoStock,
      });
      fetchProducts();
    } catch (err) {
      toast.error('No se pudo registrar el lote de producción: ' + err.message);
    }
  }

  async function handleDelete(produname) {
    if (!window.confirm(`¿Eliminar "${produname}" del catálogo?`)) return;
    try {
      await deleteJson(`/products/${encodeURIComponent(produname)}`);
      fetchProducts();
    } catch (err) {
      toast.error('No se pudo eliminar el producto: ' + err.message);
    }
  }

  return (
    <div className="cb-container">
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
            Inventario de cepillos, lampazos y escobas producidos
          </p>
        </div>

        {isOp && (
          <Link to="/productos/new" className="cb-btn cb-btn-accent">
            + Nuevo Artículo
          </Link>
        )}
      </div>

      {error && (
        <div className="cb-card" style={{ color: 'var(--cb-danger)', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <div className="cb-card">
        {loading ? (
          <p>Cargando inventario...</p>
        ) : (
          <div className="cb-table-wrapper">
            <table className="cb-table">
              <thead>
                <tr>
                  <th>Artículo</th>
                  <th>Precio Unitario</th>
                  <th>Stock Disponible</th>
                  {isOp && <th>Acciones de Fábrica</th>}
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod.produname}>
                    <td>
                      <strong>{prod.produname}</strong>
                    </td>
                    <td>${Number(prod.precio).toLocaleString('es-AR')}</td>
                    <td>
                      <span
                        className={`cb-badge ${
                          prod.stock === 0
                            ? 'cb-badge-out'
                            : prod.stock < 15
                            ? 'cb-badge-low'
                            : 'cb-badge-ok'
                        }`}
                      >
                        {prod.stock} unidades
                      </span>
                    </td>
                    {isOp && (
                      <td style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button
                          className="cb-btn cb-btn-accent"
                          title="Registrar lote de producción"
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
                          className="cb-btn cb-btn-danger"
                          onClick={() => handleDelete(prod.produname)}
                        >
                          Eliminar
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}