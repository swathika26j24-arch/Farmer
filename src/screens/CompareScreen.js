import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, ScreenContainer, StatusBadge } from '../components';
import { ROUTES } from '../constants';
import { BENEFIT_TYPES } from '../data';
import { useCompare, useEligibility, useHistory, useSchemes, useTheme } from '../hooks';
import { getEligibilityMeta, hasFieldDifferences } from '../services';
import { formatDate } from '../utils';

export function CompareScreen({ navigation, route }) {
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { schemes } = useSchemes();
  const { compareSchemes, compareIds, maxCompare, toggleCompare, removeCompare, clearCompare } =
    useCompare();
  const { checkSingle } = useEligibility();
  const { addHistoryEntry } = useHistory();

  const [highlightDiff, setHighlightDiff] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);

  const selectedSchemes = useMemo(() => {
    const paramIds = route.params?.schemeIds;
    if (Array.isArray(paramIds) && paramIds.length > 0 && compareSchemes.length === 0) {
      return paramIds
        .slice(0, maxCompare)
        .map((id) => schemes.find((s) => s.id === id))
        .filter(Boolean);
    }
    return compareSchemes;
  }, [route.params?.schemeIds, compareSchemes, schemes, maxCompare]);

  const unselectedSchemes = useMemo(
    () => schemes.filter((s) => !selectedSchemes.some((sel) => sel.id === s.id)),
    [schemes, selectedSchemes]
  );

  useEffect(() => {
    if (selectedSchemes.length >= 2) {
      addHistoryEntry({
        type: 'compare',
        schemeIds: selectedSchemes.map((s) => s.id),
        summary: `Compared ${selectedSchemes.map((s) => s.shortTitle).join(' vs ')}`,
      });
    }
  }, [selectedSchemes.map((s) => s.id).join(','), addHistoryEntry]);

  const handleAddScheme = (schemeId) => {
    const res = toggleCompare(schemeId);
    if (res === 'full') {
      Alert.alert('Compare limit reached', `You can compare up to ${maxCompare} schemes at once.`);
    } else if (compareIds.length + 1 >= maxCompare) {
      setPickerOpen(false);
    }
  };

  if (selectedSchemes.length === 0) {
    return (
      <ScreenContainer padded={false}>
        <ScrollView
          contentContainerStyle={{
            padding: layout.screenPadding,
            flexGrow: 1,
            justifyContent: 'center',
          }}
        >
          <EmptyState
            icon="git-compare-outline"
            title="Compare up to 4 schemes"
            message="Select schemes from the directory, Saved tab, or tap below to add schemes side by side."
            actionLabel="Browse Schemes"
            onAction={() => navigation.navigate(ROUTES.MAIN_TABS, { screen: ROUTES.SCHEMES })}
          />

          <Card variant="elevated" style={{ marginTop: spacing.md }}>
            <Text
              style={[
                typography.textVariants.subheading,
                { color: colors.text, marginBottom: spacing.sm },
              ]}
            >
              Quick Add (up to {maxCompare})
            </Text>
            <View style={{ gap: spacing.xs + 2 }}>
              {schemes.slice(0, 5).map((scheme) => (
                <Pressable
                  key={scheme.id}
                  onPress={() => handleAddScheme(scheme.id)}
                  style={[
                    styles.quickAddRow,
                    {
                      backgroundColor: colors.creamSoft,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                      {scheme.shortTitle}
                    </Text>
                    <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                      {scheme.amountHighlight}
                    </Text>
                  </View>
                  <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
                </Pressable>
              ))}
            </View>
          </Card>
        </ScrollView>
      </ScreenContainer>
    );
  }

  const evaluations = selectedSchemes.map((s) => checkSingle(s));

  const comparisonSections = [
    {
      key: 'highlight',
      label: 'Benefit Highlight',
      diffKey: selectedSchemes.map((s) => s.amountHighlight),
      renderCell: (scheme) => (
        <Text
          style={[
            typography.textVariants.bodyStrong,
            { color: colors.primaryDark },
          ]}
        >
          {scheme.amountHighlight}
        </Text>
      ),
    },
    {
      key: 'benefitType',
      label: 'Benefit Type',
      diffKey: selectedSchemes.map((s) => s.benefitType || 'general'),
      renderCell: (scheme) => {
        const label =
          BENEFIT_TYPES.find((b) => b.id === scheme.benefitType)?.label || scheme.category;
        return <StatusBadge label={label} tone="info" />;
      },
    },
    {
      key: 'benefits',
      label: 'Key Benefits',
      diffKey: selectedSchemes.map((s) => s.benefits.join('|')),
      renderCell: (scheme) => (
        <View style={styles.cellList}>
          {scheme.benefits.slice(0, 3).map((b, i) => (
            <Text key={i} style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
              • {b}
            </Text>
          ))}
        </View>
      ),
    },
    {
      key: 'coverage',
      label: 'Coverage & Agency',
      diffKey: selectedSchemes.map((s) => `${s.level}-${s.states.join(',')}`),
      renderCell: (scheme) => (
        <View style={styles.cellList}>
          <Text style={[typography.textVariants.caption, { color: colors.text, fontWeight: typography.weights.semibold }]}>
            {scheme.level === 'central' ? 'Central Govt' : `State (${scheme.states.join(', ')})`}
          </Text>
          {scheme.ministry ? (
            <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
              {scheme.ministry}
            </Text>
          ) : null}
        </View>
      ),
    },
    {
      key: 'eligibility',
      label: 'Potential Eligibility',
      diffKey: evaluations.map((e) => `${e.status}-${e.score}`),
      renderCell: (_, idx) => {
        const elig = evaluations[idx];
        const meta = getEligibilityMeta(elig.status);
        return (
          <View style={styles.cellList}>
            <StatusBadge label={meta.shortLabel} tone={meta.tone} />
            <Text style={[typography.textVariants.caption, { color: colors.text, fontWeight: typography.weights.semibold }]}>
              {elig.score}% rule match
            </Text>
            {elig.missingFields.length > 0 ? (
              <Text style={[typography.textVariants.caption, { color: colors.warning }]}>
                Missing: {elig.missingFields.join(', ')}
              </Text>
            ) : (
              <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                Estimate only
              </Text>
            )}
          </View>
        );
      },
    },
    {
      key: 'documents',
      label: 'Required Documents',
      diffKey: selectedSchemes.map((s) => s.requiredDocuments.map((d) => d.label).join('|')),
      renderCell: (scheme) => {
        const reqCount = scheme.requiredDocuments.filter((d) => d.required).length;
        return (
          <View style={styles.cellList}>
            <Text style={[typography.textVariants.caption, { color: colors.text, fontWeight: typography.weights.semibold }]}>
              {reqCount} required / {scheme.requiredDocuments.length} total
            </Text>
            {scheme.requiredDocuments.map((doc) => (
              <Text key={doc.id} style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                • {doc.label}{doc.required ? '' : ' (opt.)'}
              </Text>
            ))}
          </View>
        );
      },
    },
    {
      key: 'procedures',
      label: 'Application Procedure',
      diffKey: selectedSchemes.map((s) => s.applicationSteps.map((st) => st.title).join('|')),
      renderCell: (scheme) => (
        <View style={styles.cellList}>
          <Text style={[typography.textVariants.caption, { color: colors.text, fontWeight: typography.weights.semibold }]}>
            {scheme.applicationSteps.length} steps
          </Text>
          {scheme.applicationSteps.map((step) => (
            <Text key={step.step} style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
              {step.step}. {step.title} ({step.channel})
            </Text>
          ))}
        </View>
      ),
    },
    {
      key: 'deadline',
      label: 'Deadline / Window',
      diffKey: selectedSchemes.map((s) => s.deadline),
      renderCell: (scheme) => (
        <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
          {scheme.deadline}
        </Text>
      ),
    },
    {
      key: 'verification',
      label: 'Verification Status',
      diffKey: selectedSchemes.map((s) => `${s.isSampleData}-${s.verificationDate}`),
      renderCell: (scheme) => (
        <View style={styles.cellList}>
          <StatusBadge
            label={scheme.isSampleData ? 'Sample Data' : 'Verified'}
            tone={scheme.isSampleData ? 'warning' : 'success'}
          />
          <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
            Reviewed {formatDate(scheme.verificationDate || scheme.lastUpdated)}
          </Text>
        </View>
      ),
    },
  ];

  const canAddMore = selectedSchemes.length < maxCompare && unselectedSchemes.length > 0;

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        contentContainerStyle={{
          padding: layout.screenPadding,
          paddingBottom: spacing.xxl,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Toolbar Card */}
        <Card variant="elevated" padding="sm" style={{ marginBottom: spacing.md }}>
          <View style={styles.toolbarRow}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                Comparing {selectedSchemes.length} of {maxCompare} schemes
              </Text>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Scroll sideways to view all columns
              </Text>
            </View>
            <View style={styles.switchWrap}>
              <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                Diff
              </Text>
              <Switch
                value={highlightDiff}
                onValueChange={setHighlightDiff}
                trackColor={{ false: colors.borderStrong, true: colors.primaryMid }}
                thumbColor={colors.white}
              />
            </View>
          </View>

          {canAddMore ? (
            <View style={{ marginTop: spacing.sm }}>
              <Button
                title={pickerOpen ? 'Hide Scheme Picker' : `+ Add Scheme (${maxCompare - selectedSchemes.length} slots left)`}
                variant="cream"
                size="sm"
                icon={pickerOpen ? 'chevron-up' : 'add-circle-outline'}
                onPress={() => setPickerOpen((v) => !v)}
                fullWidth
              />
            </View>
          ) : null}

          {pickerOpen && canAddMore ? (
            <View style={{ marginTop: spacing.sm, gap: 6 }}>
              {unselectedSchemes.map((scheme) => (
                <Pressable
                  key={scheme.id}
                  onPress={() => handleAddScheme(scheme.id)}
                  style={[
                    styles.quickAddRow,
                    {
                      backgroundColor: colors.creamSoft,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                      {scheme.shortTitle}
                    </Text>
                    <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                      {scheme.amountHighlight} · {scheme.level === 'central' ? 'Central' : scheme.states[0]}
                    </Text>
                  </View>
                  <Ionicons name="add-circle" size={22} color={colors.primary} />
                </Pressable>
              ))}
            </View>
          ) : null}
        </Card>

        {/* Side-by-Side Comparison Matrix */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View
            style={[
              styles.table,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
              },
            ]}
          >
            {/* Header Row */}
            <View
              style={[
                styles.row,
                { borderBottomColor: colors.borderStrong, backgroundColor: colors.primaryDark },
              ]}
            >
              <View style={[styles.labelCell, { backgroundColor: colors.primaryDark }]}>
                <Text style={[typography.textVariants.caption, { color: colors.cream, fontWeight: typography.weights.bold }]}>
                  COMPARE
                </Text>
              </View>
              {selectedSchemes.map((scheme) => (
                <View key={scheme.id} style={[styles.valueCell, styles.headerCell]}>
                  <View style={styles.colHeaderTop}>
                    <Text
                      style={[typography.textVariants.bodyStrong, { color: colors.white, flex: 1 }]}
                      numberOfLines={2}
                    >
                      {scheme.shortTitle}
                    </Text>
                    <Pressable
                      onPress={() => removeCompare(scheme.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${scheme.shortTitle} from comparison`}
                      hitSlop={8}
                    >
                      <Ionicons name="close-circle" size={18} color="rgba(250,246,236,0.85)" />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>

            {/* Matrix Rows */}
            {comparisonSections.map((section) => {
              const isDifferent = hasFieldDifferences(section.diffKey);
              const rowBg =
                highlightDiff && isDifferent ? colors.secondaryLight : colors.surface;
              return (
                <View
                  key={section.key}
                  style={[styles.row, { borderBottomColor: colors.border, backgroundColor: rowBg }]}
                >
                  <View
                    style={[
                      styles.labelCell,
                      { backgroundColor: colors.creamDeep, borderRightColor: colors.border },
                    ]}
                  >
                    <Text style={[typography.textVariants.label, { color: colors.text }]}>
                      {section.label}
                    </Text>
                  </View>
                  {selectedSchemes.map((scheme, idx) => (
                    <View
                      key={scheme.id}
                      style={[
                        styles.valueCell,
                        idx < selectedSchemes.length - 1 && {
                          borderRightWidth: StyleSheet.hairlineWidth,
                          borderRightColor: colors.border,
                        },
                      ]}
                    >
                      {section.renderCell(scheme, idx)}
                    </View>
                  ))}
                </View>
              );
            })}

            {/* Actions Row */}
            <View style={[styles.row, { backgroundColor: colors.creamSoft, borderBottomWidth: 0 }]}>
              <View style={[styles.labelCell, { backgroundColor: colors.creamDeep }]}>
                <Text style={[typography.textVariants.label, { color: colors.text }]}>Actions</Text>
              </View>
              {selectedSchemes.map((scheme, idx) => (
                <View
                  key={scheme.id}
                  style={[
                    styles.valueCell,
                    idx < selectedSchemes.length - 1 && {
                      borderRightWidth: StyleSheet.hairlineWidth,
                      borderRightColor: colors.border,
                    },
                  ]}
                >
                  <Button
                    title="Apply Guide"
                    size="sm"
                    onPress={() =>
                      navigation.navigate(ROUTES.APPLICATION_GUIDE, { schemeId: scheme.id })
                    }
                    style={{ marginBottom: 6 }}
                  />
                  <Button
                    title="Details"
                    variant="outline"
                    size="sm"
                    onPress={() =>
                      navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: scheme.id })
                    }
                  />
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        <Text
          style={[
            typography.textVariants.caption,
            { color: colors.textMuted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
          ]}
        >
          Eligibility matches are estimates based on sample criteria and do not guarantee government
          approval. Verify details on official portals.
        </Text>

        <View style={{ marginTop: spacing.md }}>
          <Button
            title="Clear Compare List"
            variant="outline"
            icon="trash-outline"
            onPress={clearCompare}
            fullWidth
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  switchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quickAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 8,
  },
  table: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  labelCell: {
    width: 112,
    padding: 12,
    justifyContent: 'flex-start',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: 'rgba(0,0,0,0.06)',
  },
  valueCell: {
    width: 176,
    padding: 12,
    justifyContent: 'flex-start',
  },
  headerCell: {
    justifyContent: 'center',
  },
  colHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 6,
  },
  cellList: {
    gap: 4,
  },
});
