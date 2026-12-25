import { useEffect } from 'react';
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, ScreenContainer, StatusBadge } from '../components';
import { ROUTES } from '../constants';
import { BENEFIT_TYPES, SCHEMES_DATASET_META } from '../data';
import {
  useCompare,
  useEligibility,
  useHistory,
  useSavedSchemes,
  useSchemes,
  useTheme,
} from '../hooks';
import { getSchemeById, DATA_SOURCE } from '../services';
import { formatDate, formatRelativeTime, getDocumentChecklistStats, getDocumentStatus, DOC_STATUS } from '../utils';

export function SchemeDetailsScreen({ navigation, route }) {
  const { schemeId } = route.params || {};
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { schemes, guideProgress, catalogSource, catalogCachedAt } = useSchemes();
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
  const progress = guideProgress[scheme.id] || { checkedDocumentIds: [], completedSteps: [] };
  const benefitTypeLabel =
    BENEFIT_TYPES.find((b) => b.id === scheme.benefitType)?.label || null;

  const eligBadge =
    elig.status === 'eligible'
      ? { label: 'Likely Eligible', tone: 'success' }
      : elig.status === 'partial'
        ? { label: 'Needs More Info', tone: 'warning' }
        : { label: 'Check Criteria', tone: 'error' };

  const docStats = getDocumentChecklistStats(scheme, progress);
  const docsReadyCount = docStats.prepared;
  const totalDocs = docStats.applicableDocs;
  const stepsDoneCount = docStats.stepsDone;
  const totalSteps = docStats.stepsTotal;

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
        Alert.alert('Official Portal URL', scheme.officialUrl);
      }
    } catch {
      Alert.alert('Error', 'Unable to open the official portal right now.');
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${scheme.title} (${scheme.amountHighlight})\n${scheme.summary}\nOfficial portal: ${scheme.officialUrl}\n[Sample data — verify latest rules officially]`,
      });
    } catch {
      // User dismissed or share unavailable
    }
  };

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        contentContainerStyle={{
          padding: layout.screenPadding,
          paddingBottom: spacing.xxl,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Overview */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={[styles.badgeRow, { gap: spacing.xs + 2, marginBottom: spacing.sm }]}>
            <StatusBadge
              label={scheme.level === 'central' ? 'Central Govt' : scheme.states[0]}
              tone="info"
            />
            {benefitTypeLabel ? <StatusBadge label={benefitTypeLabel} tone="neutral" /> : null}
            <StatusBadge label={eligBadge.label} tone={eligBadge.tone} />
            {scheme.isSampleData ? (
              <StatusBadge label={scheme.dataLabel || 'SAMPLE DATA'} tone="warning" />
            ) : null}
          </View>

          <Text style={[typography.textVariants.title, { color: colors.text }]}>
            {scheme.title}
          </Text>
          <Text
            style={[
              typography.textVariants.body,
              { color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.md },
            ]}
          >
            {scheme.summary}
          </Text>

          <View
            style={[
              styles.highlightBox,
              {
                backgroundColor: colors.primaryLight,
                borderRadius: radius.md,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm + 2,
                marginBottom: spacing.md,
              },
            ]}
          >
            <Ionicons name="sparkles" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.primaryDark }]}>
              {scheme.amountHighlight}
            </Text>
          </View>

          <View style={[styles.actionRow, { gap: spacing.xs + 2 }]}>
            <Button
              title={saved ? 'Saved' : 'Save'}
              icon={saved ? 'bookmark' : 'bookmark-outline'}
              variant={saved ? 'primary' : 'outline'}
              size="sm"
              onPress={() => toggleSaved(scheme.id)}
              style={styles.flexBtn}
            />
            <Button
              title={inCompare ? 'Selected' : 'Compare'}
              icon={inCompare ? 'checkmark-circle' : 'git-compare-outline'}
              variant={inCompare ? 'primary' : 'outline'}
              size="sm"
              onPress={handleToggleCompare}
              style={styles.flexBtn}
            />
            <Pressable
              onPress={handleShare}
              accessibilityLabel="Share scheme"
              style={[
                styles.shareBtn,
                {
                  backgroundColor: colors.creamDeep,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
              <Ionicons name="share-outline" size={18} color={colors.primary} />
            </Pressable>
          </View>
        </Card>

        {/* 1. Benefits */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="gift-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text }]}>
              Benefits
            </Text>
          </View>
          {scheme.benefits.map((benefit, index) => (
            <View key={index} style={[styles.bulletRow, { marginBottom: spacing.xs + 4 }]}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={[typography.textVariants.body, { color: colors.textSecondary, flex: 1 }]}>
                {benefit}
              </Text>
            </View>
          ))}
        </Card>

        {/* 2. Eligibility */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              Eligibility
            </Text>
            <StatusBadge label={`${elig.score}% match`} tone={eligBadge.tone} />
          </View>

          {scheme.eligibilitySummary?.length > 0 ? (
            <View style={{ marginBottom: spacing.sm }}>
              {scheme.eligibilitySummary.map((line, i) => (
                <View key={`es-${i}`} style={[styles.bulletRow, { marginBottom: spacing.xs + 2 }]}>
                  <Ionicons name="ellipse" size={6} color={colors.primary} style={{ marginTop: 7 }} />
                  <Text style={[typography.textVariants.body, { color: colors.text, flex: 1 }]}>
                    {line}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          <View
            style={[
              styles.matchBox,
              {
                backgroundColor: colors.creamSoft,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.sm + 2,
                marginBottom: spacing.sm + 2,
              },
            ]}
          >
            <Text
              style={[
                typography.textVariants.caption,
                { color: colors.textMuted, fontWeight: typography.weights.bold, marginBottom: 6 },
              ]}
            >
              YOUR PROFILE CHECK
            </Text>
            {elig.reasons.map((r, i) => (
              <View key={i} style={[styles.bulletRow, { marginBottom: 4 }]}>
                <Ionicons
                  name={r.ok ? 'checkmark-circle-outline' : 'alert-circle-outline'}
                  size={16}
                  color={r.ok ? colors.success : colors.warning}
                />
                <Text style={[typography.textVariants.caption, { color: colors.textSecondary, flex: 1 }]}>
                  {r.text}
                </Text>
              </View>
            ))}
            {elig.missingFields.length > 0 ? (
              <Text
                style={[
                  typography.textVariants.caption,
                  { color: colors.warning, fontWeight: typography.weights.semibold, marginTop: 4 },
                ]}
              >
                Missing profile info: {elig.missingFields.join(', ')}
              </Text>
            ) : null}
          </View>

          <Button
            title="Check My Eligibility"
            icon="shield-checkmark-outline"
            variant="cream"
            size="sm"
            onPress={() => navigation.navigate(ROUTES.ELIGIBILITY, { schemeId: scheme.id })}
            fullWidth
          />
        </Card>

        {/* 3. Required Documents */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="document-text-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              Required Documents
            </Text>
            <StatusBadge
              label={`${docsReadyCount}/${totalDocs} ready`}
              tone={docsReadyCount === totalDocs && totalDocs > 0 ? 'success' : 'neutral'}
            />
          </View>

          {scheme.requiredDocuments.map((doc, idx) => {
            const docStatus = getDocumentStatus(progress, doc.id);
            const checked = docStatus === DOC_STATUS.PREPARED;
            const isNA = docStatus === DOC_STATUS.NOT_APPLICABLE;
            return (
              <View
                key={doc.id}
                style={[
                  styles.docRow,
                  idx < scheme.requiredDocuments.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={
                    checked
                      ? 'checkbox'
                      : isNA
                        ? 'remove-circle-outline'
                        : 'document-text-outline'
                  }
                  size={18}
                  color={
                    checked ? colors.success : isNA ? colors.textMuted : colors.primary
                  }
                  style={{ marginTop: 2 }}
                />
                <View style={styles.docBody}>
                  <View style={styles.docTitleRow}>
                    <Text
                      style={[
                        typography.textVariants.bodyStrong,
                        { color: isNA ? colors.textMuted : colors.text, flex: 1 },
                      ]}
                    >
                      {doc.label}
                    </Text>
                    <StatusBadge
                      label={
                        checked
                          ? 'Prepared'
                          : isNA
                            ? 'N/A'
                            : doc.required
                              ? 'Pending'
                              : 'Optional'
                      }
                      tone={
                        checked
                          ? 'success'
                          : isNA
                            ? 'neutral'
                            : doc.required
                              ? 'warning'
                              : 'neutral'
                      }
                    />
                  </View>
                  <Text
                    style={[
                      typography.textVariants.caption,
                      { color: colors.textSecondary, marginTop: 2 },
                    ]}
                  >
                    {doc.notes}
                  </Text>
                </View>
              </View>
            );
          })}
        </Card>

        {/* 4. Application Steps */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="list-circle-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              Application Steps
            </Text>
            <StatusBadge
              label={`${stepsDoneCount}/${totalSteps} done`}
              tone={stepsDoneCount === totalSteps && totalSteps > 0 ? 'success' : 'neutral'}
            />
          </View>

          {scheme.applicationSteps.map((step, idx) => {
            const done = progress.completedSteps.includes(step.step);
            return (
              <View
                key={step.step}
                style={[
                  styles.stepRow,
                  idx < totalSteps - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.stepCircle,
                    {
                      backgroundColor: done ? colors.primary : colors.primaryLight,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  {done ? (
                    <Ionicons name="checkmark" size={14} color={colors.white} />
                  ) : (
                    <Text
                      style={{
                        fontSize: typography.sizes.xs,
                        fontWeight: typography.weights.bold,
                        color: colors.primary,
                      }}
                    >
                      {step.step}
                    </Text>
                  )}
                </View>
                <View style={styles.docBody}>
                  <View style={styles.docTitleRow}>
                    <Text
                      style={[
                        typography.textVariants.bodyStrong,
                        { color: colors.text, flex: 1 },
                      ]}
                    >
                      {step.title}
                    </Text>
                    <StatusBadge label={step.channel} tone="neutral" />
                  </View>
                  <Text
                    style={[
                      typography.textVariants.caption,
                      { color: colors.textSecondary, marginTop: 2 },
                    ]}
                  >
                    {step.description}
                  </Text>
                </View>
              </View>
            );
          })}

          <Button
            title="Open Interactive Application Guide"
            icon="list-circle-outline"
            onPress={() => navigation.navigate(ROUTES.APPLICATION_GUIDE, { schemeId: scheme.id })}
            fullWidth
            style={{ marginTop: spacing.sm + 2 }}
          />
        </Card>

        {/* 5. Official References */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="globe-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text }]}>
              Official References
            </Text>
          </View>

          <View style={styles.refGrid}>
            <View style={styles.refItem}>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Implementing Agency
              </Text>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                {scheme.ministry || 'Government Agriculture Department'}
              </Text>
            </View>
            <View style={styles.refItem}>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Coverage
              </Text>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                {scheme.states.join(', ')}
              </Text>
            </View>
            <View style={styles.refItem}>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Deadline / Window
              </Text>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                {scheme.deadline}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleOpenOfficial}
            style={[
              styles.linkRow,
              {
                backgroundColor: colors.creamSoft,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.sm + 4,
                marginTop: spacing.sm,
              },
            ]}
          >
            <Ionicons name="link-outline" size={18} color={colors.primary} />
            <Text
              style={[
                typography.textVariants.bodyStrong,
                { color: colors.primary, flex: 1 },
              ]}
              numberOfLines={1}
            >
              {scheme.officialUrl}
            </Text>
            <Ionicons name="open-outline" size={16} color={colors.primary} />
          </Pressable>

          <Button
            title="Open Official Portal"
            icon="open-outline"
            variant="outline"
            onPress={handleOpenOfficial}
            fullWidth
            style={{ marginTop: spacing.sm + 2 }}
          />
        </Card>

        {/* 6. Verification Status */}
        <Card
          variant="cream"
          style={{
            backgroundColor: colors.secondaryLight,
            borderColor: colors.borderStrong,
          }}
        >
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="information-circle-outline" size={18} color={colors.secondary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              Verification Status
            </Text>
            <StatusBadge
              label={scheme.isSampleData ? 'Sample / Unverified' : 'Verified'}
              tone={scheme.isSampleData ? 'warning' : 'success'}
            />
          </View>

          <View style={styles.verifyMetaRow}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Verification / Review Date
              </Text>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                {formatDate(scheme.verificationDate || scheme.lastUpdated)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Dataset Version
              </Text>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                {SCHEMES_DATASET_META.version}
              </Text>
            </View>
          </View>

          <View style={[styles.verifyMetaRow, { marginTop: spacing.xs + 4 }]}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Data Source
              </Text>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                {catalogSource === DATA_SOURCE.CACHED ? 'Cached Offline Snapshot' : 'Bundled App Dataset'}
              </Text>
            </View>
            {catalogSource === DATA_SOURCE.CACHED && catalogCachedAt ? (
              <View style={{ flex: 1 }}>
                <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                  Cached Locally
                </Text>
                <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                  {formatRelativeTime(catalogCachedAt)}
                </Text>
              </View>
            ) : null}
          </View>

          <Text
            style={[
              typography.textVariants.caption,
              { color: colors.textSecondary, lineHeight: 18, marginTop: spacing.sm },
            ]}
          >
            {SCHEMES_DATASET_META.notice}
          </Text>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  highlightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexBtn: {
    flex: 1,
  },
  shareBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  matchBox: {
    borderWidth: 1,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 10,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 10,
  },
  stepCircle: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  docBody: {
    flex: 1,
  },
  docTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    flexWrap: 'wrap',
  },
  refGrid: {
    gap: 10,
  },
  refItem: {
    gap: 2,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
  },
  verifyMetaRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
