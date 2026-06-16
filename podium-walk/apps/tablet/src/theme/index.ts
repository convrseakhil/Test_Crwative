// ─────────────────────────────────────────────────────────
// PODIUM WALK — Design System
// ─────────────────────────────────────────────────────────

export const Colors = {
  background: '#08111A',
  backgroundElevated: '#0D1C28',
  backgroundOverlay: 'rgba(8,17,26,0.92)',

  primary: '#00D4FF',
  primaryDim: 'rgba(0,212,255,0.15)',
  primaryGlow: 'rgba(0,212,255,0.35)',

  accent: '#00E6C3',
  accentDim: 'rgba(0,230,195,0.15)',

  text: '#FFFFFF',
  textSecondary: '#AAB4C3',
  textMuted: 'rgba(170,180,195,0.5)',

  warning: '#FFB648',
  warningDim: 'rgba(255,182,72,0.15)',

  success: '#22C55E',
  successDim: 'rgba(34,197,94,0.15)',

  error: '#EF4444',
  errorDim: 'rgba(239,68,68,0.15)',

  border: 'rgba(255,255,255,0.08)',
  borderActive: 'rgba(0,212,255,0.4)',

  glass: 'rgba(255,255,255,0.04)',
  glassDark: 'rgba(8,17,26,0.7)',
} as const;

export const Typography = {
  // Families
  fontHeading: 'System',
  fontBody: 'System',

  // Sizes
  size3xl: 36,
  size2xl: 28,
  sizeXl: 22,
  sizeLg: 18,
  sizeMd: 16,
  sizeSm: 14,
  sizeXs: 12,

  // Weights
  weightBold: '700' as const,
  weightSemibold: '600' as const,
  weightMedium: '500' as const,
  weightRegular: '400' as const,

  // Letter spacing
  trackingWide: 2,
  trackingNormal: 0.5,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export const Radii = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
} as const;

export const Shadows = {
  glow: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  accentGlow: {
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 16,
  },
} as const;

export const Durations = {
  fast: 150,
  normal: 250,
  slow: 400,
  xslow: 600,
} as const;
