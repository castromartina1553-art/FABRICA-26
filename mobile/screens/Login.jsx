import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Screen from '../components/Screen';
import TextField from '../components/TextField';
import Button from '../components/Button';
import useLogin from '../services/useLogin';
import useApi from '../services/useApi';
import useGlobal from '../services/useGlobal';
import Toast from 'react-native-toast-message';

export default function Login() {
  const navigation = useNavigation();
  const { login } = useLogin();
  const { postJson, setAuthorization, urlBase } = useApi();
  const { username, role, setUsername, setRole } = useGlobal();

  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    username: '',
    password: '',
    displayName: '',
    email: '',
  });

  async function handleSubmit() {
    if (!data.username.trim() || !data.password.trim()) {
      Toast.show({ type: 'error', text1: 'Completá usuario y contraseña' });
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await postJson('/users', {
          username: data.username.trim(),
          password: data.password,
          displayName: data.displayName.trim() || data.username.trim(),
          email: data.email.trim(),
        });
      }

      const res = await login({
        username: data.username.trim(),
        password: data.password,
      });

      setAuthorization('Bearer ' + res.authorizationToken);
      setUsername(res.username);
      setRole(res.role);

      Toast.show({
        type: 'success',
        text1: isRegister ? '¡Cuenta creada y sesión iniciada!' : `¡Bienvenido, ${res.username}!`,
      });

      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Catalogo' }],
        });
      }, 80);
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: isRegister ? 'Error al registrarse' : 'No se pudo iniciar sesión',
        text2: error?.message || `Revisá conexión con ${urlBase}`,
      });
    } finally {
      setLoading(false);
    }
  }

  function logoutHandler() {
    setAuthorization('');
    setUsername('');
    setRole('');
    Toast.show({ type: 'info', text1: 'Sesión cerrada' });
  }

  if (username) {
    return (
      <Screen title="Mi Cuenta">
        <View style={{ padding: 16, gap: 12 }}>
          <Text style={{ fontSize: 16 }}>
            Sesión activa como <Text style={{ fontWeight: '700' }}>{username}</Text> ({role})
          </Text>
          <TouchableOpacity
            onPress={logoutHandler}
            style={{
              backgroundColor: '#DC2626',
              paddingVertical: 12,
              borderRadius: 10,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Cerrar sesión</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen title={isRegister ? 'Crear cuenta' : 'Iniciar sesión'}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
          {isRegister && (
            <>
              <TextField
                label="Nombre completo o comercio"
                placeholder="Ej: Gabriela Tejada"
                value={data.displayName}
                onChangeText={text => setData(d => ({ ...d, displayName: text }))}
              />
              <TextField
                label="Correo electrónico (opcional)"
                placeholder="correo@ejemplo.com"
                value={data.email}
                onChangeText={text => setData(d => ({ ...d, email: text }))}
              />
            </>
          )}

          <TextField
            label="Nombre de usuario *"
            placeholder="Ingrese su usuario"
            value={data.username}
            onChangeText={text => setData(d => ({ ...d, username: text }))}
          />
          <TextField
            label="Contraseña *"
            placeholder="Ingrese su contraseña"
            secureTextEntry={true}
            value={data.password}
            onChangeText={text => setData(d => ({ ...d, password: text }))}
          />

          <Button
            label={loading ? 'Procesando...' : isRegister ? 'Registrarme e ingresar' : 'Iniciar sesión'}
            onPress={handleSubmit}
          />

          <TouchableOpacity
            onPress={() => setIsRegister(prev => !prev)}
            style={{ marginTop: 12, alignItems: 'center', padding: 10 }}
          >
            <Text style={{ color: '#0284C7', fontWeight: '700' }}>
              {isRegister
                ? '¿Ya tenés cuenta? Iniciá sesión'
                : '¿No tenés cuenta? Registrate acá'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}