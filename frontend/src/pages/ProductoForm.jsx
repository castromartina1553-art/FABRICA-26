import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Form from '../components/Form';
import TextField from '../components/TextField';
import SelectField from '../components/SelectField';
import useApi from '../services/useApi';
import { toast } from 'react-toastify';
import logoCb from '../logo-cb.jpeg';

export default function ProductoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const api = useApi();

  const isEditing = Boolean(id);
  const [loading, setLoading] = useState(false);

  const { urlBase, authorization } = useApi(); // asegúrate de extraer urlBase y authorization de useApi()
  const [uploadingImg, setUploadingImg] = useState(false);

  const [formData, setFormData] = useState({
    produname: '',
    categoria: 'Escobas',
    descripcion: '',
    precio: '',
    stock: '',
    imagen: '',
  });

  useEffect(() => {
    if (!isEditing) return;

    async function fetchProduct() {
      try {
        setLoading(true);
        const list = await api.getJson('/products');
        const found = (Array.isArray(list) ? list : []).find(
          p => p.produname === decodeURIComponent(id)
        );
        if (found) {
          setFormData({
            produname: found.produname,
            categoria: found.categoria || 'Escobas',
            descripcion: found.descripcion || '',
            precio: String(found.precio),
            stock: String(found.stock),
            imagen: found.imagen || '',
          });
        } else {
          toast.error('Producto no encontrado');
          navigate('/productos');
        }
      } catch (error) {
        toast.error(error?.message || 'Error al cargar el producto');
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        produname: formData.produname.trim(),
        categoria: formData.categoria,
        descripcion: formData.descripcion.trim(),
        precio: Number(formData.precio),
        stock: Number(formData.stock),
        imagen: formData.imagen.trim(),
      };

      if (isEditing) {
        await api.patchJson(`/products/${encodeURIComponent(id)}`, payload);
        toast.success('Producto actualizado correctamente');
      } else {
        await api.postJson('/products', payload);
        toast.success('Artículo creado y publicado en el catálogo');
      }

      navigate('/productos');
    } catch (error) {
      toast.error(error?.message || 'Error al guardar el producto');
    } finally {
      setLoading(false);
    }
  }

  async function handleImageFileChange(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  setUploadingImg(true);
  try {
    const data = new FormData();
    data.append('imagen', file);

    const res = await fetch(`${urlBase}/upload`, {
      method: 'POST',
      headers: authorization ? { Authorization: authorization } : {},
      body: data,
    });

    if (!res.ok) throw new Error('Error al subir la imagen');
    const json = await res.json();

    setFormData(p => ({ ...p, imagen: json.url }));
    toast.success('Imagen subida correctamente');
  } catch (error) {
    toast.error(error?.message || 'No se pudo subir la imagen');
  } finally {
    setUploadingImg(false);
  }
}

  return (
    <div className="cb-container" style={{ maxWidth: '620px' }}>
      <div className="cb-card">
        <Form
          title={isEditing ? `Editando: ${decodeURIComponent(id)}` : 'Nuevo Artículo de Fábrica'}
          onSubmit={handleSubmit}
          submitLabel={isEditing ? 'Guardar Cambios' : 'Crear Artículo'}
          onCancel={() => navigate('/productos')}
          disabled={loading}
        >
          <TextField
            label="Nombre del artículo:"
            value={formData.produname}
            onChange={val => setFormData(p => ({ ...p, produname: val }))}
            required
            disabled={loading}
          />

          <SelectField
            label="Categoría:"
            value={formData.categoria}
            onChange={val => setFormData(p => ({ ...p, categoria: val }))}
            options={[
              { value: 'Escobas', label: 'Escobas' },
              { value: 'Lampazos', label: 'Lampazos' },
              { value: 'Cepillos', label: 'Cepillos' },
              { value: 'Repuestos', label: 'Repuestos' },
              { value: 'General', label: 'General' },
            ]}
            required
            disabled={loading}
          />

          <TextField
            label="Descripción corta (material, medida, cabo):"
            value={formData.descripcion}
            onChange={val => setFormData(p => ({ ...p, descripcion: val }))}
            disabled={loading}
          />

          <TextField
            label="Precio ($):"
            value={formData.precio}
            onChange={val => setFormData(p => ({ ...p, precio: val }))}
            required
            disabled={loading}
          />

          <TextField
            label="Stock inicial (unidades):"
            value={formData.stock}
            onChange={val => setFormData(p => ({ ...p, stock: val }))}
            required
            disabled={loading}
          />

          <TextField
            label="URL o ruta de imagen (ej. /productos/escoba.jpg):"
            value={formData.imagen}
            onChange={val => setFormData(p => ({ ...p, imagen: val }))}
            disabled={loading}
          />

          {/* Vista previa de la foto */}
          <div
            style={{
              marginTop: '0.5rem',
              marginBottom: '1rem',
              padding: '1rem',
              borderRadius: '12px',
              border: '1px dashed var(--cb-border)',
              backgroundColor: '#f8fafc',
              textAlign: 'center',
            }}
          >
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem', fontSize: '0.9rem' }}>
                Subir foto desde la PC:
              </label>
              <input
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              disabled={loading || uploadingImg}
              />
              {uploadingImg && (
                <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--cb-accent)', marginTop: '0.25rem' }}>
                  Subiendo imagen...
                </span>
            )}
            </div>
            <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--cb-muted)', marginBottom: '0.5rem' }}>
              Vista previa en el catálogo
            </span>
            <img
              src={formData.imagen || logoCb}
              alt="Vista previa"
              onError={e => { e.currentTarget.src = logoCb; }}
              style={{
                height: '120px',
                maxWidth: '100%',
                objectFit: 'contain',
                borderRadius: '8px',
              }}
            />
          </div>
        </Form>
      </div>
    </div>
  );
}