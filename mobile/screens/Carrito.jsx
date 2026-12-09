import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Screen from '../components/Screen';
import useCart from '../services/useCart';
import useApi from '../services/useApi';
import useGlobal from '../services/useGlobal';
import styles from '../styles';
import Toast from 'react-native-toast-message';

export default function Carrito({ navigation }) {
  const { cart, cartTotal, updateQty, clearCart } = useCart();
  const { postJson } = useApi();
  const { username } = useGlobal();

  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [nota, setNota] = useState('');
  const [sending, setSending] = useState(false);

  async function confirmarPedido() {
    if (cart.length === 0) return;
    if (!telefono.trim()) {
      Toast.show({ type: 'error', text1: 'Ingresá un teléfono de contacto' });
      return;
    }

    setSending(true);
    try {
      await postJson('/orders', {
        cliente: username || cliente.trim() || 'Cliente Mobile',
        telefono: telefono.trim(),
        nota: nota.trim(),
        items: cart.map(i => ({
          produname: i.produname,
          cantidad: Number(i.cantidad),
        })),
      });
      Toast.show({ type: 'success', text1: '¡Pedido enviado a fábrica!' });
      clearCart();
      setTelefono('');
      setNota('');
      navigation.navigate('Catalogo');
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error al enviar pedido',
        text2: error.message,
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen title="Tu Carrito">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 140 }}
        >
          {cart.length === 0 ? (
            <View style={styles.card}>
              <Text style={{ fontSize: 15, fontWeight: '600', textAlign: 'center', color: '#475569' }}>
                No hay productos en tu pedido todavía.
              </Text>
            </View>
          ) : (
            <>
              {cart.map(item => (
                <View key={item.produname} style={styles.card}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: '#0F172A' }}>
                    {item.produname}
                  </Text>
                  <Text style={{ fontSize: 13, color: '#64748B', marginVertical: 4 }}>
                    ${item.precio.toLocaleString('es-AR')} c/u · Subtotal: $
                    {(item.precio * item.cantidad).toLocaleString('es-AR')}
                  </Text>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
                    <TouchableOpacity
                      onPress={() => updateQty(item.produname, item.cantidad - 1)}
                      style={{
                        backgroundColor: '#E2E8F0',
                        paddingHorizontal: 12,
                        paddingVertical: 5,
                        borderRadius: 6,
                      }}
                    >
                      <Text style={{ fontWeight: '800' }}>-</Text>
                    </TouchableOpacity>
                    <Text style={{ fontWeight: '700', fontSize: 15 }}>{item.cantidad}</Text>
                    <TouchableOpacity
                      onPress={() => updateQty(item.produname, item.cantidad + 1)}
                      style={{
                        backgroundColor: '#E2E8F0',
                        paddingHorizontal: 12,
                        paddingVertical: 5,
                        borderRadius: 6,
                      }}
                    >
                      <Text style={{ fontWeight: '800' }}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              <View style={styles.card}>
                {!username && (
                  <TextInput
                    placeholder="Tu nombre o comercio"
                    placeholderTextColor="#94A3B8"
                    value={cliente}
                    onChangeText={setCliente}
                    style={{
                      borderWidth: 1,
                      borderColor: '#CBD5E1',
                      borderRadius: 8,
                      padding: 10,
                      marginBottom: 8,
                      color: '#0F172A',
                    }}
                  />
                )}
                <TextInput
                  placeholder="Teléfono / WhatsApp *"
                  placeholderTextColor="#94A3B8"
                  value={telefono}
                  onChangeText={setTelefono}
                  keyboardType="phone-pad"
                  style={{
                    borderWidth: 1,
                    borderColor: '#CBD5E1',
                    borderRadius: 8,
                    padding: 10,
                    marginBottom: 8,
                    color: '#0F172A',
                  }}
                />
                <TextInput
                  placeholder="Nota (envío, retiro, bulto mayorista...)"
                  placeholderTextColor="#94A3B8"
                  value={nota}
                  onChangeText={setNota}
                  style={{
                    borderWidth: 1,
                    borderColor: '#CBD5E1',
                    borderRadius: 8,
                    padding: 10,
                    marginBottom: 12,
                    color: '#0F172A',
                  }}
                />

                <Text style={{ fontSize: 18, fontWeight: '800', marginBottom: 12, color: '#0F172A' }}>
                  Total: ${cartTotal.toLocaleString('es-AR')}
                </Text>

                <TouchableOpacity
                  disabled={sending}
                  onPress={confirmarPedido}
                  style={{
                    backgroundColor: '#0284C7',
                    paddingVertical: 13,
                    borderRadius: 10,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 15 }}>
                    {sending ? 'Confirmando...' : 'Confirmar Pedido a Fábrica'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}