import { useEffect } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, PrimaryButton, ScreenContainer, StatusBadge } from '../components';
import { ROUTES } from '../constants';
import { SCHEMES_DATASET_META } from '../data';
import { useCompare, useEligibility, useHistory, useSavedSchemes, useSchemes, useSettings } from '../hooks';
import { getSchemeById } from '../services';
import { radius, spacing, typography } from '../theme';
import { formatDate } from '../utils';

export function SchemeDetailsScreen({ navigation, route }) {
  const { schemeId } = route.params || {};
  const { themeColors } = useSettings();
  const { schemes } = useSchemes();
  const { isSaved, toggleSaved } = useSavedSchemes();
  const { compareIds, maxCompare, toggleCompare } = useCompare();
  const { checkSingle } = useEligibility();
  const { addHistoryEntry } = useHistory();

  const scheme = getSchemeById(schemes, schemeId);

  useEffect(() => {
    if (scheme) {
      addHistoryEntry({
        type: 'view',
        schemeIds: [scheme.id],
        summary: `Viewed ${scheme.shortTitle}`,
      });
    }
  }, [scheme?.id, addHistoryEntry]);

  if (!scheme) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="alert-circle-outline"
          title="Scheme not found"
          message="This scheme may have been removed or moved."
          actionLabel="Browse Schemes"
          onAction={() => navigation.navigate(ROUTES.MAIN_TABS, { screen: ROUTES.SCHEMES })}
        />
      </ScreenContainer>
    );
  }

  const saved = isSaved(scheme.id);
  const inCompare = compareIds.includes(scheme.id);
  const elig = checkSingle(scheme);

  const eligBadge =
    elig.status === 'eligible'
      ? { label: 'Likely Eligible', tone: 'success' }
      : elig.status === 'partial'
        ? { label: 'Needs More Info', tone: 'warning' }
        : { label: 'Check Criteria', tone: 'error' };

  const handleToggleCompare = () => {
    const res = toggleCompare(scheme.id);
    if (res === 'full') {
      Alert.alert('Compare limit reached', `Select at most ${maxCompare} schemes to compare.`);
    }
  };

  const handleOpenOfficial = async () => {
    if (!scheme.officialUrl) return;
    try {
      const supported = await Linking.canOpenURL(scheme.officialUrl);
      if (supported) {
        await Linking.openURL(scheme.officialUrl);
      } else {
        Alert.alert('Cannot open link', scheme.officialUrl);
      }
    } catch {
      Alert.alert('Error', 'Unable to open the official portal right now.');
    }
  };

  return (
    <ScreenContainer padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.card,
            { backgroundColor: themeColors.surface, borderColor: themeColors.border },
          ]}
        >
          <View style={styles.badgeRow}>
            <StatusBadge
              label={scheme.level === 'central' ? 'Central Scheme' : scheme.states[0]}
              tone="info"
            />
            <StatusBadge label={eligBadge.label} tone={eligBadge.tone} />
            {scheme.isSampleData ? (
              <StatusBadge label={scheme.dataLabel || 'SAMPLE DATA'} tone="warning" />
            ) : null}
          </View>

          <Text style={[styles.title, { color: themeColors.text }]}>{scheme.title}</Text>
          <Text style={[styles.summary, { color: themeColors.textSecondary }]}>
            {scheme.summary}
          </Text>

          <View style={[styles.highlightBox, { backgroundColor: themeColors.primaryLight }]}>
            <Ionicons name="sparkles" size={18} color={themeColors.primary} />
            <Text style={[styles.highlightText, { color: themeColors.primaryDark }]}>
              {scheme.amountHighlight}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={[styles.metaLabel, { color: themeColors.textMuted }]}>Deadline</Text>
              <Text style={[styles.metaValue, { color: themeColors.text }]}>
                {scheme.deadline}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={[styles.metaLabel, { color: themeColors.textMuted }]}>
                Sample Review Date
              </Text>
              <Text style={[styles.metaValue, { color: themeColors.text }]}>
                {formatDate(scheme.verificationDate || scheme.lastUpdated)}
              </Text>
            </View>
          </View>

          {scheme.ministry ? (
            <Text style={[styles.ministryText, { color: themeColors.textSecondary }]}>
              Agency: {scheme.ministry}
            </Text>
          ) : null}

          <View style={styles.actionRow}>
            <PrimaryButton
              title={saved ? 'Saved' : 'Save'}
              icon={saved ? 'bookmark' : 'bookmark-outline'}
              variant={saved ? 'primary' : 'outline'}
              onPress={() => toggleSaved(scheme.id)}
              style={styles.flexBtn}
            />
            <PrimaryButton
              title={inCompare ? 'In Compare' : 'Compare'}
              icon={inCompare ? 'checkmark-circle' : 'git-compare-outline'}
              variant={inCompare ? 'primary' : 'outline'}
              onPress={handleToggleCompare}
              style={styles.flexBtn}
            />
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: themeColors.surface, borderColor: themeColors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Key Benefits</Text>
          {scheme.benefits.map((benefit, index) => (
            <View key={index} style={styles.bulletRow}>
              <Ionicons name="checkmark-circle" size={18} color={themeColors.success} />
              <Text style={[styles.bulletText, { color: themeColors.textSecondary }]}>
                {benefit}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: themeColors.surface, borderColor: themeColors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Eligibility Snapshot
          </Text>
          {scheme.eligibilitySummary?.length > 0 ? (
            <View style={{ marginBottom: spacing.xs }}>
              {scheme.eligibilitySummary.map((line, i) => (
                <View key={`es-${i}`} style={styles.bulletRow}>
                  <Ionicons name="ellipse" size={6} color={themeColors.primary} style={{ marginTop: 7 }} />
                  <Text style={[styles.bulletText, { color: themeColors.text }]}>{line}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {elig.reasons.map((r, i) => (
            <View key={i} style={styles.bulletRow}>
              <Ionicons
                name={r.ok ? 'checkmark-circle-outline' : 'information-circle-outline'}
                size={18}
                color={r.ok ? themeColors.success : themeColors.warning}
              />
              <Text style={[styles.bulletText, { color: themeColors.textSecondary }]}>
                {r.text}
              </Text>
            </View>
          ))}
          <PrimaryButton
            title="Check My Eligibility"
            icon="shield-checkmark-outline"
            variant="secondary"
            onPress={() => navigation.navigate(ROUTES.ELIGIBILITY, { schemeId: scheme.id })}
            style={styles.sectionBtn}
          />
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: themeColors.surface, borderColor: themeColors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Documents Required ({scheme.requiredDocuments.length})
          </Text>
          {scheme.requiredDocuments.map((doc) => (
            <View key={doc.id} style={styles.docRow}>
              <Ionicons name="document-text-outline" size={18} color={themeColors.primary} />
              <View style={styles.docBody}>
                <Text style={[styles.docTitle, { color: themeColors.text }]}>
                  {doc.label} {doc.required ? '*' : '(Optional)'}
                </Text>
                <Text style={[styles.docNotes, { color: themeColors.textSecondary }]}>
                  {doc.notes}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <PrimaryButton
          title="Start Application Guide"
          icon="list-circle-outline"
          onPress={() => navigation.navigate(ROUTES.APPLICATION_GUIDE, { schemeId: scheme.id })}
          style={styles.bottomBtn}
        />
        <PrimaryButton
          title="Open Official Portal"
          icon="open-outline"
          variant="outline"
          onPress={handleOpenOfficial}
          style={styles.bottomBtn}
        />

        <Text style={[styles.disclaimer, { color: themeColors.textMuted }]}>
          {SCHEMES_DATASET_META.notice}
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  summary: {
    fontSize: typography.sizes.sm,
    lineHeight: 21,
    marginBottom: spacing.md,
  },
  highlightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  highlightText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xs + 4,
  },
  ministryText: {
    fontSize: typography.sizes.xs,
    marginBottom: spacing.md,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontSize: typography.sizes.xs,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.xs + 4,
  },
  bulletText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    lineHeight: 20,
  },
  sectionBtn: {
    marginTop: spacing.xs,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  docBody: {
    flex: 1,
  },
  docTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  docNotes: {
    fontSize: typography.sizes.xs,
    lineHeight: 17,
    marginTop: 2,
  },
  bottomBtn: {
    marginBottom: spacing.sm,
  },
  disclaimer: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
    lineHeight: 17,
    marginTop: spacing.xs,
  },
});
