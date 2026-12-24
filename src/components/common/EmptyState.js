import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../hooks';
import { spacing, typography } from '../../theme';
import { PrimaryButton } from './PrimaryButton';

export function EmptyState({ icon = 'leaf-outline', title, message, actionLabel, onAction }) {
  const { themeColors } = useSettings();
  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, { backgroundColor: themeColors.primaryLight }]}>
        <Ionicons name={icon} size={32} color={themeColors.primary} />
      </View>
      <Text style={[styles.title, { color: themeColors.text }]}>{title}</Text>
      {message ? (
        <Text style={[styles.message, { color: themeColors.textSecondary }]}>{message}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <PrimaryButton title={actionLabel} onPress={onAction} style={styles.button} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  message: {
    fontSize: typography.sizes.sm,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  button: {
    marginTop: spacing.md,
    minWidth: 160,
  },
});
