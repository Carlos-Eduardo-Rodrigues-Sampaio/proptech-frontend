// src/app/theme/colors.js
import { Dimensions, Platform } from 'react-native';

export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const COLORS = {
  purpleDark:   '#3d1a7a',
  purpleMain:   '#5b2d9e',
  purpleMedium: '#6b35b8',
  purpleLight:  '#8b5cf6',
  purplePale:   '#ede9f8',
  cyanAccent:   '#00c8ff',
  darkNavy:     '#2d2d3a',
  darkCard:     '#3a3a4a',
  grayBg:       '#f2f2f7',
  grayLight:    '#e5e5ea',
  grayBorder:   '#d1d1d6',
  white:        '#ffffff',
  textPrimary:  '#1c1c1e',
  textSecondary:'#636366',
  textMuted:    '#8e8e93',
  success:      '#34c759',
  warning:      '#ff9500',
  danger:       '#ff3b30',
  info:         '#007aff',
};

export const STATUS_COLORS = {
  ABERTO:       { color: '#e65100', bg: '#fff3e0' },
  EM_ANDAMENTO: { color: '#1565c0', bg: '#e3f2fd' },
  CONCLUIDO:    { color: '#1b5e20', bg: '#e8f5e9' },
  CANCELADO:    { color: '#880e4f', bg: '#fce4ec' },
};

export const PRIORIDADE_COLORS = {
  BAIXA: '#34c759',
  MEDIA: '#ff9500',
  ALTA:  '#ff3b30',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADIUS = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  24,
  full: 999,
};

export const FONT = {
  regular:     'System',
  medium:      'System',
  semiBold:    'System',
  bold:        'System',
  extraBold:   'System',
};

export const SHADOW = {
  sm: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 2 },
    android: { elevation: 2 },
  }),
  md: Platform.select({
    ios: { shadowColor: '#5b2d9e', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 4 },
    android: { elevation: 4 },
  }),
  lg: Platform.select({
    ios: { shadowColor: '#5b2d9e', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.18, shadowRadius: 20, elevation: 8 },
    android: { elevation: 8 },
  }),
};