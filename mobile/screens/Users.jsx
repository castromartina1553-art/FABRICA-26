import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import Screen from '../components/Screen';
import useUser from '../services/useUser';
import useApi from '../services/useApi';
import useGlobal from '../services/useGlobal';
import styles from '../styles';
import Toast from 'react-native-toast-message';

const ROLE_STYLES = {
  admin: { bg: '#E0F2FE', color: '#0369A1', label: 'Admin' },
  operador: { bg: '#FEF3C7', color: '#B45309', label: 'Operador' },
  user: { bg: '#DCFCE7', color: '#15803D', label: 'Cliente' },
};

export default function Users() {
  const { getUsers } = useUser();
  const { deleteJson, patchJson } = useApi();
  const { username: currentUser } = useGlobal();

  const [list, setList] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const loadList = useCallback(async () => {
    try {
      setRefreshing(true);
      const res = await getUsers();
      setList(Array.isArray(res) ? res : []);
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error al cargar usuarios',
        text2: error.message,
      });
    } finally {
      setRefreshing(false);
    }
  }, [getUsers]);

  useEffect(() => {
    loadList();
  }, []);

  async function handleChangeRole(user) {
    const orden = ['user', 'operador', 'admin'];
    const nextRole = orden[(orden.indexOf(user.role) + 1) % orden.length];

    try {
      await patchJson(`/users/${encodeURIComponent(user.username)}`, {
        role: nextRole,
      });
      Toast.show({
        type: 'success',
        text1: `Rol de ${user.username} actualizado a ${nextRole}`,
      });
      loadList();
    } catch (error) {
      Toast.show({ type: 'error', text1: error.message });
    }
  }

  function confirmDelete(user) {
    Alert.alert(
      'Eliminar usuario',
      `¿Seguro que querés eliminar a "${user.username}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteJson(`/users/${encodeURIComponent(user.username)}`);
              Toast.show({ type: 'success', text1: 'Usuario eliminado' });
              loadList();
            } catch (error) {
              Toast.show({ type: 'error', text1: error.message });
            }
          },
        },
      ]
    );
  }

  const filtered = list.filter(
    u =>
      u.username?.toLowerCase().includes(search.toLowerCase()) ||
      u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Screen title="Usuarios del Sistema">
      {/* Buscador */}
      <View style={{ paddingHorizontal: 14, marginBottom: 8 }}>
        <TextInput
          placeholder="Buscar por usuario, nombre o correo..."
          value={search}
          onChangeText={setSearch}
          style={{
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: '#CBD5E1',
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 9,
          }}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.username}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadList} />
        }
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <View style={styles.card}>
            <Text style={{ textAlign: 'center', color: '#64748B' }}>
              No hay usuarios para mostrar.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const badge = ROLE_STYLES[item.role] || ROLE_STYLES.user;
          const isSelf = item.username === currentUser;

          return (
            <View style={styles.card}>
              {/* Cabecera: Nombre + Badge de Rol */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '700',
                      color: '#0F172A',
                    }}
                  >
                    {item.displayName || item.username}
                  </Text>
                  <Text style={{ fontSize: 13, color: '#0284C7', fontWeight: '600' }}>
                    @{item.username}
                  </Text>
                </View>

                <View
                  style={{
                    backgroundColor: badge.bg,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 999,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: badge.color,
                    }}
                  >
                    {badge.label}
                  </Text>
                </View>
              </View>

              {/* Correo */}
              {item.email ? (
                <Text
                  style={{
                    fontSize: 13,
                    color: '#64748B',
                    marginTop: 6,
                  }}
                >
                  ✉ {item.email}
                </Text>
              ) : null}

              {/* Acciones (evitando que el admin se borre a sí mismo) */}
              {!isSelf && (
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 8,
                    marginTop: 12,
                    paddingTop: 10,
                    borderTopWidth: 1,
                    borderTopColor: '#F1F5F9',
                  }}
                >
                  <TouchableOpacity
                    onPress={() => handleChangeRole(item)}
                    style={{
                      flex: 1,
                      backgroundColor: '#111827',
                      paddingVertical: 8,
                      borderRadius: 8,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: '#FFFFFF',
                        fontWeight: '600',
                        fontSize: 12,
                      }}
                    >
                      Cambiar rol
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => confirmDelete(item)}
                    style={{
                      backgroundColor: '#FEE2E2',
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 8,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: '#DC2626',
                        fontWeight: '700',
                        fontSize: 12,
                      }}
                    >
                      Eliminar
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
      />
    </Screen>
  );
}