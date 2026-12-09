import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import Screen from '../components/Screen';
import useApi from '../services/useApi';
import useCart from '../services/useCart';
import styles from '../styles';
import Toast from 'react-native-toast-message';

const CATEGORIAS = ['Todos', 'Escobas', 'Lampazos', 'Repuestos', 'Cepillos'];

export default function Catalogo({ navigation }) {
  const { getJson } = useApi();
  const { addToCart, cartCount } = useCart();

  const [products, setProducts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [catActiva, setCatActiva] = useState('Todos');

  const loadProducts = useCallback(async () => {
    try {
      setRefreshing(true);
      const res = await getJson('/products');
      setProducts(Array.isArray(res) ? res : []);
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Error al cargar catálogo', text2: error.message });
    } finally {
      setRefreshing(false);
    }
  }, [getJson]);

  useEffect(() => {
    loadProducts();
  }, []);

  const filtered = useMemo(() => {
    return products.filter(p => {
      const matchText = p.produname.toLowerCase().includes(search.toLowerCase());
      const matchCat =
        catActiva === 'Todos' ||
        (p.categoria || '').toLowerCase() === catActiva.toLowerCase();
      return matchText && matchCat;
    });
  }, [products, search, catActiva]);

  return (
    <Screen title="Castro Barro · Catálogo">
      {/* Barra superior: Buscador + Acceso rápido al carrito */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 8, marginBottom: 8 }}>
        <TextInput
          placeholder="Buscar escoba, lampazo..."
          value={search}
          onChangeText={setSearch}
          style={{
            flex: 1,
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: '#CBD5E1',
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 9,
          }}
        />
        <TouchableOpacity
          onPress={() => navigation.navigate('Carrito')}
          style={{
            backgroundColor: '#111827',
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderRadius: 10,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>🛒 {cartCount}</Text>
        </TouchableOpacity>
      </View>

      {/* Píldoras de categoría */}
      <View style={{ marginBottom: 10 }}>
      <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 6, gap: 8 }}
      >
        {CATEGORIAS.map(cat => {
          const active = catActiva === cat;
          return (
          <TouchableOpacity
            key={cat}
            onPress={() => setCatActiva(cat)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 9,
              borderRadius: 999,
              backgroundColor: active ? '#111827' : '#FFFFFF',
              borderWidth: 1,
              borderColor: active ? '#111827' : '#CBD5E1',
            }}
          >
          <Text style={{ color: active ? '#FFFFFF' : '#475569', fontWeight: '600', fontSize: 13 }}>
            {cat}
          </Text>
          </TouchableOpacity>
          );
        })}
      </ScrollView>
      </View>

      {/* Lista de productos */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.produname}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadProducts} />}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => {
          const sinStock = item.stock <= 0;
          return (
            <View style={styles.card}>
              {item.imagen ? (
              <Image
              source={
                item.imagen && item.imagen.startsWith('http')
                ? { uri: item.imagen }
                : require('../assets/icon.png')
              }
              style={{
                width: '100%',
                height: 150,
                borderRadius: 10,
                backgroundColor: '#F8FAFC',
                marginBottom: 10,
              }}
              resizeMode={item.imagen && item.imagen.startsWith('http') ? 'cover' : 'contain'}
              />
              ) : null}

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: '#0F172A', flex: 1 }}>
                  {item.produname}
                </Text>
                <View
                  style={{
                    backgroundColor: sinStock ? '#FEE2E2' : '#DCFCE7',
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 999,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: sinStock ? '#B91C1C' : '#15803D' }}>
                    {sinStock ? 'Sin stock' : `Stock: ${item.stock}`}
                  </Text>
                </View>
              </View>

              {item.descripcion ? (
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>{item.descripcion}</Text>
              ) : null}

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 12,
                }}
              >
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#111827' }}>
                  ${Number(item.precio).toLocaleString('es-AR')}
                </Text>

                <TouchableOpacity
                  disabled={sinStock}
                  onPress={() => addToCart(item)}
                  style={{
                    backgroundColor: sinStock ? '#CBD5E1' : '#0284C7',
                    paddingHorizontal: 16,
                    paddingVertical: 9,
                    borderRadius: 9,
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>
                    {sinStock ? 'Agotado' : '+ Agregar'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </Screen>
  );
}