import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Button,
  Card,
  CompareTray,
  DataSourceBanner,
  EmptyState,
  FilterChips,
  SchemeCard,
  ScreenContainer,
  SearchBar,
} from '../components';
import { ROUTES } from '../constants';
import { SCHEME_CATEGORIES } from '../data';
import { useCompare, useEligibility, useSavedSchemes, useTheme, useTranslation } from '../hooks';

export function SavedSchemesScreen({ navigation }) {
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { t } = useTranslation();
  const {
    savedSchemes,
    hydrated,
    saveScheme,
    removeSaved,
    clearSaved,
    reloadSavedFromStorage,
  } = useSavedSchemes();
  const { compareIds, maxCompare, toggleCompare, clearCompare } = useCompare();
  const { evaluations } = useEligibility();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [lastRemoved, setLastRemoved] = useState(null);

  const statusById = useMemo(
    () => Object.fromEntries(evaluations.map((item) => [item.scheme.id, item.result.status])),
    [evaluations]
  );

  const categoryOptions = useMemo(() => {
    const counts = {};
    for (const s of savedSchemes) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return SCHEME_CATEGORIES.filter((cat) => cat.id === 'all' || counts[cat.id]).map((cat) => ({
      ...cat,
      count: cat.id === 'all' ? savedSchemes.length : counts[cat.id],
    }));
  }, [savedSchemes]);

  const filteredSaved = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedSchemes.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (!q) return true;
      return `${s.title} ${s.shortTitle} ${s.summary}`.toLowerCase().includes(q);
    });
  }, [savedSchemes, query, category]);

  const handleRemove = useCallback(
    (scheme) => {
      removeSaved(scheme.id);
      setLastRemoved(scheme);
    },
    [removeSaved]
  );

  const handleUndo = useCallback(() => {
    if (!lastRemoved) return;
    saveScheme(lastRemoved.id);
    setLastRemoved(null);
  }, [lastRemoved, saveScheme]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await reloadSavedFromStorage();
    } finally {
      setRefreshing(false);
    }
  }, [reloadSavedFromStorage]);

  const confirmClearAll = useCallback(() => {
    Alert.alert(
      'Clear all saved schemes?',
      'This removes all bookmarked schemes from local AsyncStorage on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            clearSaved();
            setLastRemoved(null);
            setQuery('');
            setCategory('all');
          },
        },
      ]
    );
  }, [clearSaved]);

  const handleToggleCompare = useCallback(
    (schemeId) => {
      const result = toggleCompare(schemeId);
      if (result === 'full') {
        Alert.alert('Compare limit reached', `Select up to ${maxCompare} schemes to compare.`);
      }
    },
    [toggleCompare, maxCompare]
  );

  if (!hydrated) {
    return (
      <ScreenContainer>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text
            style={[
              typography.textVariants.body,
              { color: colors.textSecondary, marginTop: spacing.sm },
            ]}
          >
            {t.saved.restoring}
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padded={false}>
      {savedSchemes.length > 0 ? (
        <View
          style={{
            paddingHorizontal: layout.screenPadding,
            paddingTop: spacing.sm,
            paddingBottom: spacing.xs,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: colors.border,
          }}
        >
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder={t.saved.searchPlaceholder}
          />
          {categoryOptions.length > 2 ? (
            <FilterChips
              options={categoryOptions}
              selectedId={category}
              onSelect={setCategory}
              style={{ marginTop: spacing.xs }}
            />
          ) : null}
        </View>
      ) : null}

      <FlatList
        data={filteredSaved}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={{
          padding: layout.screenPadding,
          paddingBottom: compareIds.length > 0 || lastRemoved ? 104 : spacing.xl,
          flexGrow: filteredSaved.length === 0 ? 1 : undefined,
          justifyContent: filteredSaved.length === 0 ? 'center' : undefined,
        }}
        ListHeaderComponent={
          savedSchemes.length > 0 ? (
            <View style={{ marginBottom: spacing.sm + 2, gap: spacing.xs + 2 }}>
              <Card variant="cream" padding="sm">
                <View style={styles.headerRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                      {savedSchemes.length} bookmarked{' '}
                      {savedSchemes.length === 1 ? 'scheme' : 'schemes'}
                    </Text>
                    <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                      {t.saved.storageNote}
                    </Text>
                  </View>
                  <Pressable onPress={confirmClearAll} hitSlop={8}>
                    <Text
                      style={[
                        typography.textVariants.caption,
                        { color: colors.error, fontWeight: typography.weights.bold },
                      ]}
                    >
                      {t.common.clearAll}
                    </Text>
                  </Pressable>
                </View>
              </Card>
              <DataSourceBanner />
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <SchemeCard
            scheme={item}
            isSaved
            onToggleSave={() => handleRemove(item)}
            inCompare={compareIds.includes(item.id)}
            onToggleCompare={() => handleToggleCompare(item.id)}
            eligibilityStatus={statusById[item.id]}
            onPress={() => navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: item.id })}
          />
        )}
        ListEmptyComponent={
          savedSchemes.length === 0 ? (
            <EmptyState
              icon="bookmark-outline"
              title={t.saved.emptyTitle}
              message={t.saved.emptyDesc}
              actionLabel={t.common.browseSchemes}
              onAction={() => navigation.navigate(ROUTES.SCHEMES)}
            />
          ) : (
            <EmptyState
              icon="search-outline"
              title={t.saved.emptySearchTitle}
              message={t.saved.emptySearchDesc}
              actionLabel={t.common.clearFilters}
              onAction={() => {
                setQuery('');
                setCategory('all');
              }}
            />
          )
        }
      />

      {lastRemoved ? (
        <View
          style={[
            styles.undoBar,
            {
              backgroundColor: colors.primaryDark,
              borderRadius: radius.md,
              bottom: compareIds.length > 0 ? 78 : spacing.md,
              left: layout.screenPadding,
              right: layout.screenPadding,
            },
          ]}
        >
          <Ionicons name="bookmark-outline" size={18} color={colors.cream} />
          <Text
            style={[typography.textVariants.caption, { color: colors.white, flex: 1 }]}
            numberOfLines={1}
          >
            Removed {lastRemoved.shortTitle}
          </Text>
          <Button title={t.common.undo} variant="cream" size="sm" onPress={handleUndo} />
          <Pressable onPress={() => setLastRemoved(null)} hitSlop={8}>
            <Ionicons name="close" size={18} color="rgba(250,246,236,0.8)" />
          </Pressable>
        </View>
      ) : null}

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
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  undoBar: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
});
