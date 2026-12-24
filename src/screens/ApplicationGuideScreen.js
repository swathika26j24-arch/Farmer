import { useEffect } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Input, ScreenContainer, StatusBadge } from '../components';
import { ROUTES } from '../constants';
import { useHistory, useSchemes, useTheme } from '../hooks';
import { getSchemeById } from '../services';
import { formatRelativeTime } from '../utils';

export function ApplicationGuideScreen({ navigation, route }) {
  const { schemeId } = route.params || {};
  const { colors, layout, radius, spacing, typography } = useTheme();
  const {
    schemes,
    guideProgress,
    toggleDocumentCheck,
    toggleStepComplete,
    setGuideNote,
    resetGuideProgress,
  } = useSchemes();
  const { addHistoryEntry } = useHistory();

  const scheme = getSchemeById(schemes, schemeId);

  useEffect(() => {
    if (scheme) {
      addHistoryEntry({
        type: 'guide',
        schemeIds: [scheme.id],
        summary: `Opened guide for ${scheme.shortTitle}`,
      });
    }
  }, [scheme?.id, addHistoryEntry]);

  // Picker fallback when opened directly without a schemeId
  if (!scheme) {
    return (
      <ScreenContainer padded={false}>
        <ScrollView
          contentContainerStyle={{
            padding: layout.screenPadding,
            paddingBottom: spacing.xxl,
          }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[typography.textVariants.title, { color: colors.text }]}>
            Application Guides
          </Text>
          <Text
            style={[
              typography.textVariants.body,
              { color: colors.textSecondary, marginTop: 4, marginBottom: spacing.md },
            ]}
          >
            Choose a scheme below to track required documents and step-by-step progress offline.
          </Text>

          <View style={{ gap: spacing.sm }}>
            {schemes.map((item) => {
              const p = guideProgress[item.id] || {
                checkedDocumentIds: [],
                completedSteps: [],
              };
              const total = item.requiredDocuments.length + item.applicationSteps.length;
              const done = p.checkedDocumentIds.length + p.completedSteps.length;
              const pct = total === 0 ? 0 : Math.round((done / total) * 100);
              return (
                <Card
                  key={item.id}
                  variant="elevated"
                  padding="sm"
                  onPress={() =>
                    navigation.navigate(ROUTES.APPLICATION_GUIDE, { schemeId: item.id })
                  }
                >
                  <View style={styles.pickerRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.textVariants.subheading, { color: colors.text }]}>
                        {item.shortTitle}
                      </Text>
                      <Text
                        style={[
                          typography.textVariants.caption,
                          { color: colors.textSecondary, marginTop: 2 },
                        ]}
                      >
                        {done}/{total} completed
                      </Text>
                      <View
                        style={[
                          styles.trackSmall,
                          { backgroundColor: colors.creamDeep, borderRadius: radius.full },
                        ]}
                      >
                        <View
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            backgroundColor: colors.primary,
                            borderRadius: radius.full,
                          }}
                        />
                      </View>
                    </View>
                    <StatusBadge
                      label={`${pct}%`}
                      tone={pct === 100 ? 'success' : done > 0 ? 'primary' : 'neutral'}
                    />
                  </View>
                </Card>
              );
            })}
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  const progress = guideProgress[scheme.id] || {
    checkedDocumentIds: [],
    completedSteps: [],
    note: '',
    updatedAt: null,
  };

  const docsDone = progress.checkedDocumentIds.length;
  const docsTotal = scheme.requiredDocuments.length;
  const stepsDone = progress.completedSteps.length;
  const stepsTotal = scheme.applicationSteps.length;

  const totalItems = docsTotal + stepsTotal;
  const doneItems = docsDone + stepsDone;
  const pct = totalItems === 0 ? 0 : Math.round((doneItems / totalItems) * 100);

  const openPortal = async () => {
    try {
      const canOpen = await Linking.canOpenURL(scheme.officialUrl);
      if (canOpen) {
        await Linking.openURL(scheme.officialUrl);
      } else {
        Alert.alert('Portal URL', scheme.officialUrl);
      }
    } catch {
      Alert.alert('Unable to open portal', scheme.officialUrl);
    }
  };

  const confirmReset = () => {
    Alert.alert(
      'Reset checklist progress?',
      `This will clear all checked documents, completed steps, and notes saved for ${scheme.shortTitle}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => resetGuideProgress(scheme.id),
        },
      ]
    );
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
        {/* Hero Progress Card */}
        <Card variant="accent" padding="lg" style={{ marginBottom: spacing.md }}>
          <View style={styles.progressTop}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.textVariants.title, { color: colors.white }]}>
                {scheme.shortTitle} Guide
              </Text>
              <Text
                style={[
                  typography.textVariants.caption,
                  { color: 'rgba(250,246,236,0.85)', marginTop: 2 },
                ]}
              >
                {doneItems} of {totalItems} items checked
                {progress.updatedAt
                  ? ` · Saved ${formatRelativeTime(progress.updatedAt)}`
                  : ' · Saves automatically offline'}
              </Text>
            </View>
            <View
              style={[
                styles.pctPill,
                {
                  backgroundColor: pct === 100 ? colors.cream : 'rgba(250,246,236,0.18)',
                  borderRadius: radius.full,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: typography.sizes.sm,
                  fontWeight: typography.weights.bold,
                  color: pct === 100 ? colors.primaryDark : colors.white,
                }}
              >
                {pct}%
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.track,
              {
                backgroundColor: 'rgba(250,246,236,0.22)',
                borderRadius: radius.full,
                marginTop: spacing.md,
              },
            ]}
          >
            <View
              style={{
                width: `${pct}%`,
                height: '100%',
                backgroundColor: colors.cream,
                borderRadius: radius.full,
              }}
            />
          </View>

          <View style={[styles.subStats, { marginTop: spacing.md }]}>
            <View style={styles.subStatBox}>
              <Text style={[typography.textVariants.subheading, { color: colors.white }]}>
                {docsDone}/{docsTotal}
              </Text>
              <Text style={[typography.textVariants.caption, { color: 'rgba(250,246,236,0.8)' }]}>
                Documents
              </Text>
            </View>
            <View style={styles.subStatDivider} />
            <View style={styles.subStatBox}>
              <Text style={[typography.textVariants.subheading, { color: colors.white }]}>
                {stepsDone}/{stepsTotal}
              </Text>
              <Text style={[typography.textVariants.caption, { color: 'rgba(250,246,236,0.8)' }]}>
                Steps Done
              </Text>
            </View>
          </View>
        </Card>

        {/* Completion Banner */}
        {pct === 100 ? (
          <Card
            variant="cream"
            padding="sm"
            style={{
              backgroundColor: colors.primaryLight,
              borderColor: colors.primary,
              marginBottom: spacing.md,
            }}
          >
            <View style={styles.doneBanner}>
              <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              <Text
                style={[
                  typography.textVariants.bodyStrong,
                  { color: colors.primaryDark, flex: 1 },
                ]}
              >
                All checklist items complete! Verify final requirements on the official portal.
              </Text>
            </View>
          </Card>
        ) : null}

        {/* 1. Document Checklist */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="document-text-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              1. Document Checklist
            </Text>
            <StatusBadge
              label={`${docsDone}/${docsTotal}`}
              tone={docsDone === docsTotal ? 'success' : 'neutral'}
            />
          </View>

          {scheme.requiredDocuments.map((doc, idx) => {
            const checked = progress.checkedDocumentIds.includes(doc.id);
            return (
              <Pressable
                key={doc.id}
                onPress={() => toggleDocumentCheck(scheme.id, doc.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                style={[
                  styles.checkRow,
                  idx < docsTotal - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={checked ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={checked ? colors.primary : colors.textMuted}
                />
                <View style={styles.checkBody}>
                  <View style={styles.titleLine}>
                    <Text
                      style={[
                        typography.textVariants.bodyStrong,
                        {
                          flex: 1,
                          color: checked ? colors.textMuted : colors.text,
                          textDecorationLine: checked ? 'line-through' : 'none',
                        },
                      ]}
                    >
                      {doc.label}
                    </Text>
                    <StatusBadge
                      label={doc.required ? 'Required' : 'Optional'}
                      tone={doc.required ? 'primary' : 'neutral'}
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
              </Pressable>
            );
          })}
        </Card>

        {/* 2. Step-by-Step Application */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="list-circle-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              2. Step-by-Step Procedure
            </Text>
            <StatusBadge
              label={`${stepsDone}/${stepsTotal}`}
              tone={stepsDone === stepsTotal ? 'success' : 'neutral'}
            />
          </View>

          {scheme.applicationSteps.map((item, idx) => {
            const done = progress.completedSteps.includes(item.step);
            return (
              <Pressable
                key={item.step}
                onPress={() => toggleStepComplete(scheme.id, item.step)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                style={[
                  styles.stepRow,
                  idx < stepsTotal - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={done ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={done ? colors.primary : colors.textMuted}
                  style={{ marginTop: 1 }}
                />
                <View style={styles.checkBody}>
                  <View style={styles.titleLine}>
                    <Text
                      style={[
                        typography.textVariants.bodyStrong,
                        {
                          flex: 1,
                          color: done ? colors.textMuted : colors.text,
                          textDecorationLine: done ? 'line-through' : 'none',
                        },
                      ]}
                    >
                      Step {item.step}: {item.title}
                    </Text>
                    <StatusBadge label={item.channel} tone="neutral" />
                  </View>
                  <Text
                    style={[
                      typography.textVariants.caption,
                      { color: colors.textSecondary, marginTop: 2, lineHeight: 18 },
                    ]}
                  >
                    {item.description}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </Card>

        {/* 3. Local Reference Notes */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="create-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text }]}>
              3. Personal Notes (Saved Locally)
            </Text>
          </View>
          <Input
            value={progress.note || ''}
            onChangeText={(text) => setGuideNote(scheme.id, text)}
            placeholder="Save application ID, CSC appointment date, or bank notes..."
            multiline
            surface="cream"
            helperText="Stored only on this device for your reference."
          />
        </Card>

        <Button
          title="Open Official Application Portal"
          icon="open-outline"
          onPress={openPortal}
          fullWidth
          style={{ marginBottom: spacing.sm }}
        />
        <Button
          title="Need Help? View FAQs"
          icon="help-circle-outline"
          variant="outline"
          onPress={() => navigation.navigate(ROUTES.HELP, { topicId: 'official' })}
          fullWidth
          style={{ marginBottom: spacing.sm }}
        />
        {doneItems > 0 || (progress.note && progress.note.trim().length > 0) ? (
          <Button
            title="Reset Checklist Progress"
            icon="refresh-outline"
            variant="ghost"
            onPress={confirmReset}
            fullWidth
          />
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trackSmall: {
    height: 6,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  pctPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  track: {
    height: 8,
    overflow: 'hidden',
  },
  subStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(250,246,236,0.12)',
    borderRadius: 12,
    paddingVertical: 10,
  },
  subStatBox: {
    flex: 1,
    alignItems: 'center',
  },
  subStatDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(250,246,236,0.25)',
  },
  doneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 10,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 12,
  },
  checkBody: {
    flex: 1,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    flexWrap: 'wrap',
  },
});
