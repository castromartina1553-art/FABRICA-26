import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useCart from '../services/useCart';
import useApi from '../services/useApi';
import useGlobal from '../services/useGlobal';
import { toast } from 'react-toastify';

export default function CartDrawer({ open, onClose }) {
  const { cart, cartTotal, updateQty, removeFromCart, clearCart } = useCart();
  const { postJson } = useApi();
  const { username } = useGlobal();
  const navigate = useNavigate();

  const [telefono, setTelefono] = useState('');
  const [nota, setNota] = useState('');
  const [sending, setSending] = useState(false);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!telefono.trim()) {
      toast.error('Ingresá un teléfono de contacto');
      return;
    }

    setSending(true);
    try {
      await postJson('/orders', {
        cliente: username,
        telefono: telefono.trim(),
        nota: nota.trim(),
        items: cart.map(i => ({
          produname: i.produname,
          cantidad: Number(i.cantidad),
        })),
      });

      toast.success('¡Pedido enviado a fábrica!');
      clearCart();
      setTelefono('');
      setNota('');
      window.dispatchEvent(new Event('cb-reload-products'));
      onClose();
      navigate('/pedidos');
    } catch (error) {
      toast.error(error?.message || 'Error al confirmar el pedido');
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      <aside
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '420px',
          height: '100%',
          backgroundColor: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.35rem',
          boxShadow: '-8px 0 25px rgba(15, 23, 42, 0.12)',
        }}
      >
        {/* 1. Header del carrito */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--cb-border)',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--cb-black)' }}>
            Tu Carrito ({cart.reduce((acc, i) => acc + i.cantidad, 0)})
          </h2>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: '1px solid var(--cb-border)',
              borderRadius: '8px',
              padding: '0.35rem 0.65rem',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>

        {/* 2. Lista de productos */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {cart.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--cb-muted)', marginTop: '2rem' }}>
              No hay productos en tu pedido todavía.
            </p>
          ) : (
            cart.map(item => (
              <div
                key={item.produname}
                style={{
                  border: '1px solid var(--cb-border)',
                  borderRadius: '12px',
                  padding: '0.85rem',
                  backgroundColor: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--cb-black)' }}>
                      {item.produname}
                    </strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--cb-muted)' }}>
                      ${Number(item.precio).toLocaleString('es-AR')} c/u · Subtotal: $
                      {(Number(item.precio) * item.cantidad).toLocaleString('es-AR')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.produname)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#dc2626',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Quitar
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.6rem' }}>
                  <button
                    type="button"
                    onClick={() => updateQty(item.produname, item.cantidad - 1)}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '6px',
                      border: '1px solid var(--cb-border)',
                      backgroundColor: '#ffffff',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    -
                  </button>
                  <span style={{ fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>{item.cantidad}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.produname, item.cantidad + 1)}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '6px',
                      border: '1px solid var(--cb-border)',
                      backgroundColor: '#ffffff',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 3. Pie del carrito */}
        {cart.length > 0 && (
          <div style={{ borderTop: '1px solid var(--cb-border)', paddingTop: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', marginBottom: '0.85rem' }}>
              <strong>Total:</strong>
              <strong>${cartTotal.toLocaleString('es-AR')}</strong>
            </div>

            {!username ? (
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid var(--cb-border)',
                  borderRadius: '12px',
                  padding: '1rem',
                  textAlign: 'center',
                }}
              >
                <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', color: 'var(--cb-muted)' }}>
                  Iniciá sesión o creá tu cuenta para confirmar el pedido y guardar tu historial.
                </p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="cb-btn cb-btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      onClose();
                      navigate('/login');
                    }}
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    className="cb-btn cb-btn-accent"
                    style={{ flex: 1 }}
                    onClick={() => {
                      onClose();
                      navigate('/login?modo=registro');
                    }}
                  >
                    Registrarse
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--cb-muted)' }}>
                  Pedido a nombre de: <strong style={{ color: 'var(--cb-black)' }}>{username}</strong>
                </div>

                <input
                  type="tel"
                  placeholder="Teléfono / WhatsApp *"
                  value={telefono}
                  onChange={e => setTelefono(e.target.value)}
                  required
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--cb-border)',
                    fontSize: '0.92rem',
                  }}
                />

                <input
                  type="text"
                  placeholder="Nota (retiro en planta, envío, bulto...)"
                  value={nota}
                  onChange={e => setNota(e.target.value)}
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--cb-border)',
                    fontSize: '0.92rem',
                  }}
                />

                <button
                  type="submit"
                  className="cb-btn cb-btn-accent"
                  disabled={sending}
                  style={{ width: '100%', padding: '0.75rem', marginTop: '0.25rem' }}
                >
                  {sending ? 'Confirmando...' : 'Confirmar Pedido a Fábrica'}
                </button>
              </form>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}