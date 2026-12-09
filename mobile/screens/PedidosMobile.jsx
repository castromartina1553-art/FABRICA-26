import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import Screen from '../components/Screen';
import useApi from '../services/useApi';
import useGlobal from '../services/useGlobal';
import styles from '../styles';
import Toast from 'react-native-toast-message';

export default function PedidosMobile() {
  const { getJson, patchJson } = useApi();
  const { role } = useGlobal();
  const [orders, setOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const canManage = role === 'admin' || role === 'operador';

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await getJson(canManage ? '/orders' : '/orders/my');
      setOrders(Array.isArray(res) ? res : []);
    } catch (error) {
      Toast.show({ type: 'error', text1: error.message });
    } finally {
      setRefreshing(false);
    }
  }, [getJson, canManage]);

  useEffect(() => {
    load();
  }, []);

  async function avanzarEstado(order) {
    const siguiente =
      order.estado === 'pendiente'
        ? 'en_preparacion'
        : order.estado === 'en_preparacion'
        ? 'entregado'
        : 'entregado';

    try {
      await patchJson(`/orders/${order._id}`, { estado: siguiente });
      Toast.show({ type: 'success', text1: `Pedido marcado como: ${siguiente}` });
      load();
    } catch (error) {
      Toast.show({ type: 'error', text1: error.message });
    }
  }

  return (
    <Screen title={canManage ? 'Pedidos Fábrica' : 'Mis Pedidos'}>
      <FlatList
        data={orders}
        keyExtractor={item => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '700', fontSize: 15 }}>Cliente: {item.cliente}</Text>
              <Text style={{ fontWeight: '700', color: '#0284C7' }}>{item.estado}</Text>
            </View>
            {item.telefono ? <Text style={{ color: '#64748B', fontSize: 12 }}>Tel: {item.telefono}</Text> : null}

            <View style={{ marginVertical: 8 }}>
              {item.items?.map((prod, idx) => (
                <Text key={idx} style={{ fontSize: 13, color: '#334155' }}>
                  • {prod.cantidad}x {prod.produname} (${prod.subtotal})
                </Text>
              ))}
            </View>

            <Text style={{ fontWeight: '800', fontSize: 16 }}>Total: ${item.total}</Text>

            {canManage && item.estado !== 'entregado' && (
              <TouchableOpacity
                onPress={() => avanzarEstado(item)}
                style={{
                  marginTop: 10,
                  backgroundColor: '#111827',
                  paddingVertical: 9,
                  borderRadius: 8,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>
                  {item.estado === 'pendiente' ? 'Pasar a En Preparación' : 'Marcar como Entregado'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </Screen>
  );
}