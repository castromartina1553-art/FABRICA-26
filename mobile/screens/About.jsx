import { View, Text } from 'react-native';
import Screen from '../components/Screen';
import styles from '../styles';

export default function About() {
  return (
    <Screen title="Sobre Nosotros">
      <View style={styles.card}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: '#111827', marginBottom: 6 }}>
          Castro Barro · Fábrica de Artículos de Limpieza
        </Text>
        <Text style={{ fontSize: 14, color: '#475569', lineHeight: 20 }}>
          Fabricamos y comercializamos escobas, lampazos, cepillos y repuestos para hogares,
          comercios, ferreterías e instituciones, con venta directa por unidad y por bulto.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#111827', marginBottom: 4 }}>
          Materiales resistentes
        </Text>
        <Text style={{ fontSize: 13, color: '#64748B', lineHeight: 19 }}>
          Cerdas, bases, cabos y ensambles pensados para uso intensivo y máxima durabilidad.
        </Text>
      </View>
    </Screen>
  );
}