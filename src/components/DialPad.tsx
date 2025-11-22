import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useTheme, MD3Theme } from 'react-native-paper';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { DialPadButton } from '../types';
import { gradients } from '../theme/theme';

interface DialPadButtonComponentProps {
  button: DialPadButton;
  theme: MD3Theme;
  onPress: (value: string) => void;
  isZero: boolean;
}

const DialPadButtonComponent: React.FC<DialPadButtonComponentProps> = ({
  button,
  theme,
  onPress,
  isZero,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePress = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Play system click sound
    // In a real app, we would play a specific sound file for each number here
    // For now, we use a simple feedback sound if available or just rely on haptics
    // To play actual sound files, we need to bundle them.
    // Since we don't have assets, we'll skip audio for now to avoid errors
    // and rely on the strong haptics we just added.

    scale.value = withSequence(
      withTiming(0.9, { duration: 50 }),
      withSpring(1, { damping: 12, stiffness: 300 })
    );
    onPress(button.number);
  };

  return (
    <Animated.View style={[styles.buttonContainer, animatedStyle]}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        style={styles.touchable}
      >
        <LinearGradient
          colors={gradients.glass}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text
            style={[
              styles.number,
              {
                color: theme.colors.onSurface,
                fontSize: isZero ? 32 : 28,
                textShadowColor: theme.colors.primary,
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 8,
              },
            ]}
          >
            {button.number}
          </Text>
          {button.letters && (
            <Text
              style={[
                styles.letters,
                {
                  color: theme.colors.onSurfaceVariant,
                },
              ]}
            >
              {button.letters}
            </Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

interface DialPadProps {
  onPress: (value: string) => void;
  onDelete: () => void;
}

const dialPadButtons: DialPadButton[] = [
  { number: '1' },
  { number: '2', letters: 'ABC' },
  { number: '3', letters: 'DEF' },
  { number: '4', letters: 'GHI' },
  { number: '5', letters: 'JKL' },
  { number: '6', letters: 'MNO' },
  { number: '7', letters: 'PQRS' },
  { number: '8', letters: 'TUV' },
  { number: '9', letters: 'WXYZ' },
  { number: '*' },
  { number: '0', letters: '+' },
  { number: '#' },
];

export const DialPad: React.FC<DialPadProps> = ({ onPress, onDelete }) => {
  const theme = useTheme();

  const handlePress = (value: string) => {
    onPress(value);
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete();
  };

  return (
    <View style={styles.container}>
      {dialPadButtons.map((button, index) => {
        const isZero = button.number === '0';

        return (
          <DialPadButtonComponent
            key={index}
            button={button}
            theme={theme}
            onPress={handlePress}
            isZero={isZero}
          />
        );
      })}
      <TouchableOpacity
        style={styles.deleteButtonContainer}
        onPress={handleDelete}
        onLongPress={handleDelete}
        activeOpacity={0.7}
      >
        <View style={styles.deleteButton}>
          <MaterialCommunityIcons
            name="backspace-outline"
            size={28}
            color={theme.colors.error}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10, // Reduced from 16 to 10
  },
  buttonContainer: {
    width: '28%',
    aspectRatio: 1,
    margin: '2.5%',
  },
  touchable: {
    flex: 1,
    borderRadius: 40,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  number: {
    fontWeight: '400',
    fontFamily: 'System',
  },
  letters: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 1,
  },
  deleteButtonContainer: {
    width: '28%',
    aspectRatio: 1,
    margin: '2.5%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
