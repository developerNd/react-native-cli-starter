// Main Brand Colors
export const COLORS = {
    // Primary Brand Colors
    brand: '#e84c3a',        // Primary brand color
    brandLight: '#FFF5F3',   // Light brand tint for backgrounds
    brandOverlay: 'rgba(232, 76, 58, 0.1)', // 10% opacity overlay for active states
    error: '#ba1a1a',        // Validation error color
    primary: '#1A237E',      // Navy - main brand color
    coral: '#FF5252',        // Coral - accent/action color

    // Background Colors
    background: '#F8FAFC',   // Light slate background
    white: '#FFFFFF',

    // Text Colors
    text: '#1b1b1f',         // Navy for primary text
    textSecondary: '#64748B', // Slate for secondary text

    // Slate Palette (for UI elements)
    slate: {
        50: '#F8FAFC',
        100: '#F1F5F9',
        200: '#E2E8F0',
        300: '#CBD5E1',
        400: '#94A3B8',
        500: '#64748B',
        600: '#475569',
        700: '#334155',
        800: '#1E293B',
        900: '#0F172A',
    },

    // UI Element Colors
    border: '#E2E8F0',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    muted: '#94A3B8',

    // Status Colors
    success: '#10B981',      // Green
    danger: '#EF4444',       // Red
    warning: '#F59E0B',      // Amber
    info: '#3B82F6',         // Blue

    // Light Variants
    primaryLight: '#E8EAF6', // Light navy
    coralLight: '#FFEBEE',   // Light coral
    successLight: '#D1FAE5', // Light green
    warningLight: '#FEF3C7', // Light amber
    dangerLight: '#FEE2E2',  // Light red
};

// Spacing Scale
export const SPACING = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
};

// Border Radius Scale
export const BORDER_RADIUS = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    full: 9999,
};

// Font Sizes
export const FONT_SIZES = {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    xxxl: 32,
};

// Font Weights
export const FONT_WEIGHTS = {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
};

