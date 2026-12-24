import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SchemeCard, ScreenContainer, SectionHeader } from '../components';
import { ROUTES } from '../constants';
import { useCompare, useEligibility, useHistory, useProfile, useSavedSchemes, useSchemes, useSettings } from '../hooks';
import { radius, spacing, typography } from '../theme';

export function HomeScreen({ navigation }) {
  const { themeColors } = useSettings();
  const { profile } = useProfile();
  const { schemes } = useSchemes();
  const { savedIds, toggleSaved, isSaved } = useSavedSchemes();
  const { compareIds, toggleCompare } = useCompare();
  const { summary, evaluations } = useEligibility();
  const { entries } = useHistory();

  const statusById = Object.fromEntries(
    evaluations.map((item) => [item.scheme.id, item.result.status])
  );

  const featuredSchemes = schemes.slice(0, 3);
  const greetingName = profile.name?.trim() || 'Farmer';

  const quickActions = [
    {
      label: 'Check Eligibility',
      icon: 'checkmark-done-circle-outline',
      color: themeColors.primary,
      bg: themeColors.primaryLight,
      onPress: () => navigation.navigate(ROUTES.ELIGIBILITY),
    },
    {
      label: 'Compare',
      icon: 'git-compare-outline',
      color: themeColors.info,
      bg: themeColors.infoLight,
      onPress: () => navigation.navigate(ROUTES.COMPARE, { schemeIds: compareIds }),
    },
    {
      label: 'Saved',
      icon: 'bookmark-outline',
      color: themeColors.secondary,
      bg: themeColors.secondaryLight,
      onPress: () => navigation.navigate(ROUTES.SAVED_SCHEMES),
    },
    {
      label: 'History',
      icon: 'time-outline',
      color: themeColors.warning,
      bg: themeColors.warningLight,
      onPress: () => navigation.navigate(ROUTES.HISTORY),
    },
  ];

  return (
    <ScreenContainer padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: themeColors.primaryDark }]}>
          <Text style={styles.greeting}>Namaste, {greetingName}</Text>
          <Text style={styles.heroTitle}>Discover farmer schemes made for you</Text>
          <Text style={styles.heroSub}>
            {profile.state || 'All India'} · Offline-ready guidance & checklists
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{summary.eligible}</Text>
              <Text style={styles.statLabel}>Eligible</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{savedIds.length}</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{schemes.length}</Text>
              <Text style={styles.statLabel}>Schemes</Text>
            </View>
          </View>
        </View>

        <View style={styles.quickGrid}>
          {quickActions.map((item) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={[
                styles.quickTile,
                { backgroundColor: themeColors.surface, borderColor: themeColors.border },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: item.bg }]}>
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>
              <Text style={[styles.quickLabel, { color: themeColors.text }]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <SectionHeader
          title="Featured Schemes"
          actionLabel="View all"
          onAction={() => navigation.navigate(ROUTES.SCHEMES)}
          style={styles.sectionHeader}
        />

        {featuredSchemes.map((scheme) => (
          <SchemeCard
            key={scheme.id}
            scheme={scheme}
            isSaved={isSaved(scheme.id)}
            onToggleSave={() => toggleSaved(scheme.id)}
            inCompare={compareIds.includes(scheme.id)}
            onToggleCompare={() => toggleCompare(scheme.id)}
            eligibilityStatus={statusById[scheme.id]}
            onPress={() => navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: scheme.id })}
          />
        ))}

        {entries.length > 0 ? (
          <Pressable
            onPress={() => navigation.navigate(ROUTES.HISTORY)}
            style={[
              styles.recentBanner,
              { backgroundColor: themeColors.surface, borderColor: themeColors.border },
            ]}
          >
            <Ionicons name="time-outline" size={20} color={themeColors.primary} />
            <View style={styles.recentText}>
              <Text style={[styles.recentTitle, { color: themeColors.text }]}>
                Continue where you left off
              </Text>
              <Text style={[styles.recentSub, { color: themeColors.textSecondary }]}>
                {entries[0].summary || 'View your recent activity'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={themeColors.textMuted} />
          </Pressable>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  hero: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  greeting: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: 4,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    lineHeight: 30,
    marginBottom: spacing.xs,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: typography.sizes.xs,
    marginBottom: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  statLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: typography.sizes.xs,
    marginTop: 2,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  quickTile: {
    width: '48.5%',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md - 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    flexShrink: 1,
  },
  sectionHeader: {
    marginTop: spacing.xs,
  },
  recentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm + 2,
    marginTop: spacing.xs,
  },
  recentText: {
    flex: 1,
  },
  recentTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  recentSub: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
  },
});
