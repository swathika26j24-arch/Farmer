import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, PrimaryButton, ScreenContainer } from '../components';
import { ROUTES } from '../constants';
import { useCompare, useEligibility, useHistory, useSchemes, useSettings } from '../hooks';
import { radius, spacing, typography } from '../theme';

const ELIG_LABEL = {
  eligible: 'Eligible',
  partial: 'Check info',
  not_eligible: 'Not a match',
};

export function CompareScreen({ navigation, route }) {
  const { themeColors } = useSettings();
  const { schemes } = useSchemes();
  const { compareSchemes, removeCompare, clearCompare } = useCompare();
  const { checkSingle } = useEligibility();
  const { addHistoryEntry } = useHistory();
  const [highlightDiff, setHighlightDiff] = useState(true);

  const selectedSchemes = useMemo(() => {
    const paramIds = route.params?.schemeIds;
    if (Array.isArray(paramIds) && paramIds.length > 0 && compareSchemes.length === 0) {
      return paramIds.map((id) => schemes.find((s) => s.id === id)).filter(Boolean);
    }
    return compareSchemes;
  }, [route.params?.schemeIds, compareSchemes, schemes]);

  useEffect(() => {
    if (selectedSchemes.length >= 2) {
      addHistoryEntry({
        type: 'compare',
        schemeIds: selectedSchemes.map((s) => s.id),
        summary: `Compared ${selectedSchemes.map((s) => s.shortTitle).join(' vs ')}`,
      });
    }
  }, [selectedSchemes.map((s) => s.id).join(','), addHistoryEntry]);

  if (selectedSchemes.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="git-compare-outline"
          title="No schemes selected"
          message="Select 2 or 3 schemes from the Schemes or Saved tab to compare benefits, eligibility, and documents side by side."
          actionLabel="Browse Schemes"
          onAction={() => navigation.navigate(ROUTES.MAIN_TABS, { screen: ROUTES.SCHEMES })}
        />
      </ScreenContainer>
    );
  }

  const rows = [
    {
      label: 'Benefit',
      values: selectedSchemes.map((s) => s.amountHighlight),
    },
    {
      label: 'Level',
      values: selectedSchemes.map((s) =>
        s.level === 'central' ? 'Central' : `State (${s.states[0]})`
      ),
    },
    {
      label: 'Category',
      values: selectedSchemes.map((s) => s.category.charAt(0).toUpperCase() + s.category.slice(1)),
    },
    {
      label: 'Eligibility',
      values: selectedSchemes.map((s) => ELIG_LABEL[checkSingle(s).status]),
    },
    {
      label: 'Documents',
      values: selectedSchemes.map((s) => `${s.requiredDocuments.length} required`),
    },
    {
      label: 'Steps',
      values: selectedSchemes.map((s) => `${s.applicationSteps.length} steps`),
    },
    {
      label: 'Deadline',
      values: selectedSchemes.map((s) => s.deadline),
    },
  ];

  return (
    <ScreenContainer padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.toggleBar,
            { backgroundColor: themeColors.surface, borderColor: themeColors.border },
          ]}
        >
          <Text style={[styles.toggleLabel, { color: themeColors.text }]}>
            Highlight differences
          </Text>
          <Switch
            value={highlightDiff}
            onValueChange={setHighlightDiff}
            trackColor={{ false: themeColors.border, true: themeColors.primaryMid }}
            thumbColor={themeColors.white}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View
            style={[
              styles.table,
              { backgroundColor: themeColors.surface, borderColor: themeColors.border },
            ]}
          >
            <View style={[styles.row, { borderBottomColor: themeColors.border }]}>
              <View style={[styles.labelCell, { backgroundColor: themeColors.surfaceMuted }]}>
                <Text style={[styles.headerText, { color: themeColors.textSecondary }]}>Field</Text>
              </View>
              {selectedSchemes.map((scheme) => (
                <View key={scheme.id} style={[styles.valueCell, styles.headerCell]}>
                  <View style={styles.colHeaderTop}>
                    <Text
                      style={[styles.colTitle, { color: themeColors.text }]}
                      numberOfLines={2}
                    >
                      {scheme.shortTitle}
                    </Text>
                    <Pressable onPress={() => removeCompare(scheme.id)} hitSlop={8}>
                      <Ionicons name="close-circle" size={18} color={themeColors.textMuted} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>

            {rows.map((row) => {
              const isDifferent = new Set(row.values).size > 1;
              return (
                <View
                  key={row.label}
                  style={[
                    styles.row,
                    {
                      borderBottomColor: themeColors.border,
                      backgroundColor:
                        highlightDiff && isDifferent
                          ? themeColors.secondaryLight
                          : themeColors.surface,
                    },
                  ]}
                >
                  <View style={[styles.labelCell, { backgroundColor: themeColors.surfaceMuted }]}>
                    <Text style={[styles.fieldLabel, { color: themeColors.text }]}>{row.label}</Text>
                  </View>
                  {row.values.map((val, idx) => (
                    <View key={idx} style={styles.valueCell}>
                      <Text style={[styles.cellText, { color: themeColors.textSecondary }]}>
                        {val}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            })}

            <View style={styles.row}>
              <View style={[styles.labelCell, { backgroundColor: themeColors.surfaceMuted }]}>
                <Text style={[styles.fieldLabel, { color: themeColors.text }]}>Action</Text>
              </View>
              {selectedSchemes.map((scheme) => (
                <View key={scheme.id} style={styles.valueCell}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate(ROUTES.APPLICATION_GUIDE, { schemeId: scheme.id })
                    }
                    style={[styles.openBtn, { backgroundColor: themeColors.primaryLight }]}
                  >
                    <Text style={[styles.openBtnText, { color: themeColors.primary }]}>
                      Apply Guide
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: scheme.id })
                    }
                    style={styles.detailLink}
                  >
                    <Text style={[styles.detailLinkText, { color: themeColors.textSecondary }]}>
                      View Details
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footerActions}>
          <PrimaryButton
            title="Clear Compare List"
            variant="outline"
            icon="trash-outline"
            onPress={clearCompare}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  toggleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  toggleLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  table: {
    borderWidth: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  labelCell: {
    width: 108,
    padding: spacing.sm + 2,
    justifyContent: 'center',
  },
  valueCell: {
    width: 148,
    padding: spacing.sm + 2,
    justifyContent: 'center',
  },
  headerCell: {
    justifyContent: 'flex-start',
  },
  colHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 4,
  },
  headerText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    textTransform: 'uppercase',
  },
  colTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    flex: 1,
  },
  fieldLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  cellText: {
    fontSize: typography.sizes.xs,
    lineHeight: 18,
  },
  openBtn: {
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    alignItems: 'center',
    marginBottom: 6,
  },
  openBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  detailLink: {
    alignItems: 'center',
  },
  detailLinkText: {
    fontSize: typography.sizes.xs,
    textDecorationLine: 'underline',
  },
  footerActions: {
    marginTop: spacing.md,
  },
});
