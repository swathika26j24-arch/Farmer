import { StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '../components';
import { colors, spacing, typography } from '../theme';

export function ExploreScreen() {
  return (
    <ScreenContainer>
      <View style={styles.center}>
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.subtitle}>Build your discovery features here.</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  },
});
