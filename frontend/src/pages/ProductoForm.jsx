import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Form from '../components/Form';
import TextField from '../components/TextField';
import useApi from '../services/useApi';

export default function ProductoForm() {
  const { produname } = useParams();
  const isEditing = Boolean(produname);
  const navigate = useNavigate();
  const { getJson, postJson, patchJson } = useApi();

  const [formData, setFormData] = useState({
    produname: '',
    precio: '',
    stock: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;

    async function loadProduct() {
      try {
        setLoading(true);
        const list = await getJson('/products');
        const found = list.find((p) => p.produname === decodeURIComponent(produname));
        if (found) {
          setFormData({
            produname: found.produname,
            precio: found.precio,
            stock: found.stock,
          });
        }
      } catch (err) {
        toast.error('No se pudo cargar el producto.');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [isEditing, produname]);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      produname: formData.produname.trim(),
      precio: Number(formData.precio),
      stock: Number(formData.stock),
    };

    try {
      if (isEditing) {
        await patchJson(`/products/${encodeURIComponent(produname)}`, payload);
      } else {
        await postJson('/products', payload);
      }
      navigate('/productos');
    } catch (err) {
      toast.error('Error al guardar el producto. Verifica que tengas permisos de administrador.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cb-container">
      {error && (
        <div
          style={{
            maxWidth: '480px',
            margin: '1rem auto',
            padding: '0.75rem',
            background: '#fee2e2',
            color: 'var(--cb-danger)',
            borderRadius: '8px',
          }}
        >
          {error}
        </div>
      )}

      <Form
        title={isEditing ? `Editar: ${decodeURIComponent(produname)}` : 'Nuevo Artículo de Fábrica'}
        onSubmit={handleSubmit}
        submitLabel={isEditing ? 'Guardar Cambios' : 'Crear Artículo'}
        onCancel={() => navigate('/productos')}
        disabled={loading}
      >
        <TextField
            label="Nombre del Producto:"
            value={formData.produname}
            onChange={newValue => setFormData(prev => ({ ...prev, produname: newValue }))}
            required
            disabled={loading}
        />
        <TextField
          label="Precio ($):"
          type="number"
          name="precio"
          min="0"
            step="0.01"
            value={formData.precio}
            onChange={handleChange}
            placeholder="Ej. 3500"
            required
          />

        <TextField
          label="Stock Inicial (unidades):"
          type="number"
          name="stock"
          min="0"
          value={formData.stock}
          onChange={handleChange}
          placeholder="Ej. 50"
          required
        />
      </Form>
    </div>
    
  );
}