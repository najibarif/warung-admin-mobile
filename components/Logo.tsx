import { View, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows } from '@/constants/theme';

interface LogoProps {
  size?: 'sm' | 'lg';
  iconColor?: string;
}

export function Logo({ size = 'sm', iconColor = Colors.primary }: LogoProps) {
  const isLarge = size === 'lg';
  const iconSize = isLarge ? 44 : 24;
  return (
    <View style={[styles.outerRing, isLarge && styles.outerRingLarge, Shadows.md]}>
      <View style={[styles.innerCircle, isLarge && styles.innerCircleLarge]}>
        <MaterialIcons name="store" size={iconSize} color={iconColor} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRingLarge: {
    width: 92,
    height: 92,
    borderRadius: 46,
  },
  innerCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircleLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
});
