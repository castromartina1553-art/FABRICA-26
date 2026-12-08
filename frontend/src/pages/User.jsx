import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Form from '../components/Form';
import TextField from '../components/TextField';
import SecretField from '../components/SecretField';
import SelectField from '../components/SelectField';
import { toast } from 'react-toastify';
import useUser from '../services/useUser';

export default function User() {
  const { username } = useParams();
  const { getUser, updateUser, addUser } = useUser();
  const navigate = useNavigate();
  const [disabled, setDisabled] = useState(false);

  const [data, setData] = useState({
    username: '',
    displayName: '',
    email: '',
    password: '',
    role: 'user',
  });

  useEffect(() => {
    if (!username) return;

    getUser(username)
      .then(userData => setData({ ...userData, password: '' }))
      .catch(err => toast.error(err?.message || 'Error al cargar los datos del usuario'));
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  async function submitHandler(e) {
    e.preventDefault();

    if (!data.email.includes('@')) {
      toast.error('El correo electrónico no es válido');
      return;
    }

    setDisabled(true);
    try {
      const payload = { ...data };
      if (username && !payload.password) {
        delete payload.password;
      }

      if (username) {
        await updateUser(username, payload);
      } else {
        await addUser(payload);
      }

      toast.success(`Usuario ${username ? 'modificado' : 'agregado'} correctamente`);
      navigate('/users');
    } catch (err) {
      toast.error(err?.message || 'Error al guardar el usuario');
    } finally {
      setDisabled(false);
    }
  }

  return (
    <div className="cb-container">
      <Form
        title={username ? `Modificando usuario: ${username}` : 'Agregar usuario'}
        onSubmit={submitHandler}
        submitLabel={username ? 'Modificar' : 'Agregar'}
        onCancel={() => navigate('/users')}
        disabled={disabled}
      >
        <TextField
          label="Nombre de usuario:"
          value={data.username}
          onChange={newValue => setData(d => ({ ...d, username: newValue }))}
          required
          disabled={disabled || Boolean(username)}
        />
        <TextField
          label="Nombre completo:"
          value={data.displayName}
          onChange={newValue => setData(d => ({ ...d, displayName: newValue }))}
          required
          disabled={disabled}
        />
        <TextField
          label="Correo electrónico:"
          value={data.email}
          onChange={newValue => setData(d => ({ ...d, email: newValue }))}
          required
          disabled={disabled}
        />
        <SecretField
          label={username ? 'Nueva contraseña (opcional):' : 'Contraseña:'}
          value={data.password}
          onChange={newValue => setData(d => ({ ...d, password: newValue }))}
          required={!username}
          disabled={disabled}
        />
        <SelectField
          label="Rol:"
          value={data.role}
          onChange={newValue => setData(d => ({ ...d, role: newValue }))}
          options={[
            { value: 'user', label: 'Usuario (Cliente)' },
            { value: 'operador', label: 'Operador (Fábrica / Stock)' },
            { value: 'admin', label: 'Administrador' },
          ]}
          required
          disabled={disabled}
        />
      </Form>
    </div>
  );
}