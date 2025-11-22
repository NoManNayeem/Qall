import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as SplashScreen from 'expo-splash-screen';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

interface SplashScreenProps {
  onFinish: () => void;
}

export const AnimatedSplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const theme = useTheme();
  
  // Animation values
  const logoScale = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const logoRotation = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(20);
  const progressOpacity = useSharedValue(0);

  // Logo animation style
  const logoAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: logoOpacity.value,
      transform: [
        { scale: logoScale.value },
        { rotate: `${logoRotation.value}deg` },
      ],
    };
  });

  // Text animation style
  const textAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: textOpacity.value,
      transform: [{ translateY: textTranslateY.value }],
    };
  });

  // Progress indicator animation style
  const progressAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: progressOpacity.value,
    };
  });

  useEffect(() => {
    // Start animations sequence
    logoScale.value = withSequence(
      withTiming(0, { duration: 0 }),
      withDelay(
        200,
        withTiming(1.2, {
          duration: 600,
          easing: Easing.out(Easing.back(1.5)),
        })
      ),
      withTiming(1, {
        duration: 300,
        easing: Easing.inOut(Easing.ease),
      })
    );

    logoOpacity.value = withDelay(200, withTiming(1, { duration: 600 }));
    
    logoRotation.value = withSequence(
      withTiming(0, { duration: 0 }),
      withDelay(400, withTiming(360, { duration: 800, easing: Easing.out(Easing.ease) }))
    );

    textOpacity.value = withDelay(800, withTiming(1, { duration: 500 }));
    textTranslateY.value = withDelay(
      800,
      withTiming(0, {
        duration: 500,
        easing: Easing.out(Easing.ease),
      })
    );

    progressOpacity.value = withDelay(1000, withTiming(1, { duration: 300 }));

    // Hide splash screen and call onFinish after animations
    const timer = setTimeout(async () => {
      try {
        await SplashScreen.hideAsync();
      } catch (error) {
        console.error('Error hiding splash screen:', error);
      } finally {
        runOnJS(onFinish)();
      }
    }, 1500); // Reduced animation duration for faster startup

    return () => clearTimeout(timer);
  }, []);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.primary },
      ]}
    >
      <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
        <MaterialCommunityIcons
          name="phone"
          size={80}
          color={theme.colors.onPrimary}
        />
      </Animated.View>

      <Animated.View style={[styles.textContainer, textAnimatedStyle]}>
        <Text
          variant="displayMedium"
          style={[styles.appName, { color: theme.colors.onPrimary }]}
        >
          Qall
        </Text>
        <Text
          variant="bodyLarge"
          style={[styles.tagline, { color: theme.colors.onPrimary }]}
        >
          Your Modern Dialer
        </Text>
      </Animated.View>

      <Animated.View style={[styles.progressContainer, progressAnimatedStyle]}>
        <View style={[styles.progressBar, { backgroundColor: theme.colors.onPrimary }]} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 32,
  },
  textContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  appName: {
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 8,
  },
  tagline: {
    opacity: 0.9,
    letterSpacing: 1,
  },
  progressContainer: {
    position: 'absolute',
    bottom: 80,
    width: '60%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    width: '100%',
    height: '100%',
    borderRadius: 2,
  },
});

