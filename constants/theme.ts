/**
 * Design System - Green Professional Theme
 * Supports Light & Dark Modes
 */

export const Colors = {
  // Brand Colors (Green)
  primary: '#006c49',
  primaryDark: '#00422b',
  primaryLight: '#10b981',
  secondary: '#3B82F6', // Blue for contrast or secondary actions

  // Light Mode Tokens
  light: {
    background: '#F8F9FB',
    surface: '#FFFFFF',
    text: '#191C1E',
    textSecondary: '#3C4A42',
    textTertiary: '#6C7A71',
    border: '#EDEEF0',
    borderLight: '#F3F4F6',
    inputBackground: '#F3F4F6',
    placeholder: '#6C7A71',
    tabBar: '#FFFFFF',
    tabIconDefault: '#6C7A71',
    tabIconSelected: '#006c49',
  },

  // Dark Mode Tokens
  dark: {
    background: '#111827',
    surface: '#1F2937',
    text: '#F9FAFB',
    textSecondary: '#D1D5DB',
    textTertiary: '#9CA3AF',
    border: '#4B5563',
    borderLight: '#1F2937',
    inputBackground: '#374151',
    placeholder: '#6B7280',
    tabBar: '#1F2937',
    tabIconDefault: '#6B7280',
    tabIconSelected: '#22C55E',
  },

  // Semantic
  danger: '#ba1a1a',
  dangerLight: '#ffdad6',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  success: '#10B981',
  successLight: '#D1FAE5',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  huge: 48,
};

export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  card: 16,
  lg: 16,
  button: 8,
  pill: 999,
};

export const Typography = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,

  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const Shadows = {
  xs: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 1,
    elevation: 1,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  colored: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  }),
};
