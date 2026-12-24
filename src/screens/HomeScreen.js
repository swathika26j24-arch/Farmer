import { StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '../components';
import { colors, radius, spacing, typography } from '../theme';

export function HomeScreen() {
  return (
    <ScreenContainer>
      <View style={styles.heroCard}>
        <Text style={styles.title}>Welcome to Kisora</Text>
        <Text style={styles.subtitle}>
          Your React Native (Expo + JavaScript) project is ready.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
  },
});
