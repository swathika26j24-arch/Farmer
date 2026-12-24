import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Button,
  Card,
  SchemeCard,
  ScreenContainer,
  SearchBar,
  SectionHeader,
  StatusBadge,
} from '../components';
import { ROUTES } from '../constants';
import { SCHEME_CATEGORIES } from '../data';
import {
  useCompare,
  useEligibility,
  useHistory,
  useProfile,
  useSavedSchemes,
  useSchemes,
  useTheme,
  useTranslation,
} from '../hooks';
import { filterSchemes } from '../services';

export function HomeScreen({ navigation }) {
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { language } = useTranslation();
  const { profile } = useProfile();
  const { schemes, guideProgress } = useSchemes();
  const { savedSchemes, savedIds, toggleSaved, isSaved } = useSavedSchemes();
  const { compareIds, maxCompare, toggleCompare } = useCompare();
  const { summary, evaluations } = useEligibility();
  const { entries } = useHistory();

  const [query, setQuery] = useState('');

  const statusById = useMemo(
    () => Object.fromEntries(evaluations.map((item) => [item.scheme.id, item.result.status])),
    [evaluations]
  );

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return filterSchemes(schemes, { query }).slice(0, 4);
  }, [schemes, query]);

  const categories = useMemo(
    () => SCHEME_CATEGORIES.filter((cat) => cat.id !== 'all'),
    []
  );

  const featuredSchemes = useMemo(() => schemes.slice(0, 3), [schemes]);

  const guideShortcuts = useMemo(() => {
    const preferredIds = ['pm-kisan', 'pmfby', 'kcc'];
    return preferredIds
      .map((id) => schemes.find((s) => s.id === id))
      .filter(Boolean)
      .map((scheme) => {
        const progress = guideProgress[scheme.id] || {
          checkedDocumentIds: [],
          completedSteps: [],
        };
        const total = scheme.requiredDocuments.length + scheme.applicationSteps.length;
        const done = progress.checkedDocumentIds.length + progress.completedSteps.length;
        const pct = total === 0 ? 0 : Math.round((done / total) * 100);
        return { scheme, done, total, pct };
      });
  }, [schemes, guideProgress]);

  const handleToggleCompare = (schemeId) => {
    const result = toggleCompare(schemeId);
    if (result === 'full') {
      Alert.alert('Compare limit reached', `Select up to ${maxCompare} schemes to compare.`);
    }
  };

  const openCategory = (categoryId) => {
    navigation.navigate(ROUTES.SCHEMES, { initialCategory: categoryId, initialQuery: '' });
  };

  const openSearchInCatalog = () => {
    navigation.navigate(ROUTES.SCHEMES, { initialQuery: query.trim(), initialCategory: 'all' });
  };

  const greetingName = profile.name?.trim() || (language === 'ta' ? 'விவசாயி' : 'Farmer');
  const greetingPrefix = language === 'ta' ? 'வணக்கம்' : 'Namaste';

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        contentContainerStyle={{
          padding: layout.screenPadding,
          paddingBottom: spacing.xxl,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Greeting Card */}
        <Card variant="accent" padding="lg" style={{ marginBottom: spacing.md }}>
          <View style={styles.heroTopRow}>
            <Text
              style={[
                typography.textVariants.bodyStrong,
                { color: 'rgba(250, 246, 236, 0.88)' },
              ]}
            >
              {greetingPrefix}, {greetingName}
            </Text>
            <View
              style={[
                styles.locationChip,
                {
                  backgroundColor: 'rgba(250, 246, 236, 0.16)',
                  borderRadius: radius.full,
                },
              ]}
            >
              <Ionicons name="location-outline" size={12} color={colors.cream} />
              <Text
                style={{
                  fontSize: typography.sizes.xs,
                  color: colors.cream,
                  fontWeight: typography.weights.semibold,
                }}
              >
                {profile.state || 'All India'}
              </Text>
            </View>
          </View>

          <Text
            style={[
              typography.textVariants.title,
              { color: colors.white, marginTop: spacing.xs, marginBottom: spacing.md },
            ]}
          >
            Find farmer schemes made for you
          </Text>

          <View
            style={[
              styles.statsRow,
              {
                backgroundColor: 'rgba(250, 246, 236, 0.12)',
                borderRadius: radius.md,
                paddingVertical: spacing.sm + 2,
              },
            ]}
          >
            <Pressable
              style={styles.statBox}
              onPress={() => navigation.navigate(ROUTES.ELIGIBILITY)}
            >
              <Text style={[typography.textVariants.heading, { color: colors.white }]}>
                {summary.eligible}
              </Text>
              <Text style={[typography.textVariants.caption, { color: 'rgba(250,246,236,0.85)' }]}>
                Eligible
              </Text>
            </Pressable>
            <View style={styles.statDivider} />
            <Pressable
              style={styles.statBox}
              onPress={() => navigation.navigate(ROUTES.SAVED_SCHEMES)}
            >
              <Text style={[typography.textVariants.heading, { color: colors.white }]}>
                {savedIds.length}
              </Text>
              <Text style={[typography.textVariants.caption, { color: 'rgba(250,246,236,0.85)' }]}>
                Saved
              </Text>
            </Pressable>
            <View style={styles.statDivider} />
            <Pressable
              style={styles.statBox}
              onPress={() => navigation.navigate(ROUTES.SCHEMES)}
            >
              <Text style={[typography.textVariants.heading, { color: colors.white }]}>
                {schemes.length}
              </Text>
              <Text style={[typography.textVariants.caption, { color: 'rgba(250,246,236,0.85)' }]}>
                Schemes
              </Text>
            </Pressable>
          </View>
        </Card>

        {/* Inline Search */}
        <View style={{ marginBottom: spacing.md }}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search PM-KISAN, crop insurance, solar..."
          />

          {query.trim().length > 0 ? (
            <View style={{ marginTop: spacing.sm }}>
              <SectionHeader
                title={`Matches (${searchResults.length})`}
                actionLabel="Open catalog"
                onAction={openSearchInCatalog}
              />
              {searchResults.length === 0 ? (
                <Card variant="cream" padding="sm">
                  <Text
                    style={[
                      typography.textVariants.body,
                      { color: colors.textSecondary, textAlign: 'center' },
                    ]}
                  >
                    No schemes match “{query.trim()}”. Try another keyword.
                  </Text>
                </Card>
              ) : (
                searchResults.map((scheme) => (
                  <SchemeCard
                    key={scheme.id}
                    scheme={scheme}
                    compact
                    isSaved={isSaved(scheme.id)}
                    onToggleSave={() => toggleSaved(scheme.id)}
                    inCompare={compareIds.includes(scheme.id)}
                    onToggleCompare={() => handleToggleCompare(scheme.id)}
                    eligibilityStatus={statusById[scheme.id]}
                    onPress={() =>
                      navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: scheme.id })
                    }
                  />
                ))
              )}
            </View>
          ) : null}
        </View>

        {/* Quick Tools */}
        <View style={[styles.toolRow, { gap: spacing.sm, marginBottom: layout.sectionGap }]}>
          <Button
            title="Check Eligibility"
            icon="shield-checkmark-outline"
            size="sm"
            onPress={() => navigation.navigate(ROUTES.ELIGIBILITY)}
            style={styles.toolBtn}
          />
          <Button
            title={compareIds.length > 0 ? `Compare (${compareIds.length})` : 'Compare'}
            icon="git-compare-outline"
            variant="cream"
            size="sm"
            onPress={() => navigation.navigate(ROUTES.COMPARE, { schemeIds: compareIds })}
            style={styles.toolBtn}
          />
        </View>

        {/* Scheme Categories */}
        <SectionHeader
          title="Scheme Categories"
          actionLabel="All"
          onAction={() => openCategory('all')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xs }}
          style={{ marginBottom: layout.sectionGap }}
        >
          {categories.map((cat) => (
            <Card
              key={cat.id}
              variant="elevated"
              padding="sm"
              onPress={() => openCategory(cat.id)}
              style={styles.categoryCard}
            >
              <View
                style={[
                  styles.categoryIcon,
                  { backgroundColor: colors.primaryLight, borderRadius: radius.md },
                ]}
              >
                <Ionicons name={cat.icon} size={20} color={colors.primary} />
              </View>
              <Text
                style={[
                  typography.textVariants.label,
                  { color: colors.text, marginTop: spacing.xs + 2, textAlign: 'center' },
                ]}
                numberOfLines={1}
              >
                {cat.label}
              </Text>
            </Card>
          ))}
        </ScrollView>

        {/* Featured Schemes */}
        <SectionHeader
          title="Featured Schemes"
          actionLabel="View all"
          onAction={() => openCategory('all')}
        />
        <View style={{ marginBottom: spacing.sm }}>
          {featuredSchemes.map((scheme) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              isSaved={isSaved(scheme.id)}
              onToggleSave={() => toggleSaved(scheme.id)}
              inCompare={compareIds.includes(scheme.id)}
              onToggleCompare={() => handleToggleCompare(scheme.id)}
              eligibilityStatus={statusById[scheme.id]}
              onPress={() => navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: scheme.id })}
            />
          ))}
        </View>

        {/* Saved Schemes Preview */}
        <SectionHeader
          title="Saved Schemes"
          subtitle="Available offline anytime"
          actionLabel={savedSchemes.length > 0 ? 'See all' : 'Browse'}
          onAction={() =>
            navigation.navigate(savedSchemes.length > 0 ? ROUTES.SAVED_SCHEMES : ROUTES.SCHEMES)
          }
          style={{ marginTop: spacing.sm }}
        />
        {savedSchemes.length === 0 ? (
          <Card variant="cream" style={{ marginBottom: layout.sectionGap }}>
            <View style={styles.emptySavedRow}>
              <View
                style={[
                  styles.emptySavedIcon,
                  { backgroundColor: colors.surface, borderRadius: radius.md },
                ]}
              >
                <Ionicons name="bookmark-outline" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                  No schemes saved yet
                </Text>
                <Text
                  style={[
                    typography.textVariants.caption,
                    { color: colors.textSecondary, marginTop: 2 },
                  ]}
                >
                  Tap the bookmark icon on any scheme to keep it here for offline access.
                </Text>
              </View>
            </View>
          </Card>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xs }}
            style={{ marginBottom: layout.sectionGap }}
          >
            {savedSchemes.slice(0, 5).map((scheme) => (
              <Card
                key={scheme.id}
                variant="elevated"
                padding="sm"
                onPress={() =>
                  navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: scheme.id })
                }
                style={styles.savedCard}
              >
                <View style={styles.savedCardTop}>
                  <StatusBadge
                    label={scheme.level === 'central' ? 'Central' : 'State'}
                    tone="info"
                  />
                  <Pressable onPress={() => toggleSaved(scheme.id)} hitSlop={8}>
                    <Ionicons name="bookmark" size={18} color={colors.primary} />
                  </Pressable>
                </View>
                <Text
                  style={[
                    typography.textVariants.bodyStrong,
                    { color: colors.text, marginTop: spacing.xs + 2 },
                  ]}
                  numberOfLines={2}
                >
                  {scheme.shortTitle}
                </Text>
                <Text
                  style={[
                    typography.textVariants.caption,
                    { color: colors.secondary, fontWeight: typography.weights.bold, marginTop: 4 },
                  ]}
                >
                  {scheme.amountHighlight}
                </Text>
              </Card>
            ))}
          </ScrollView>
        )}

        {/* Application Guide Shortcuts */}
        <SectionHeader
          title="Application Guide Shortcuts"
          subtitle="Step-by-step document checklists"
        />
        <Card variant="elevated" padding="none" style={{ marginBottom: layout.sectionGap }}>
          {guideShortcuts.map(({ scheme, done, total, pct }, idx) => (
            <Pressable
              key={scheme.id}
              onPress={() =>
                navigation.navigate(ROUTES.APPLICATION_GUIDE, { schemeId: scheme.id })
              }
              style={[
                styles.guideRow,
                { padding: spacing.md, gap: spacing.sm + 4 },
                idx < guideShortcuts.length - 1 && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.guideIcon,
                  { backgroundColor: colors.creamDeep, borderRadius: radius.md },
                ]}
              >
                <Ionicons name="document-text-outline" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                  {scheme.shortTitle} Guide
                </Text>
                <Text
                  style={[
                    typography.textVariants.caption,
                    { color: colors.textSecondary, marginTop: 2 },
                  ]}
                >
                  {done}/{total} checklist items ready
                </Text>
                <View
                  style={[
                    styles.progressTrack,
                    { backgroundColor: colors.creamDeep, borderRadius: radius.full },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: colors.primary,
                        borderRadius: radius.full,
                      },
                    ]}
                  />
                </View>
              </View>
              <StatusBadge label={`${pct}%`} tone={pct === 100 ? 'success' : 'neutral'} />
            </Pressable>
          ))}
        </Card>

        {/* Recent History Shortcut */}
        {entries.length > 0 ? (
          <Card
            variant="cream"
            padding="sm"
            onPress={() => navigation.navigate(ROUTES.HISTORY)}
          >
            <View style={styles.recentRow}>
              <Ionicons name="time-outline" size={20} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                  Continue where you left off
                </Text>
                <Text
                  style={[typography.textVariants.caption, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {entries[0].summary || 'View your recent activity'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          </Card>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(250, 246, 236, 0.22)',
  },
  toolRow: {
    flexDirection: 'row',
  },
  toolBtn: {
    flex: 1,
  },
  categoryCard: {
    width: 96,
    alignItems: 'center',
  },
  categoryIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySavedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emptySavedIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedCard: {
    width: 184,
  },
  savedCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  guideRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guideIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 5,
    marginTop: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
