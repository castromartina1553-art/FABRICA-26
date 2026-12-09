import { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import Screen from '../components/Screen';
import useApi from '../services/useApi';
import useGlobal from '../services/useGlobal';
import styles from '../styles';
import Toast from 'react-native-toast-message';
import * as ImagePicker from 'expo-image-picker';

export default function FabricaStock() {
  const { getJson, postJson, patchJson, deleteJson } = useApi();
  const { role } = useGlobal();
  const canManage = role === 'admin' || role === 'operador';

  const [products, setProducts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Estado del modal de Crear / Editar
  const [modalVisible, setModalVisible] = useState(false);
  const [editingOriginalName, setEditingOriginalName] = useState(null);
  const [form, setForm] = useState({
    produname: '',
    categoria: 'Escobas',
    descripcion: '',
    precio: '',
    stock: '',
    imagen: '',
  });
 

  async function load() {
    setRefreshing(true);
    try {
      const res = await getJson('/products');
      setProducts(Array.isArray(res) ? res : []);
    } catch (error) {
      Toast.show({ type: 'error', text1: error.message });
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openNewModal() {
    setEditingOriginalName(null);
    setForm({
      produname: '',
      categoria: 'Escobas',
      descripcion: '',
      precio: '',
      stock: '',
      imagen: '',
    });
    setModalVisible(true);
  }

  function openEditModal(prod) {
    setEditingOriginalName(prod.produname);
    setForm({
      produname: prod.produname,
      categoria: prod.categoria || 'Escobas',
      descripcion: prod.descripcion || '',
      precio: String(prod.precio),
      stock: String(prod.stock),
      imagen: prod.imagen || '',
    });
    setModalVisible(true);
  }

  async function handleSaveProduct() {
    if (!form.produname.trim() || !form.precio || !form.stock) {
      Toast.show({ type: 'error', text1: 'Completá nombre, precio y stock' });
      return;
    }

    const payload = {
      produname: form.produname.trim(),
      categoria: form.categoria.trim() || 'General',
      descripcion: form.descripcion.trim(),
      precio: Number(form.precio),
      stock: Number(form.stock),
      imagen: form.imagen.trim(),
    };

    try {
      if (editingOriginalName) {
        await patchJson(`/products/${encodeURIComponent(editingOriginalName)}`, payload);
        Toast.show({ type: 'success', text1: 'Producto actualizado' });
      } else {
        await postJson('/products', payload);
        Toast.show({ type: 'success', text1: 'Producto creado' });
      }
      setModalVisible(false);
      load();
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Error al guardar', text2: error.message });
    }
  }

  async function sumarLote(prod) {
    try {
      await patchJson(`/products/${encodeURIComponent(prod.produname)}`, {
        stock: Number(prod.stock) + 10,
      });
      Toast.show({ type: 'success', text1: `+10 unidades en ${prod.produname}` });
      load();
    } catch (error) {
      Toast.show({ type: 'error', text1: error.message });
    }
  }

  function confirmarEliminar(prod) {
    Alert.alert('Eliminar artículo', `¿Eliminar "${prod.produname}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteJson(`/products/${encodeURIComponent(prod.produname)}`);
            Toast.show({ type: 'success', text1: 'Producto eliminado' });
            load();
          } catch (error) {
            Toast.show({ type: 'error', text1: error.message });
          }
        },
      },
    ]);
  }

   async function pickAndUploadImage() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Toast.show({ type: 'error', text1: 'Permiso de galería denegado' });
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    quality: 0.8,
  });

  if (result.canceled) return;

  const asset = result.assets[0];
  const formData = new FormData();
  formData.append('imagen', {
    uri: asset.uri,
    name: asset.fileName || `foto-${Date.now()}.jpg`,
    type: asset.mimeType || 'image/jpeg',
  });

  try {
    const res = await fetch(`${urlBase}/upload`, {
      method: 'POST',
      headers: authorization ? { Authorization: authorization } : {},
      body: formData,
    });
    if (!res.ok) throw new Error('Error al subir foto');
    const json = await res.json();

    setForm(f => ({ ...f, imagen: json.url }));
    Toast.show({ type: 'success', text1: 'Foto cargada correctamente' });
  } catch (error) {
    Toast.show({ type: 'error', text1: error.message });
  }
}


  return (
    <Screen title="Fábrica y Stock">
      {canManage && (
        <TouchableOpacity
          onPress={openNewModal}
          style={{
            marginHorizontal: 14,
            marginBottom: 8,
            backgroundColor: '#0284C7',
            paddingVertical: 11,
            borderRadius: 10,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>+ Nuevo Artículo</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={products}
        keyExtractor={item => item.produname}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#0F172A' }}>{item.produname}</Text>
            <Text style={{ color: '#64748B', marginVertical: 4, fontSize: 13 }}>
              {item.categoria || 'General'} · Stock:{' '}
              <Text style={{ fontWeight: '800', color: '#0F172A' }}>{item.stock} unid.</Text> · $
              {Number(item.precio).toLocaleString('es-AR')}
            </Text>

            {canManage && (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <TouchableOpacity
                  onPress={() => sumarLote(item)}
                  style={{
                    flex: 1,
                    backgroundColor: '#0284C7',
                    paddingVertical: 9,
                    borderRadius: 8,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>+10 Lote</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => openEditModal(item)}
                  style={{
                    flex: 1,
                    backgroundColor: '#111827',
                    paddingVertical: 9,
                    borderRadius: 8,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Editar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => confirmarEliminar(item)}
                  style={{
                    backgroundColor: '#FEE2E2',
                    paddingHorizontal: 12,
                    paddingVertical: 9,
                    borderRadius: 8,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#DC2626', fontWeight: '700', fontSize: 12 }}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />

      {/* Modal Crear / Editar Producto */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, maxHeight: '88%' }}>
            <ScrollView>
              <Text style={{ fontSize: 18, fontWeight: '800', marginBottom: 12, color: '#111827' }}>
                {editingOriginalName ? 'Editar Producto' : 'Nuevo Artículo'}
              </Text>

              <Text style={styles.fieldLabel}>Nombre del artículo *</Text>
              <TextInput
                value={form.produname}
                onChangeText={v => setForm(f => ({ ...f, produname: v }))}
                style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 10, marginBottom: 10 }}
              />

              <Text style={styles.fieldLabel}>Categoría (Escobas, Lampazos, Cepillos, Repuestos)</Text>
              <TextInput
                value={form.categoria}
                onChangeText={v => setForm(f => ({ ...f, categoria: v }))}
                style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 10, marginBottom: 10 }}
              />

              <Text style={styles.fieldLabel}>Descripción</Text>
              <TextInput
                value={form.descripcion}
                onChangeText={v => setForm(f => ({ ...f, descripcion: v }))}
                style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 10, marginBottom: 10 }}
              />

              <Text style={styles.fieldLabel}>Precio ($) *</Text>
              <TextInput
                value={form.precio}
                onChangeText={v => setForm(f => ({ ...f, precio: v }))}
                keyboardType="numeric"
                style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 10, marginBottom: 10 }}
              />

              <Text style={styles.fieldLabel}>Stock (unidades) *</Text>
              <TextInput
                value={form.stock}
                onChangeText={v => setForm(f => ({ ...f, stock: v }))}
                keyboardType="numeric"
                style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 10, marginBottom: 10 }}
              />

              <Text style={styles.fieldLabel}>URL de imagen (https://...)</Text>
              <TextInput
                value={form.imagen}
                onChangeText={v => setForm(f => ({ ...f, imagen: v }))}
                style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 10, marginBottom: 16 }}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: '#CBD5E1',
                    paddingVertical: 12,
                    borderRadius: 10,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontWeight: '700', color: '#334155' }}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSaveProduct}
                  style={{
                    flex: 1,
                    backgroundColor: '#0284C7',
                    paddingVertical: 12,
                    borderRadius: 10,
                    alignItems: 'center',
                  }}
                >
                <TouchableOpacity
                  onPress={pickAndUploadImage}
                  style={{
                    backgroundColor: '#E0F2FE',
                    paddingVertical: 10,
                    borderRadius: 8,
                    alignItems: 'center',
                    marginBottom: 10,
                  }}
                >
                <Text style={{ color: '#0369A1', fontWeight: '700' }}>
                  📷 Seleccionar foto de la galería
                </Text>
                </TouchableOpacity>
                <Text style={{ fontWeight: '700', color: '#FFFFFF' }}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}