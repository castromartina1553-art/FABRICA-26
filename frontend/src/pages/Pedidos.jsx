import { useState, useEffect } from 'react';
import useApi from '../services/useApi';
import useGlobal from '../services/useGlobal';
import { toast } from 'react-toastify';
import logoCb from '../logo-cb.jpeg';

const ESTADOS_LABEL = {
  pendiente: { label: 'Pendiente', badge: 'cb-badge-low' },
  en_preparacion: { label: 'En preparación', badge: 'cb-badge-low' },
  entregado: { label: 'Entregado', badge: 'cb-badge-ok' },
  cancelado: { label: 'Cancelado', badge: 'cb-badge-out' },
};

export default function Pedidos() {
  const api = useApi();
  const { role } = useGlobal();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const canManage = role === 'admin' || role === 'operador';

  async function loadOrders() {
    try {
      setLoading(true);
      const endpoint = canManage ? '/orders' : '/orders/my';
      const data = await api.getJson(endpoint);
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error?.message || 'Error al cargar los pedidos');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  async function handleStatusChange(orderId, newStatus) {
    try {
      await api.patchJson(`/orders/${orderId}`, { estado: newStatus });
      toast.success('Estado del pedido actualizado');
      loadOrders();
    } catch (error) {
      toast.error(error?.message || 'No se pudo actualizar el estado');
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
          <h1 style={{ margin: 0 }}>
            {canManage ? 'Pedidos Entrantes a Fábrica' : 'Mis Pedidos'}
          </h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--cb-muted)' }}>
            {canManage
              ? 'Gestioná la preparación y entrega de los pedidos confirmados desde el catálogo'
              : 'Consultá el detalle y estado de tus compras en Castro Barro'}
          </p>
        </div>

        <button type="button" className="cb-btn cb-btn-primary" onClick={loadOrders}>
          Actualizar lista
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--cb-muted)' }}>Cargando pedidos...</p>
      ) : orders.length === 0 ? (
        <div className="cb-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3 style={{ marginTop: 0 }}>Todavía no hay pedidos registrados</h3>
          <p style={{ color: 'var(--cb-muted)', marginBottom: 0 }}>
            Cuando se confirme una compra desde el carrito aparecerá automáticamente aquí.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map(order => {
            const estadoInfo = ESTADOS_LABEL[order.estado] || {
              label: order.estado,
              badge: 'cb-badge-low',
            };

            return (
              <div key={order._id} className="cb-card">
                {/* Cabecera del pedido */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid var(--cb-border)',
                    marginBottom: '1rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.08rem' }}>Cliente: {order.cliente}</strong>
                      <span className={`cb-badge ${estadoInfo.badge}`}>{estadoInfo.label}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--cb-muted)', marginTop: '0.3rem' }}>
                      Fecha: {new Date(order.fecha).toLocaleString('es-AR')}
                      {order.telefono && ` · Tel: ${order.telefono}`}
                    </div>
                    {order.nota && (
                      <div style={{ fontSize: '0.85rem', color: 'var(--cb-text)', marginTop: '0.25rem' }}>
                        <strong>Nota:</strong> {order.nota}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--cb-muted)' }}>
                        Total del pedido
                      </span>
                      <strong style={{ fontSize: '1.35rem' }}>
                        ${Number(order.total).toLocaleString('es-AR')}
                      </strong>
                    </div>

                    {canManage && (
                      <select
                        value={order.estado}
                        onChange={e => handleStatusChange(order._id, e.target.value)}
                        style={{
                          padding: '0.55rem 0.85rem',
                          borderRadius: '8px',
                          border: '1px solid var(--cb-border)',
                          fontWeight: 600,
                          backgroundColor: '#f8fafc',
                        }}
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="en_preparacion">En preparación</option>
                        <option value="entregado">Entregado</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    )}
                  </div>
                </div>

                {/* Detalle de artículos */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {order.items?.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.5rem 0.75rem',
                        backgroundColor: '#f8fafc',
                        borderRadius: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={item.imagen || logoCb}
                          alt={item.produname}
                          onError={e => { e.currentTarget.src = logoCb; }}
                          style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '6px',
                            objectFit: 'cover',
                            backgroundColor: '#ffffff',
                            border: '1px solid var(--cb-border)',
                          }}
                        />
                        <span>
                          <strong>{item.cantidad}x</strong> {item.produname}
                        </span>
                      </div>
                      <span style={{ fontWeight: 600 }}>
                        ${Number(item.subtotal).toLocaleString('es-AR')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}