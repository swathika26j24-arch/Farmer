import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../../hooks';
import { spacing } from '../../theme';

export function ScreenContainer({ children, style, padded = true, edges = ['left', 'right'] }) {
  const { themeColors } = useSettings();
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]} edges={edges}>
      <View style={[styles.container, padded && styles.padded, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  padded: {
    padding: spacing.md,
  },
});
