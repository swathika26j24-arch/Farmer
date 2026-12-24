import { Alert, FlatList, StyleSheet, Text } from 'react-native';
import { CompareTray, EmptyState, SchemeCard, ScreenContainer } from '../components';
import { ROUTES } from '../constants';
import { useCompare, useEligibility, useSavedSchemes, useSettings } from '../hooks';
import { spacing, typography } from '../theme';

export function SavedSchemesScreen({ navigation }) {
  const { themeColors } = useSettings();
  const { savedSchemes, toggleSaved } = useSavedSchemes();
  const { compareIds, maxCompare, toggleCompare, clearCompare } = useCompare();
  const { evaluations } = useEligibility();

  const statusById = Object.fromEntries(
    evaluations.map((item) => [item.scheme.id, item.result.status])
  );

  const handleToggleCompare = (schemeId) => {
    const result = toggleCompare(schemeId);
    if (result === 'full') {
      Alert.alert('Compare limit reached', `Select up to ${maxCompare} schemes to compare.`);
    }
  };

  return (
    <ScreenContainer padded={false}>
      <FlatList
        data={savedSchemes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.content,
          savedSchemes.length === 0 && styles.emptyWrap,
          compareIds.length > 0 && styles.withTray,
        ]}
        ListHeaderComponent={
          savedSchemes.length > 0 ? (
            <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
              {savedSchemes.length} saved {savedSchemes.length === 1 ? 'scheme' : 'schemes'} available offline
            </Text>
          ) : null
        }
        renderItem={({ item }) => (
          <SchemeCard
            scheme={item}
            isSaved
            onToggleSave={() => toggleSaved(item.id)}
            inCompare={compareIds.includes(item.id)}
            onToggleCompare={() => handleToggleCompare(item.id)}
            eligibilityStatus={statusById[item.id]}
            onPress={() => navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: item.id })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="bookmark-outline"
            title="No saved schemes yet"
            message="Bookmark schemes while browsing so you can quickly compare them and review documents offline."
            actionLabel="Browse Schemes"
            onAction={() => navigation.navigate(ROUTES.SCHEMES)}
          />
        }
      />

      <CompareTray
        count={compareIds.length}
        max={maxCompare}
        onClear={clearCompare}
        onCompare={() => navigation.navigate(ROUTES.COMPARE, { schemeIds: compareIds })}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  emptyWrap: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  withTray: {
    paddingBottom: 92,
  },
  subtitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
  },
});
