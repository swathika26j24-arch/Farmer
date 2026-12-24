import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useTranslation } from '../hooks';

export function SplashScreen({ ready = true, onFinish }) {
  const { colors, radius, spacing, typography } = useTheme();
  const { t } = useTranslation();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.86)).current;
  const finishedRef = useRef(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  useEffect(() => {
    if (!ready || finishedRef.current) return;
    const timer = setTimeout(() => {
      finishedRef.current = true;
      onFinish?.();
    }, 1600);
    return () => clearTimeout(timer);
  }, [ready, onFinish]);

  return (
    <View style={[styles.container, { backgroundColor: colors.primaryDark }]}>
      <StatusBar style="light" />

      <Animated.View
        style={[
          styles.center,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View
          style={[
            styles.outerRing,
            {
              borderRadius: radius.full,
              backgroundColor: 'rgba(250, 246, 236, 0.14)',
              borderColor: 'rgba(250, 246, 236, 0.3)',
            },
          ]}
        >
          <View
            style={[
              styles.emblem,
              {
                borderRadius: radius.full,
                backgroundColor: colors.cream,
              },
            ]}
          >
            <Ionicons name="leaf" size={50} color={colors.primaryDark} />
          </View>
        </View>

        <Text
          style={[
            typography.textVariants.display,
            {
              color: colors.white,
              letterSpacing: 0.6,
              marginTop: spacing.lg,
            },
          ]}
        >
          {t.common.appName}
        </Text>

        <Text
          style={[
            typography.textVariants.body,
            {
              color: 'rgba(250, 246, 236, 0.88)',
              textAlign: 'center',
              marginTop: spacing.xs + 2,
              paddingHorizontal: spacing.xl,
            },
          ]}
        >
          {t.common.tagline}
        </Text>
      </Animated.View>

      <View style={[styles.footer, { bottom: spacing.xxl }]}>
        <View style={styles.dots}>
          <View style={[styles.dot, { backgroundColor: colors.cream }]} />
          <View style={[styles.dot, { backgroundColor: 'rgba(250,246,236,0.55)' }]} />
          <View style={[styles.dot, { backgroundColor: 'rgba(250,246,236,0.3)' }]} />
        </View>
        <Text
          style={[
            typography.textVariants.caption,
            { color: 'rgba(250, 246, 236, 0.7)', marginTop: spacing.sm },
          ]}
        >
          English · தமிழ்
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
  },
  outerRing: {
    width: 138,
    height: 138,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblem: {
    width: 102,
    height: 102,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    position: 'absolute',
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
