import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton, SchemeCard, ScreenContainer, StatusBadge } from '../components';
import { ROUTES } from '../constants';
import { CROP_OPTIONS, FARMER_CATEGORIES, INDIAN_STATES, IRRIGATION_TYPES } from '../data';
import { useCompare, useEligibility, useHistory, useProfile, useSavedSchemes, useSchemes, useSettings } from '../hooks';
import { getSchemeById } from '../services';
import { radius, spacing, typography } from '../theme';

export function EligibilityScreen({ navigation, route }) {
  const targetSchemeId = route.params?.schemeId;
  const { themeColors } = useSettings();
  const { profile, updateProfile } = useProfile();
  const { schemes } = useSchemes();
  const { isSaved, toggleSaved } = useSavedSchemes();
  const { compareIds, toggleCompare } = useCompare();
  const { addHistoryEntry } = useHistory();

  const [draft, setDraft] = useState({
    state: profile.state || 'Tamil Nadu',
    landAcres: profile.landAcres ? String(profile.landAcres) : '',
    farmerCategory: profile.farmerCategory || 'small',
    primaryCrops: Array.isArray(profile.primaryCrops) ? profile.primaryCrops : [],
    irrigationType: profile.irrigationType || 'borewell',
    annualIncome: profile.annualIncome ? String(profile.annualIncome) : '',
  });
  const [hasChecked, setHasChecked] = useState(false);

  const { evaluations, summary } = useEligibility(draft);

  const targetScheme = useMemo(
    () => (targetSchemeId ? getSchemeById(schemes, targetSchemeId) : null),
    [schemes, targetSchemeId]
  );

  const visibleEvaluations = useMemo(() => {
    if (targetScheme) {
      return evaluations.filter((e) => e.scheme.id === targetScheme.id);
    }
    return evaluations;
  }, [evaluations, targetScheme]);

  const toggleCrop = (crop) => {
    setDraft((prev) => ({
      ...prev,
      primaryCrops: prev.primaryCrops.includes(crop)
        ? prev.primaryCrops.filter((c) => c !== crop)
        : [...prev.primaryCrops, crop],
    }));
  };

  const handleRunCheck = () => {
    updateProfile({
      state: draft.state,
      landAcres: draft.landAcres,
      farmerCategory: draft.farmerCategory,
      primaryCrops: draft.primaryCrops,
      irrigationType: draft.irrigationType,
      annualIncome: draft.annualIncome,
    });
    setHasChecked(true);
    addHistoryEntry({
      type: 'eligibility',
      schemeIds: targetScheme ? [targetScheme.id] : [],
      summary: targetScheme
        ? `Checked eligibility for ${targetScheme.shortTitle}`
        : `Eligibility check: ${summary.eligible} likely eligible`,
    });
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
          <Text style={[styles.heading, { color: themeColors.text }]}>
            {targetScheme ? `Check: ${targetScheme.shortTitle}` : 'Quick Eligibility Checker'}
          </Text>
          <Text style={[styles.sub, { color: themeColors.textSecondary }]}>
            Details are saved locally to your Profile so you do not have to re-enter them.
          </Text>

          <Text style={[styles.label, { color: themeColors.text }]}>State</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
            {INDIAN_STATES.map((st) => {
              const active = draft.state === st;
              return (
                <Pressable
                  key={st}
                  onPress={() => setDraft((p) => ({ ...p, state: st }))}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? themeColors.primary : themeColors.surfaceMuted,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? themeColors.white : themeColors.textSecondary },
                    ]}
                  >
                    {st}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.inputRow}>
            <View style={styles.inputCol}>
              <Text style={[styles.label, { color: themeColors.text }]}>Land Size (acres)</Text>
              <TextInput
                value={draft.landAcres}
                onChangeText={(val) => setDraft((p) => ({ ...p, landAcres: val }))}
                placeholder="e.g. 3.5"
                placeholderTextColor={themeColors.textMuted}
                keyboardType="decimal-pad"
                style={[
                  styles.input,
                  {
                    backgroundColor: themeColors.background,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
              />
            </View>
            <View style={styles.inputCol}>
              <Text style={[styles.label, { color: themeColors.text }]}>Annual Income (₹)</Text>
              <TextInput
                value={draft.annualIncome}
                onChangeText={(val) => setDraft((p) => ({ ...p, annualIncome: val }))}
                placeholder="e.g. 250000"
                placeholderTextColor={themeColors.textMuted}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    backgroundColor: themeColors.background,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
              />
            </View>
          </View>

          <Text style={[styles.label, { color: themeColors.text }]}>Farmer Category</Text>
          <View style={styles.wrapRow}>
            {FARMER_CATEGORIES.map((cat) => {
              const active = draft.farmerCategory === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setDraft((p) => ({ ...p, farmerCategory: cat.id }))}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? themeColors.primary : themeColors.surfaceMuted,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? themeColors.white : themeColors.textSecondary },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: themeColors.text }]}>Irrigation Type</Text>
          <View style={styles.wrapRow}>
            {IRRIGATION_TYPES.map((item) => {
              const active = draft.irrigationType === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setDraft((p) => ({ ...p, irrigationType: item.id }))}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? themeColors.primary : themeColors.surfaceMuted,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? themeColors.white : themeColors.textSecondary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: themeColors.text }]}>Primary Crops</Text>
          <View style={styles.wrapRow}>
            {CROP_OPTIONS.map((crop) => {
              const active = draft.primaryCrops.includes(crop);
              return (
                <Pressable
                  key={crop}
                  onPress={() => toggleCrop(crop)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? themeColors.primaryLight : themeColors.surfaceMuted,
                      borderColor: active ? themeColors.primary : 'transparent',
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: active ? themeColors.primary : themeColors.textSecondary },
                    ]}
                  >
                    {crop}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <PrimaryButton
            title={hasChecked ? 'Update & Re-check Eligibility' : 'Check My Eligibility'}
            icon="checkmark-done-outline"
            onPress={handleRunCheck}
            style={styles.submitBtn}
          />
        </View>

        <View style={styles.summaryRow}>
          <StatusBadge label={`Eligible: ${summary.eligible}`} tone="success" />
          <StatusBadge label={`Check info: ${summary.partial}`} tone="warning" />
          <StatusBadge label={`Low match: ${summary.notEligible}`} tone="error" />
        </View>

        {visibleEvaluations.map(({ scheme, result }) => (
          <View key={scheme.id} style={styles.resultBlock}>
            <SchemeCard
              scheme={scheme}
              isSaved={isSaved(scheme.id)}
              onToggleSave={() => toggleSaved(scheme.id)}
              inCompare={compareIds.includes(scheme.id)}
              onToggleCompare={() => toggleCompare(scheme.id)}
              eligibilityStatus={result.status}
              onPress={() => navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: scheme.id })}
            />
            <View
              style={[
                styles.reasonsBox,
                { backgroundColor: themeColors.surfaceMuted, borderColor: themeColors.border },
              ]}
            >
              {result.reasons.slice(0, 3).map((r, idx) => (
                <View key={idx} style={styles.reasonLine}>
                  <Ionicons
                    name={r.ok ? 'checkmark-circle' : 'alert-circle'}
                    size={14}
                    color={r.ok ? themeColors.success : themeColors.warning}
                  />
                  <Text style={[styles.reasonText, { color: themeColors.textSecondary }]}>
                    {r.text}
                  </Text>
                </View>
              ))}
              {result.missingFields.length > 0 ? (
                <Text style={[styles.missingText, { color: themeColors.warning }]}>
                  Missing: {result.missingFields.join(', ')}
                </Text>
              ) : null}
            </View>
          </View>
        ))}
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
  heading: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: 4,
  },
  sub: {
    fontSize: typography.sizes.xs,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  pillRow: {
    gap: spacing.xs + 2,
    paddingVertical: 2,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  pill: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  pillText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  inputCol: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    fontSize: typography.sizes.sm,
  },
  submitBtn: {
    marginTop: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
  },
  resultBlock: {
    marginBottom: spacing.sm,
  },
  reasonsBox: {
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
    padding: spacing.sm + 2,
    borderBottomLeftRadius: radius.md,
    borderBottomRightRadius: radius.md,
    borderWidth: 1,
    borderTopWidth: 0,
    gap: 4,
  },
  reasonLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reasonText: {
    fontSize: typography.sizes.xs,
    flex: 1,
  },
  missingText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    marginTop: 2,
  },
});
