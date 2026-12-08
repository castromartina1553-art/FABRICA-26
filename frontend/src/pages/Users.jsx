import { useState, useEffect } from 'react';
import useUser from '../services/useUser';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

export default function Users() {
  const navigate = useNavigate();
  const { getUsers, deleteUser } = useUser();
  const [list, setList] = useState([]);

  async function loadList() {
    const res = await getUsers();
    setList(Array.isArray(res) ? res : []);
  }

  useEffect(() => {
    loadList();
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const eliminarUsuario = async (username) => {
    const result = await Swal.fire({
      title: 'Confirmar la eliminación del usuario',
      text: `Se eliminará a "${username}" y no se podrá revertir.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#111827',
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await deleteUser(username);
      await loadList();
    }
  };

  function getRoleBadge(role) {
    if (role === 'admin') return <span className="cb-badge cb-badge-out">Administrador</span>;
    if (role === 'operador') return <span className="cb-badge cb-badge-low">Operador Fábrica</span>;
    return <span className="cb-badge cb-badge-ok">Usuario</span>;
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
          marginBottom: '1.5rem'
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>Gestión de Usuarios</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--cb-muted)' }}>
            Administradores, operadores de fábrica y clientes registrados
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="cb-btn cb-btn-accent" onClick={() => navigate('/users/new')}>
            + Agregar Usuario
          </button>
          <button className="cb-btn cb-btn-primary" onClick={() => loadList()}>
            Actualizar
          </button>
        </div>
      </div>

      <div className="cb-card">
        <div className="cb-table-wrapper">
          <table className="cb-table data-table">
            <thead>
              <tr>
                <th>Nombre de usuario</th>
                <th>Nombre completo</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {list.map(row => (
                <tr key={row.username}>
                  <td><strong>{row.username}</strong></td>
                  <td>{row.displayName}</td>
                  <td>{row.email}</td>
                  <td>{getRoleBadge(row.role)}</td>
                  <td style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="cb-btn cb-btn-primary"
                      onClick={() => navigate(`/users/${row.username}/edit`)}
                    >
                      Modificar
                    </button>
                    <button
                      className="cb-btn cb-btn-danger"
                      onClick={() => eliminarUsuario(row.username)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}