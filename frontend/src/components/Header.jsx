export default function Header({ onClickMenu }) {
  return (
    <header
      style={{
        backgroundColor: 'var(--cb-black)',
        color: '#ffffff',
        padding: '0.4rem 2rem',
        fontSize: '0.8rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <span>Fábrica de Cepillos, Lampazos y Escobas — Venta Directa</span>
      <button
        type="button"
        onClick={onClickMenu}
        style={{
          background: 'transparent',
          border: '1px solid rgba(255,255,255,0.3)',
          color: '#ffffff',
          borderRadius: '4px',
          padding: '0.2rem 0.6rem',
          cursor: 'pointer',
          fontSize: '0.75rem',
        }}
      >
        Menú
      </button>
    </header>
  );
}