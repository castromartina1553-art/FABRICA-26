import { Pressable, Text } from 'react-native';
import styles from '../styles';

export default function Button({
  label,
  children,
  onPress,
  disabled = false,
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
      ]}
    >
      {label ? (
        <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 15 }}>
          {label}
        </Text>
      ) : null}
      {children}
    </Pressable>
  );
}