import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Form from '../components/Form';
import TextField from '../components/TextField';
import SecretField from '../components/SecretField';
import useLogin from '../services/useLogin';
import useUser from '../services/useUser';
import useApi from '../services/useApi';
import useGlobal from '../services/useGlobal';
import { toast } from 'react-toastify';
import logoCb from '../logo-cb.jpeg';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useLogin();
  const { addUser } = useUser();
  const { setAuthorization } = useApi();
  const { setUsername, setRole } = useGlobal();

  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get('modo') === 'registro');
  const [disabled, setDisabled] = useState(false);
  

  const [data, setData] = useState({
    username: '',
    displayName: '',
    email: '',
    password: '',
  });

  async function submitHandler(e) {
    e.preventDefault();
    setDisabled(true);

    try {
      if (isRegister) {
        if (!data.email.includes('@')) {
          toast.error('Ingresá un correo electrónico válido.');
          setDisabled(false);
          return;
        }
        if (data.password === '1234') {
          toast.error('La contraseña no puede ser 1234.');
          setDisabled(false);
          return;
        }

        // 1. Creamos la cuenta (el backend asigna role: 'user' automáticamente)
        await addUser({
          username: data.username.trim(),
          displayName: data.displayName.trim(),
          email: data.email.trim(),
          password: data.password,
        });

        toast.success('¡Cuenta creada! Iniciando sesión...');
      }

      // 2. Iniciamos sesión (tanto si venía de Login como recién registrado)
      const res = await login({
        username: data.username.trim(),
        password: data.password,
      });

      localStorage.setItem('session', JSON.stringify(res));
      setAuthorization('Bearer ' + res.authorizationToken);
      setUsername(res.username);
      setRole(res.role);

      if (!isRegister) {
        toast.success('Sesión iniciada correctamente.');
      }
      navigate('/');
    } catch (error) {
      console.error(error);
      toast.error(
        error?.message || (isRegister ? 'No se pudo crear la cuenta.' : 'Usuario o contraseña incorrectos.')
      );
    } finally {
      setDisabled(false);
    }
  }

  return (
    <div className="cb-container" style={{ maxWidth: '480px', paddingTop: '2.5rem' }}>
      <div className="cb-card" style={{ padding: '2rem' }}>
        {/* Cabecera con Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div
            style={{
              width: '84px',
              height: '84px',
              margin: '0 auto 0.75rem',
              borderRadius: '16px',
              border: '1px solid var(--cb-border)',
              backgroundColor: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
            }}
          >
            <img
              src={logoCb}
              alt="Castro Barro"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
          <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.4rem' }}>
            {isRegister ? 'Crear cuenta de cliente' : 'Bienvenido a Castro Barro'}
          </h2>
          <p style={{ margin: 0, color: 'var(--cb-muted)', fontSize: '0.88rem' }}>
            {isRegister
              ? 'Registrate para hacer pedidos y seguir su estado'
              : 'Ingresá con tu usuario para operar en el sistema'}
          </p>
        </div>

        {/* Selector Login / Registro */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.4rem',
            backgroundColor: 'var(--cb-bg)',
            padding: '0.35rem',
            borderRadius: '10px',
            border: '1px solid var(--cb-border)',
            marginBottom: '1.25rem',
          }}
        >
          <button
            type="button"
            onClick={() => setIsRegister(false)}
            style={{
              padding: '0.5rem',
              borderRadius: '8px',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              backgroundColor: !isRegister ? '#ffffff' : 'transparent',
              color: !isRegister ? 'var(--cb-black)' : 'var(--cb-muted)',
              boxShadow: !isRegister ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(true)}
            style={{
              padding: '0.5rem',
              borderRadius: '8px',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              backgroundColor: isRegister ? '#ffffff' : 'transparent',
              color: isRegister ? 'var(--cb-black)' : 'var(--cb-muted)',
              boxShadow: isRegister ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            Registrarme
          </button>
        </div>

        {/* Formulario */}
        <Form
          onSubmit={submitHandler}
          submitLabel={isRegister ? 'Crear mi cuenta' : 'Ingresar'}
          onCancel={() => navigate('/')}
          cancelLabel="Volver"
          disabled={disabled}
        >
          <TextField
            label="Nombre de usuario:"
            value={data.username}
            onChange={newValue => setData(d => ({ ...d, username: newValue }))}
            required
            disabled={disabled}
          />

          {isRegister && (
            <>
              <TextField
                label="Nombre completo o Comercio:"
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
            </>
          )}

          <SecretField
            label="Contraseña:"
            value={data.password}
            onChange={newValue => setData(d => ({ ...d, password: newValue }))}
            required
            disabled={disabled}
          />
        </Form>
      </div>
    </div>
  );
}