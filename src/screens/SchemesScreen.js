import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Card,
  CompareTray,
  EmptyState,
  FilterChips,
  SchemeCard,
  ScreenContainer,
  SearchBar,
} from '../components';
import { ROUTES } from '../constants';
import {
  BENEFIT_TYPES,
  SCHEME_CATEGORIES,
  SCHEME_LEVELS,
  SCHEMES_DATASET_META,
  STATE_FILTER_OPTIONS,
} from '../data';
import { useCompare, useEligibility, useSavedSchemes, useSchemes, useTheme } from '../hooks';
import { countActiveFilters, filterSchemes } from '../services';
import { formatDate } from '../utils';

const SORT_OPTIONS = [
  { id: 'match', label: 'Best Match' },
  { id: 'title', label: 'A–Z' },
  { id: 'recent', label: 'Reviewed' },
];

const ELIG_RANK = { eligible: 0, partial: 1, not_eligible: 2 };

export function SchemesScreen({ navigation, route }) {
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { schemes } = useSchemes();
  const { isSaved, toggleSaved } = useSavedSchemes();
  const { compareIds, maxCompare, toggleCompare, clearCompare } = useCompare();
  const { evaluations } = useEligibility();

  const [query, setQuery] = useState(route.params?.initialQuery || '');
  const [category, setCategory] = useState(route.params?.initialCategory || 'all');
  const [level, setLevel] = useState('all');
  const [stateFilter, setStateFilter] = useState('All India');
  const [benefitType, setBenefitType] = useState('all');
  const [sortBy, setSortBy] = useState('match');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (route.params?.initialQuery !== undefined) {
      setQuery(route.params.initialQuery);
    }
    if (route.params?.initialCategory !== undefined) {
      setCategory(route.params.initialCategory);
    }
  }, [route.params?.initialQuery, route.params?.initialCategory]);

  const statusById = useMemo(
    () => Object.fromEntries(evaluations.map((item) => [item.scheme.id, item.result.status])),
    [evaluations]
  );

  const categoryOptions = useMemo(() => {
    return SCHEME_CATEGORIES.map((cat) => {
      const count =
        cat.id === 'all'
          ? schemes.length
          : schemes.filter((s) => s.category === cat.id).length;
      return { ...cat, count };
    });
  }, [schemes]);

  const filtered = useMemo(() => {
    const base = filterSchemes(schemes, {
      query,
      category,
      level,
      state: stateFilter,
      benefitType,
    });
    return [...base].sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'recent') {
        const da = a.verificationDate || a.lastUpdated || '';
        const db = b.verificationDate || b.lastUpdated || '';
        return db.localeCompare(da);
      }
      const ra = ELIG_RANK[statusById[a.id]] ?? 1;
      const rb = ELIG_RANK[statusById[b.id]] ?? 1;
      return ra !== rb ? ra - rb : a.title.localeCompare(b.title);
    });
  }, [schemes, query, category, level, stateFilter, benefitType, sortBy, statusById]);

  const drawerFilterCount = useMemo(() => {
    let count = 0;
    if (level !== 'all') count += 1;
    if (stateFilter !== 'All India') count += 1;
    if (benefitType !== 'all') count += 1;
    return count;
  }, [level, stateFilter, benefitType]);

  const totalActiveFilters = useMemo(
    () =>
      countActiveFilters({
        query,
        category,
        level,
        state: stateFilter,
        benefitType,
      }),
    [query, category, level, stateFilter, benefitType]
  );

  const activeFilterTags = useMemo(() => {
    const tags = [];
    if (category !== 'all') {
      const label = SCHEME_CATEGORIES.find((c) => c.id === category)?.label || category;
      tags.push({ key: 'category', label: `Category: ${label}`, onRemove: () => setCategory('all') });
    }
    if (level !== 'all') {
      const label = SCHEME_LEVELS.find((l) => l.id === level)?.label || level;
      tags.push({ key: 'level', label, onRemove: () => setLevel('all') });
    }
    if (stateFilter !== 'All India') {
      tags.push({
        key: 'state',
        label: `State: ${stateFilter}`,
        onRemove: () => setStateFilter('All India'),
      });
    }
    if (benefitType !== 'all') {
      const label = BENEFIT_TYPES.find((b) => b.id === benefitType)?.label || benefitType;
      tags.push({
        key: 'benefit',
        label: `Benefit: ${label}`,
        onRemove: () => setBenefitType('all'),
      });
    }
    return tags;
  }, [category, level, stateFilter, benefitType]);

  const resetFilters = useCallback(() => {
    setQuery('');
    setCategory('all');
    setLevel('all');
    setStateFilter('All India');
    setBenefitType('all');
  }, []);

  const cycleSort = useCallback(() => {
    setSortBy((prev) => {
      const idx = SORT_OPTIONS.findIndex((opt) => opt.id === prev);
      return SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length].id;
    });
  }, []);

  const handleToggleCompare = useCallback(
    (schemeId) => {
      const result = toggleCompare(schemeId);
      if (result === 'full') {
        Alert.alert(
          'Compare limit reached',
          `You can compare up to ${maxCompare} schemes at once.`
        );
      }
    },
    [toggleCompare, maxCompare]
  );

  const renderSchemeItem = useCallback(
    ({ item }) => (
      <SchemeCard
        scheme={item}
        isSaved={isSaved(item.id)}
        onToggleSave={() => toggleSaved(item.id)}
        inCompare={compareIds.includes(item.id)}
        onToggleCompare={() => handleToggleCompare(item.id)}
        eligibilityStatus={statusById[item.id]}
        onPress={() => navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: item.id })}
      />
    ),
    [isSaved, toggleSaved, compareIds, handleToggleCompare, statusById, navigation]
  );

  const activeSortLabel = SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Best Match';

  const emptyTitle = query.trim()
    ? `No results for "${query.trim()}"`
    : 'No schemes match these filters';
  const emptyMessage = query.trim()
    ? 'Try a shorter keyword like PM-KISAN, loan, solar, or clear your active filters.'
    : 'Try switching state, benefit type, category, or government coverage.';

  return (
    <ScreenContainer padded={false}>
      <View
        style={[
          styles.headerBlock,
          {
            backgroundColor: colors.background,
            paddingHorizontal: layout.screenPadding,
            paddingTop: spacing.sm,
            paddingBottom: spacing.xs + 2,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, crop, ministry, benefit..."
        />

        <FilterChips
          options={categoryOptions}
          selectedId={category}
          onSelect={setCategory}
          style={{ marginTop: spacing.xs }}
        />

        <View style={[styles.toolbarRow, { marginTop: spacing.xs }]}>
          <Pressable
            onPress={() => setFiltersOpen((open) => !open)}
            style={[
              styles.controlPill,
              {
                backgroundColor:
                  filtersOpen || drawerFilterCount > 0 ? colors.primaryLight : colors.surface,
                borderColor:
                  filtersOpen || drawerFilterCount > 0 ? colors.primary : colors.border,
                borderRadius: radius.full,
              },
            ]}
          >
            <Ionicons
              name="options-outline"
              size={14}
              color={
                filtersOpen || drawerFilterCount > 0 ? colors.primary : colors.textSecondary
              }
            />
            <Text
              style={{
                fontSize: typography.sizes.xs,
                fontWeight: typography.weights.semibold,
                color:
                  filtersOpen || drawerFilterCount > 0 ? colors.primary : colors.textSecondary,
              }}
            >
              Filters{drawerFilterCount > 0 ? ` (${drawerFilterCount})` : ''}
            </Text>
            <Ionicons
              name={filtersOpen ? 'chevron-up' : 'chevron-down'}
              size={13}
              color={
                filtersOpen || drawerFilterCount > 0 ? colors.primary : colors.textSecondary
              }
            />
          </Pressable>

          <Pressable
            onPress={cycleSort}
            style={[
              styles.controlPill,
              {
                backgroundColor: colors.creamDeep,
                borderColor: colors.border,
                borderRadius: radius.full,
              },
            ]}
          >
            <Ionicons name="swap-vertical-outline" size={13} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: typography.sizes.xs,
                fontWeight: typography.weights.semibold,
                color: colors.textSecondary,
              }}
            >
              {activeSortLabel}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate(ROUTES.ELIGIBILITY)}
            style={[
              styles.controlPill,
              {
                backgroundColor: colors.primaryLight,
                borderColor: colors.primary,
                borderRadius: radius.full,
              },
            ]}
          >
            <Ionicons name="checkmark-circle-outline" size={13} color={colors.primary} />
            <Text
              style={{
                fontSize: typography.sizes.xs,
                fontWeight: typography.weights.bold,
                color: colors.primary,
              }}
            >
              Match
            </Text>
          </Pressable>
        </View>

        {filtersOpen ? (
          <Card variant="cream" padding="sm" style={{ marginTop: spacing.sm }}>
            <Text style={[typography.textVariants.caption, { color: colors.textMuted, fontWeight: typography.weights.bold }]}>
              GOVERNMENT COVERAGE
            </Text>
            <FilterChips
              options={SCHEME_LEVELS}
              selectedId={level}
              onSelect={setLevel}
              style={{ marginBottom: spacing.xs }}
            />

            <Text style={[typography.textVariants.caption, { color: colors.textMuted, fontWeight: typography.weights.bold }]}>
              BENEFIT TYPE
            </Text>
            <FilterChips
              options={BENEFIT_TYPES}
              selectedId={benefitType}
              onSelect={setBenefitType}
              style={{ marginBottom: spacing.xs }}
            />

            <Text style={[typography.textVariants.caption, { color: colors.textMuted, fontWeight: typography.weights.bold }]}>
              STATE
            </Text>
            <FilterChips
              options={STATE_FILTER_OPTIONS}
              selectedId={stateFilter}
              onSelect={setStateFilter}
            />
          </Card>
        ) : null}

        {activeFilterTags.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activeTagsRow}
          >
            {activeFilterTags.map((tag) => (
              <Pressable
                key={tag.key}
                onPress={tag.onRemove}
                style={[
                  styles.activeTag,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.primary,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: typography.sizes.xs,
                    fontWeight: typography.weights.semibold,
                    color: colors.primary,
                  }}
                >
                  {tag.label}
                </Text>
                <Ionicons name="close" size={13} color={colors.primary} />
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderSchemeItem}
        initialNumToRender={6}
        windowSize={5}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: layout.screenPadding,
          paddingTop: spacing.sm + 2,
          paddingBottom: compareIds.length > 0 ? 96 : spacing.xl,
          flexGrow: filtered.length === 0 ? 1 : undefined,
        }}
        ListHeaderComponent={
          <View style={{ marginBottom: spacing.sm }}>
            <Card
              variant="cream"
              padding="sm"
              style={{ marginBottom: spacing.sm, backgroundColor: colors.secondaryLight }}
            >
              <View style={styles.noticeRow}>
                <Ionicons name="information-circle-outline" size={16} color={colors.secondary} />
                <Text
                  style={[
                    typography.textVariants.caption,
                    { color: colors.textSecondary, flex: 1 },
                  ]}
                >
                  {SCHEMES_DATASET_META.dataLabel} · Reviewed{' '}
                  {formatDate(SCHEMES_DATASET_META.lastReviewed)} — verify details on official portals.
                </Text>
              </View>
            </Card>

            <View style={styles.metaRow}>
              <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                Showing {filtered.length} of {schemes.length}{' '}
                {schemes.length === 1 ? 'scheme' : 'schemes'}
              </Text>
              {totalActiveFilters > 0 ? (
                <Pressable onPress={resetFilters} hitSlop={8}>
                  <Text
                    style={[
                      typography.textVariants.caption,
                      { color: colors.primary, fontWeight: typography.weights.bold },
                    ]}
                  >
                    Clear filters ({totalActiveFilters})
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title={emptyTitle}
            message={emptyMessage}
            actionLabel="Clear Filters"
            onAction={resetFilters}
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
  headerBlock: {
    zIndex: 1,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  controlPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  activeTagsRow: {
    gap: 6,
    paddingTop: 8,
    paddingBottom: 2,
  },
  activeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
