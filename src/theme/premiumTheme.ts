import { MD3DarkTheme, configureFonts } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';

const fontConfig = {
    displayLarge: {
        fontFamily: 'System',
        fontSize: 57,
        fontWeight: '400' as const,
        letterSpacing: 0,
        lineHeight: 64,
    },
    displayMedium: {
        fontFamily: 'System',
        fontSize: 45,
        fontWeight: '400' as const,
        letterSpacing: 0,
        lineHeight: 52,
    },
    displaySmall: {
        fontFamily: 'System',
        fontSize: 36,
        fontWeight: '400' as const,
        letterSpacing: 0,
        lineHeight: 44,
    },
    headlineLarge: {
        fontFamily: 'System',
        fontSize: 32,
        fontWeight: '700' as const,
        letterSpacing: 0,
        lineHeight: 40,
    },
    headlineMedium: {
        fontFamily: 'System',
        fontSize: 28,
        fontWeight: '600' as const,
        letterSpacing: 0,
        lineHeight: 36,
    },
    headlineSmall: {
        fontFamily: 'System',
        fontSize: 24,
        fontWeight: '600' as const,
        letterSpacing: 0,
        lineHeight: 32,
    },
    titleLarge: {
        fontFamily: 'System',
        fontSize: 22,
        fontWeight: '600' as const,
        letterSpacing: 0,
        lineHeight: 28,
    },
    titleMedium: {
        fontFamily: 'System',
        fontSize: 16,
        fontWeight: '600' as const,
        letterSpacing: 0.15,
        lineHeight: 24,
    },
    titleSmall: {
        fontFamily: 'System',
        fontSize: 14,
        fontWeight: '600' as const,
        letterSpacing: 0.1,
        lineHeight: 20,
    },
    labelLarge: {
        fontFamily: 'System',
        fontSize: 14,
        fontWeight: '600' as const,
        letterSpacing: 0.1,
        lineHeight: 20,
    },
    bodyLarge: {
        fontFamily: 'System',
        fontSize: 16,
        fontWeight: '400' as const,
        letterSpacing: 0.5,
        lineHeight: 24,
    },
    bodyMedium: {
        fontFamily: 'System',
        fontSize: 14,
        fontWeight: '400' as const,
        letterSpacing: 0.25,
        lineHeight: 20,
    },
};

export const premiumTheme: MD3Theme = {
    ...MD3DarkTheme,
    colors: {
        ...MD3DarkTheme.colors,
        primary: '#00E5FF', // Cyan Neon
        primaryContainer: '#004D57',
        secondary: '#FF2975', // Pink Neon
        secondaryContainer: '#5C0022',
        tertiary: '#8C1EFF', // Purple Neon
        error: '#FF3D00',
        surface: '#121212', // Deep Black
        surfaceVariant: '#1E1E1E',
        background: '#0A0A0A', // Almost Black
        onPrimary: '#000000',
        onSecondary: '#FFFFFF',
        onSurface: '#FFFFFF',
        onBackground: '#FFFFFF',
        outline: '#333333',
        elevation: {
            level0: 'transparent',
            level1: '#1A1A1A',
            level2: '#222222',
            level3: '#2A2A2A',
            level4: '#303030',
            level5: '#383838',
        },
    },
    fonts: configureFonts({ config: fontConfig }),
    roundness: 20,
};

export const gradients = {
    primary: ['#00E5FF', '#2979FF'] as const,
    secondary: ['#FF2975', '#FF9017'] as const,
    dark: ['#1A1A1A', '#0A0A0A'] as const,
    glass: ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)'] as const,
};
