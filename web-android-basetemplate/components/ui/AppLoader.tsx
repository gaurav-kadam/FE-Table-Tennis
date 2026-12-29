import React, { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/token';

type AppLoaderProps = {
  label?: string;
  variant?: 'page' | 'section' | 'inline';
  style?: StyleProp<ViewStyle>;
  color?: string;
};

type BouncingPairProps = {
  ballSize: number;
  bounceHeight: number;
  color: string;
  delay: number;
  left: number;
};

function BouncingPair({
  ballSize,
  bounceHeight,
  color,
  delay,
  left,
}: BouncingPairProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, {
          duration: 500,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );
  }, [delay, progress]);

  const circleStyle = useAnimatedStyle(() => ({
    top: interpolate(
      progress.value,
      [0, 0.4, 1],
      [bounceHeight, bounceHeight * 0.6, 0],
    ),
    height: interpolate(
      progress.value,
      [0, 0.4, 1],
      [ballSize * 0.25, ballSize, ballSize],
    ),
    borderRadius: interpolate(
      progress.value,
      [0, 0.4, 1],
      [ballSize * 1.25, ballSize / 2, ballSize / 2],
    ),
    transform: [
      {
        scaleX: interpolate(progress.value, [0, 0.4, 1], [1.7, 1, 1]),
      },
    ],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.4, 1], [0.85, 0.55, 0.2]),
    transform: [
      {
        scaleX: interpolate(progress.value, [0, 0.4, 1], [1.5, 1, 0.2]),
      },
    ],
  }));

  return (
    <>
      <Animated.View
        style={[
          styles.circle,
          {
            left,
            width: ballSize,
            backgroundColor: color,
          },
          circleStyle,
        ]}
      />
      <Animated.View
        style={[
          styles.shadow,
          {
            left,
            top: bounceHeight + 2,
            width: ballSize,
            height: Math.max(2, ballSize * 0.2),
          },
          shadowStyle,
        ]}
      />
    </>
  );
}

export default function AppLoader({
  label,
  variant = 'page',
  style,
  color,
}: AppLoaderProps) {
  const theme = useTheme();
  const inline = variant === 'inline';
  const width = inline ? 60 : 200;
  const ballSize = inline ? 7 : 20;
  const bounceHeight = inline ? 16 : 60;
  const loaderColor = color || theme.colors.primary;

  return (
    <View
      style={[
        styles.base,
        variant === 'page' && styles.page,
        variant === 'section' && styles.section,
        inline && styles.inline,
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel={label || 'Loading'}
    >
      <View
        style={[
          styles.wrapper,
          {
            width,
            height: bounceHeight + ballSize,
          },
        ]}
      >
        <BouncingPair
          ballSize={ballSize}
          bounceHeight={bounceHeight}
          color={loaderColor}
          delay={0}
          left={width * 0.15}
        />
        <BouncingPair
          ballSize={ballSize}
          bounceHeight={bounceHeight}
          color={loaderColor}
          delay={200}
          left={width * 0.45}
        />
        <BouncingPair
          ballSize={ballSize}
          bounceHeight={bounceHeight}
          color={loaderColor}
          delay={300}
          left={width * 0.85 - ballSize}
        />
      </View>

      {label && !inline ? (
        <Text
          variant="bodyMedium"
          style={{ color: theme.colors.onSurfaceVariant }}
        >
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing.sm,
  },
  page: {
    flex: 1,
    width: '100%',
  },
  section: {
    width: '100%',
    minHeight: 160,
  },
  inline: {
    alignSelf: 'center',
  },
  wrapper: {
    position: 'relative',
  },
  circle: {
    position: 'absolute',
  },
  shadow: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: tokens.colors.overlay,
  },
});
