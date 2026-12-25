import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Button,
  Card,
  EmptyState,
  FilterChips,
  Input,
  ScreenContainer,
  StatusBadge,
} from '../components';
import { ROUTES } from '../constants';
import { CROP_OPTIONS, FARMER_CATEGORIES, INDIAN_STATES, IRRIGATION_TYPES } from '../data';
import { useEligibility, useHistory, useProfile, useSchemes, useTheme } from '../hooks';
import { ELIGIBILITY_DISCLAIMER, getEligibilityMeta, getSchemeById } from '../services';

const CHECK_ICON = {
  pass: { name: 'checkmark-circle', tone: 'success' },
  info: { name: 'information-circle', tone: 'info' },
  missing: { name: 'help-circle', tone: 'warning' },
  fail: { name: 'close-circle', tone: 'error' },
};

export function EligibilityScreen({ navigation, route }) {
  const initialSchemeId = route.params?.schemeId || null;
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { profile, updateProfile } = useProfile();
  const { schemes } = useSchemes();
  const { addHistoryEntry } = useHistory();

  const [selectedSchemeId, setSelectedSchemeId] = useState(initialSchemeId);
  const [statusFilter, setStatusFilter] = useState('all');
  const [hasChecked, setHasChecked] = useState(false);

  const [draft, setDraft] = useState({
    state: profile.state || 'Tamil Nadu',
    landAcres: profile.landAcres ? String(profile.landAcres) : '',
    farmerCategory: profile.farmerCategory || 'small',
    primaryCrops: Array.isArray(profile.primaryCrops) ? profile.primaryCrops : [],
    irrigationType: profile.irrigationType || 'borewell',
    annualIncome: profile.annualIncome ? String(profile.annualIncome) : '',
  });

  const { evaluations, summary } = useEligibility(draft);

  const targetScheme = useMemo(
    () => (selectedSchemeId ? getSchemeById(schemes, selectedSchemeId) : null),
    [schemes, selectedSchemeId]
  );

  const visibleEvaluations = useMemo(() => {
    if (targetScheme) {
      return evaluations.filter((e) => e.scheme.id === targetScheme.id);
    }
    if (statusFilter === 'all') return evaluations;
    return evaluations.filter((e) => e.result.status === statusFilter);
  }, [evaluations, targetScheme, statusFilter]);

  const filterOptions = useMemo(
    () => [
      { id: 'all', label: 'All', count: evaluations.length },
      { id: 'eligible', label: 'Potential', count: summary.eligible },
      { id: 'partial', label: 'More Info', count: summary.partial },
      { id: 'not_eligible', label: 'Low Match', count: summary.notEligible },
    ],
    [evaluations.length, summary]
  );

  const toggleCrop = (crop) => {
    setDraft((prev) => ({
      ...prev,
      primaryCrops: prev.primaryCrops.includes(crop)
        ? prev.primaryCrops.filter((c) => c !== crop)
        : [...prev.primaryCrops, crop],
    }));
  };

  const handleRunCheck = () => {
    const parsedLand = draft.landAcres.trim();
    const parsedIncome = draft.annualIncome.trim();

    if (parsedLand && Number.isNaN(Number(parsedLand))) {
      Alert.alert('Invalid land size', 'Please enter a valid number of acres (e.g. 2.5).');
      return;
    }
    if (parsedIncome && Number.isNaN(Number(parsedIncome))) {
      Alert.alert('Invalid annual income', 'Please enter a valid number in rupees.');
      return;
    }

    updateProfile({
      state: draft.state,
      landAcres: parsedLand,
      farmerCategory: draft.farmerCategory,
      primaryCrops: draft.primaryCrops,
      irrigationType: draft.irrigationType,
      annualIncome: parsedIncome,
    });
    setHasChecked(true);

    addHistoryEntry({
      type: 'eligibility',
      schemeIds: targetScheme ? [targetScheme.id] : [],
      summary: targetScheme
        ? `Potential eligibility check: ${targetScheme.shortTitle}`
        : `Potential eligibility: ${summary.eligible} likely matches`,
    });
  };

  const toneColor = (tone) => {
    if (tone === 'success') return colors.success;
    if (tone === 'warning') return colors.warning;
    if (tone === 'error') return colors.error;
    return colors.info;
  };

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
        {/* Non-Guarantee Notice */}
        <Card
          variant="cream"
          padding="sm"
          style={{
            backgroundColor: colors.secondaryLight,
            borderColor: colors.borderStrong,
            marginBottom: spacing.md,
          }}
        >
          <View style={styles.noticeRow}>
            <Ionicons name="shield-outline" size={18} color={colors.secondary} />
            <Text style={[typography.textVariants.caption, { color: colors.text, flex: 1, lineHeight: 18 }]}>
              {ELIGIBILITY_DISCLAIMER}
            </Text>
          </View>
        </Card>

        {/* Focused Scheme Banner */}
        {targetScheme ? (
          <Card variant="cream" padding="sm" style={{ marginBottom: spacing.md }}>
            <View style={styles.focusRow}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                  Checking rules for
                </Text>
                <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                  {targetScheme.title}
                </Text>
              </View>
              <Button
                title="All Schemes"
                variant="outline"
                size="sm"
                onPress={() => setSelectedSchemeId(null)}
              />
            </View>
          </Card>
        ) : null}

        {/* Input Form */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <Text style={[typography.textVariants.heading, { color: colors.text }]}>
            Your Farm Profile
          </Text>
          <Text
            style={[
              typography.textVariants.caption,
              { color: colors.textSecondary, marginTop: 2, marginBottom: spacing.sm },
            ]}
          >
            Used locally to compare against each scheme’s sample rules.
          </Text>

          <Text style={[typography.textVariants.label, { color: colors.text, marginTop: spacing.xs }]}>
            State
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.xs + 2, paddingVertical: spacing.xs + 2 }}
          >
            {INDIAN_STATES.map((st) => {
              const active = draft.state === st;
              return (
                <Pressable
                  key={st}
                  onPress={() => setDraft((p) => ({ ...p, state: st }))}
                  style={{
                    paddingHorizontal: spacing.sm + 4,
                    paddingVertical: 7,
                    borderRadius: radius.full,
                    backgroundColor: active ? colors.primary : colors.creamDeep,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  <Text
                    style={{
                      fontSize: typography.sizes.xs,
                      fontWeight: typography.weights.semibold,
                      color: active ? colors.textOnPrimary : colors.textSecondary,
                    }}
                  >
                    {st}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={[styles.inputRow, { marginTop: spacing.sm }]}>
            <Input
              label="Land Size (acres)"
              value={draft.landAcres}
              onChangeText={(val) => setDraft((p) => ({ ...p, landAcres: val }))}
              placeholder="e.g. 3.5"
              keyboardType="decimal-pad"
              surface="cream"
              style={{ flex: 1 }}
            />
            <Input
              label="Annual Income (₹)"
              value={draft.annualIncome}
              onChangeText={(val) => setDraft((p) => ({ ...p, annualIncome: val }))}
              placeholder="e.g. 250000"
              keyboardType="numeric"
              surface="cream"
              helperText="Optional — stays on device"
              style={{ flex: 1 }}
            />
          </View>

          <Text
            style={[
              typography.textVariants.label,
              { color: colors.text, marginTop: spacing.md, marginBottom: spacing.xs },
            ]}
          >
            Farmer Category
          </Text>
          <View style={styles.wrapRow}>
            {FARMER_CATEGORIES.map((cat) => {
              const active = draft.farmerCategory === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setDraft((p) => ({ ...p, farmerCategory: cat.id }))}
                  style={{
                    paddingHorizontal: spacing.sm + 4,
                    paddingVertical: 7,
                    borderRadius: radius.full,
                    backgroundColor: active ? colors.primary : colors.creamDeep,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  <Text
                    style={{
                      fontSize: typography.sizes.xs,
                      fontWeight: typography.weights.semibold,
                      color: active ? colors.textOnPrimary : colors.textSecondary,
                    }}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text
            style={[
              typography.textVariants.label,
              { color: colors.text, marginTop: spacing.md, marginBottom: spacing.xs },
            ]}
          >
            Irrigation Type
          </Text>
          <View style={styles.wrapRow}>
            {IRRIGATION_TYPES.map((item) => {
              const active = draft.irrigationType === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setDraft((p) => ({ ...p, irrigationType: item.id }))}
                  style={{
                    paddingHorizontal: spacing.sm + 4,
                    paddingVertical: 7,
                    borderRadius: radius.full,
                    backgroundColor: active ? colors.primary : colors.creamDeep,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  <Text
                    style={{
                      fontSize: typography.sizes.xs,
                      fontWeight: typography.weights.semibold,
                      color: active ? colors.textOnPrimary : colors.textSecondary,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text
            style={[
              typography.textVariants.label,
              { color: colors.text, marginTop: spacing.md, marginBottom: spacing.xs },
            ]}
          >
            Primary Crops
          </Text>
          <View style={styles.wrapRow}>
            {CROP_OPTIONS.map((crop) => {
              const active = draft.primaryCrops.includes(crop);
              return (
                <Pressable
                  key={crop}
                  onPress={() => toggleCrop(crop)}
                  style={{
                    paddingHorizontal: spacing.sm + 4,
                    paddingVertical: 7,
                    borderRadius: radius.full,
                    backgroundColor: active ? colors.primaryLight : colors.creamDeep,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  <Text
                    style={{
                      fontSize: typography.sizes.xs,
                      fontWeight: typography.weights.semibold,
                      color: active ? colors.primary : colors.textSecondary,
                    }}
                  >
                    {crop}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Button
            title={hasChecked ? 'Save & Re-check Potential Eligibility' : 'Check Potential Eligibility'}
            icon="checkmark-done-outline"
            onPress={handleRunCheck}
            fullWidth
            style={{ marginTop: spacing.lg }}
          />
        </Card>

        {/* Results Filter Bar */}
        {!targetScheme ? (
          <View style={{ marginBottom: spacing.sm }}>
            <FilterChips
              options={filterOptions}
              selectedId={statusFilter}
              onSelect={setStatusFilter}
            />
          </View>
        ) : null}

        {/* Results Breakdown Cards */}
        {visibleEvaluations.length === 0 ? (
          <EmptyState
            icon="filter-outline"
            title="No schemes in this group"
            message="Update your farm details above or switch back to All results."
            actionLabel="Show All"
            onAction={() => setStatusFilter('all')}
          />
        ) : (
          visibleEvaluations.map(({ scheme, result }) => {
            const meta = getEligibilityMeta(result.status);
            return (
              <Card
                key={scheme.id}
                variant="elevated"
                style={{ marginBottom: spacing.md }}
              >
                <View style={styles.resultTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.textVariants.subheading, { color: colors.text }]}>
                      {scheme.title}
                    </Text>
                    <Text
                      style={[
                        typography.textVariants.caption,
                        { color: colors.textSecondary, marginTop: 2 },
                      ]}
                    >
                      {scheme.amountHighlight} ·{' '}
                      {scheme.level === 'central' ? 'Central Govt' : scheme.states[0]}
                    </Text>
                  </View>
                  <StatusBadge label={meta.label} tone={meta.tone} />
                </View>

                <View
                  style={[
                    styles.scoreStrip,
                    {
                      backgroundColor: colors.creamSoft,
                      borderColor: colors.border,
                      borderRadius: radius.sm,
                    },
                  ]}
                >
                  <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                    Rule check score: {result.score}% ({result.checksPassed}/{result.checksTotal || 1} matched)
                  </Text>
                  <StatusBadge label="Estimate Only" tone="neutral" />
                </View>

                <View style={{ marginTop: spacing.sm, gap: 6 }}>
                  {result.checks.map((chk, idx) => {
                    const iconCfg = CHECK_ICON[chk.status] || CHECK_ICON.info;
                    return (
                      <View key={`${chk.rule}-${idx}`} style={styles.checkRow}>
                        <Ionicons
                          name={iconCfg.name}
                          size={16}
                          color={toneColor(iconCfg.tone)}
                          style={{ marginTop: 2 }}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={[typography.textVariants.caption, { color: colors.text, fontWeight: typography.weights.semibold }]}>
                            {chk.label}
                          </Text>
                          <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                            {chk.detail}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>

                {result.missingFields.length > 0 ? (
                  <Text
                    style={[
                      typography.textVariants.caption,
                      { color: colors.warning, fontWeight: typography.weights.semibold, marginTop: spacing.sm },
                    ]}
                  >
                    To refine this estimate, fill: {result.missingFields.join(', ')}
                  </Text>
                ) : null}

                <View style={[styles.cardActions, { marginTop: spacing.sm + 4 }]}>
                  <Button
                    title="Scheme Details"
                    variant="outline"
                    size="sm"
                    onPress={() =>
                      navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: scheme.id })
                    }
                    style={{ flex: 1 }}
                  />
                  <Button
                    title="Apply Guide"
                    variant="cream"
                    size="sm"
                    onPress={() =>
                      navigation.navigate(ROUTES.APPLICATION_GUIDE, { schemeId: scheme.id })
                    }
                    style={{ flex: 1 }}
                  />
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  focusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  resultTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  scoreStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 10,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
});
