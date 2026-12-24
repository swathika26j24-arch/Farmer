import { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, FilterChips, Input, ScreenContainer, StatusBadge } from '../components';
import { ROUTES } from '../constants';
import { useHistory, useReminders, useSchemes, useSettings, useTheme } from '../hooks';
import { getSchemeById } from '../services';
import {
  DOC_STATUS,
  DOC_STATUS_OPTIONS,
  formatRelativeTime,
  getDocumentChecklistStats,
  getDocumentStatus,
} from '../utils';

export function ApplicationGuideScreen({ navigation, route }) {
  const { schemeId } = route.params || {};
  const { colors, layout, radius, spacing, typography } = useTheme();
  const {
    schemes,
    guideProgress,
    setDocumentStatus,
    toggleStepComplete,
    setGuideNote,
    resetGuideProgress,
  } = useSchemes();
  const { addHistoryEntry } = useHistory();
  const { settings } = useSettings();
  const { reminders, permissionState, addReminder, toggleReminderCompleted, deleteReminder } =
    useReminders();

  const [docFilter, setDocFilter] = useState('all');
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

  const progress = useMemo(
    () =>
      scheme
        ? guideProgress[scheme.id] || {
            checkedDocumentIds: [],
            documentStatuses: {},
            completedSteps: [],
            note: '',
            updatedAt: null,
          }
        : null,
    [scheme, guideProgress]
  );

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
            Choose a scheme below to manage document statuses and step-by-step progress offline.
          </Text>

          <View style={{ gap: spacing.sm }}>
            {schemes.map((item) => {
              const p = guideProgress[item.id] || {};
              const s = getDocumentChecklistStats(item, p);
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
                        {s.prepared} prepared · {s.pending} pending
                        {s.notApplicable > 0 ? ` · ${s.notApplicable} N/A` : ''} · {s.stepsDone}/
                        {s.stepsTotal} steps
                      </Text>
                      <View
                        style={[
                          styles.trackSmall,
                          { backgroundColor: colors.creamDeep, borderRadius: radius.full },
                        ]}
                      >
                        <View
                          style={{
                            width: `${s.pct}%`,
                            height: '100%',
                            backgroundColor: colors.primary,
                            borderRadius: radius.full,
                          }}
                        />
                      </View>
                    </View>
                    <StatusBadge
                      label={`${s.pct}%`}
                      tone={s.pct === 100 ? 'success' : s.totalDone > 0 ? 'primary' : 'neutral'}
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

  const stats = getDocumentChecklistStats(scheme, progress);

  const docFilterOptions = [
    { id: 'all', label: 'All', count: stats.totalDocs },
    { id: DOC_STATUS.PREPARED, label: 'Prepared', count: stats.prepared },
    { id: DOC_STATUS.PENDING, label: 'Pending', count: stats.pending },
    { id: DOC_STATUS.NOT_APPLICABLE, label: 'N/A', count: stats.notApplicable },
  ];

  const visibleDocs =
    docFilter === 'all'
      ? scheme.requiredDocuments
      : scheme.requiredDocuments.filter((doc) => getDocumentStatus(progress, doc.id) === docFilter);

  const getStatusColors = (optId, active) => {
    if (!active) {
      return {
        bg: colors.creamSoft,
        border: colors.border,
        text: colors.textSecondary,
      };
    }
    if (optId === DOC_STATUS.PREPARED) {
      return {
        bg: colors.primary,
        border: colors.primary,
        text: colors.textOnPrimary,
      };
    }
    if (optId === DOC_STATUS.PENDING) {
      return {
        bg: colors.secondaryLight,
        border: colors.secondary,
        text: colors.secondary,
      };
    }
    return {
      bg: colors.creamDeep,
      border: colors.borderStrong,
      text: colors.text,
    };
  };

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
      `This will reset all document statuses, completed steps, and notes saved for ${scheme.shortTitle}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetGuideProgress(scheme.id);
            setDocFilter('all');
          },
        },
      ]
    );
  };

  const hasAnyProgress =
    stats.prepared > 0 ||
    stats.notApplicable > 0 ||
    stats.stepsDone > 0 ||
    (progress.note && progress.note.trim().length > 0);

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
                {stats.totalDone} of {stats.totalApplicable} applicable items ready
                {progress.updatedAt
                  ? ` · Saved ${formatRelativeTime(progress.updatedAt)}`
                  : ' · Saved locally'}
              </Text>
            </View>
            <View
              style={[
                styles.pctPill,
                {
                  backgroundColor: stats.pct === 100 ? colors.cream : 'rgba(250,246,236,0.18)',
                  borderRadius: radius.full,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: typography.sizes.sm,
                  fontWeight: typography.weights.bold,
                  color: stats.pct === 100 ? colors.primaryDark : colors.white,
                }}
              >
                {stats.pct}%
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
                width: `${stats.pct}%`,
                height: '100%',
                backgroundColor: colors.cream,
                borderRadius: radius.full,
              }}
            />
          </View>

          <View style={[styles.subStats, { marginTop: spacing.md }]}>
            <View style={styles.subStatBox}>
              <Text style={[typography.textVariants.subheading, { color: colors.white }]}>
                {stats.prepared}
              </Text>
              <Text style={[typography.textVariants.caption, { color: 'rgba(250,246,236,0.8)' }]}>
                Prepared
              </Text>
            </View>
            <View style={styles.subStatDivider} />
            <View style={styles.subStatBox}>
              <Text style={[typography.textVariants.subheading, { color: colors.white }]}>
                {stats.pending}
              </Text>
              <Text style={[typography.textVariants.caption, { color: 'rgba(250,246,236,0.8)' }]}>
                Pending
              </Text>
            </View>
            <View style={styles.subStatDivider} />
            <View style={styles.subStatBox}>
              <Text style={[typography.textVariants.subheading, { color: colors.white }]}>
                {stats.notApplicable}
              </Text>
              <Text style={[typography.textVariants.caption, { color: 'rgba(250,246,236,0.8)' }]}>
                N/A
              </Text>
            </View>
            <View style={styles.subStatDivider} />
            <View style={styles.subStatBox}>
              <Text style={[typography.textVariants.subheading, { color: colors.white }]}>
                {stats.stepsDone}/{stats.stepsTotal}
              </Text>
              <Text style={[typography.textVariants.caption, { color: 'rgba(250,246,236,0.8)' }]}>
                Steps
              </Text>
            </View>
          </View>
        </Card>

        {/* Completion Banner */}
        {stats.pct === 100 ? (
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
                All applicable documents & steps complete! Verify requirements on the official portal.
              </Text>
            </View>
          </Card>
        ) : null}

        {/* 1. Document Checklist with Prepared / Pending / N/A */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="document-text-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              1. Document Checklist
            </Text>
            <StatusBadge
              label={`${stats.prepared}/${stats.applicableDocs} ready`}
              tone={stats.prepared === stats.applicableDocs ? 'success' : 'warning'}
            />
          </View>

          <FilterChips
            options={docFilterOptions}
            selectedId={docFilter}
            onSelect={setDocFilter}
            style={{ marginBottom: spacing.xs }}
          />

          {visibleDocs.length === 0 ? (
            <Text
              style={[
                typography.textVariants.body,
                {
                  color: colors.textMuted,
                  textAlign: 'center',
                  paddingVertical: spacing.md,
                },
              ]}
            >
              No documents marked as this status yet.
            </Text>
          ) : (
            visibleDocs.map((doc, idx) => {
              const currentStatus = getDocumentStatus(progress, doc.id);
              const isPrepared = currentStatus === DOC_STATUS.PREPARED;
              const isNA = currentStatus === DOC_STATUS.NOT_APPLICABLE;

              return (
                <View
                  key={doc.id}
                  style={[
                    styles.docBlock,
                    idx < visibleDocs.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.docTop}>
                    <Ionicons
                      name={
                        isPrepared
                          ? 'checkmark-circle'
                          : isNA
                            ? 'remove-circle-outline'
                            : 'time-outline'
                      }
                      size={20}
                      color={
                        isPrepared
                          ? colors.success
                          : isNA
                            ? colors.textMuted
                            : colors.secondary
                      }
                      style={{ marginTop: 2 }}
                    />
                    <View style={styles.checkBody}>
                      <View style={styles.titleLine}>
                        <Text
                          style={[
                            typography.textVariants.bodyStrong,
                            {
                              flex: 1,
                              color: isNA ? colors.textMuted : colors.text,
                              textDecorationLine: isNA ? 'line-through' : 'none',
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
                  </View>

                  {/* 3-State Status Selector */}
                  <View style={styles.statusGroup}>
                    {DOC_STATUS_OPTIONS.map((opt) => {
                      const active = currentStatus === opt.id;
                      const c = getStatusColors(opt.id, active);
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => {
                            setDocumentStatus(scheme.id, doc.id, opt.id);
                            addHistoryEntry({
                              type: 'guide',
                              schemeIds: [scheme.id],
                              summary: `Saved ${scheme.shortTitle} guide progress`,
                              details: `${doc.label} → ${opt.label}`,
                            });
                          }}
                          accessibilityRole="radio"
                          accessibilityState={{ selected: active }}
                          style={[
                            styles.statusOption,
                            {
                              backgroundColor: c.bg,
                              borderColor: c.border,
                              borderRadius: radius.sm,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: typography.sizes.xs,
                              fontWeight: active
                                ? typography.weights.bold
                                : typography.weights.medium,
                              color: c.text,
                            }}
                          >
                            {opt.shortLabel}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })
          )}
        </Card>

        {/* 2. Step-by-Step Procedure */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="list-circle-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              2. Step-by-Step Procedure
            </Text>
            <StatusBadge
              label={`${stats.stepsDone}/${stats.stepsTotal}`}
              tone={stats.stepsDone === stats.stepsTotal ? 'success' : 'neutral'}
            />
          </View>

          {scheme.applicationSteps.map((item, idx) => {
            const done = progress.completedSteps.includes(item.step);
            return (
              <Pressable
                key={item.step}
                onPress={() => {
                  toggleStepComplete(scheme.id, item.step);
                  addHistoryEntry({
                    type: 'guide',
                    schemeIds: [scheme.id],
                    summary: `Saved ${scheme.shortTitle} guide progress`,
                    details: `Step ${item.step}: ${done ? 'Marked incomplete' : 'Completed'}`,
                  });
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                style={[
                  styles.stepRow,
                  idx < stats.stepsTotal - 1 && {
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

        {/* 4. Optional Local Document Reminder */}
        <Card variant="cream" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="alarm-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              Optional Task Reminder
            </Text>
            <StatusBadge
              label={permissionState.status === 'granted' ? 'Alerts On' : 'Optional'}
              tone={permissionState.status === 'granted' ? 'success' : 'neutral'}
            />
          </View>
          <Text
            style={[
              typography.textVariants.caption,
              { color: colors.textSecondary, marginBottom: spacing.sm },
            ]}
          >
            {stats.pending > 0
              ? `Remind yourself to prepare ${stats.pending} pending ${
                  stats.pending === 1 ? 'document' : 'documents'
                } for ${scheme.shortTitle}.`
              : `Set an optional reminder to follow up on ${scheme.shortTitle}.`}
          </Text>

          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {[
              { label: 'In 1 hour', getDate: () => new Date(Date.now() + 60 * 60 * 1000) },
              {
                label: 'Tomorrow 9 AM',
                getDate: () => {
                  const d = new Date();
                  d.setDate(d.getDate() + 1);
                  d.setHours(9, 0, 0, 0);
                  return d;
                },
              },
              {
                label: 'In 3 days',
                getDate: () => {
                  const d = new Date();
                  d.setDate(d.getDate() + 3);
                  d.setHours(9, 0, 0, 0);
                  return d;
                },
              },
            ].map((preset) => (
              <Button
                key={preset.label}
                title={preset.label}
                variant="secondary"
                size="sm"
                icon="notifications-outline"
                onPress={async () => {
                  const { reminder, permissionStatus } = await addReminder({
                    schemeId: scheme.id,
                    title:
                      stats.pending > 0
                        ? `Prepare docs for ${scheme.shortTitle}`
                        : `Check ${scheme.shortTitle} application`,
                    note:
                      stats.pending > 0
                        ? `${stats.pending} document(s) still pending in your Kisora checklist.`
                        : 'Open Kisora to review your application steps.',
                    remindAt: preset.getDate(),
                    askPermission: settings.notificationsEnabled,
                  });
                  if (reminder.scheduled) {
                    Alert.alert('Reminder set', `Local notification scheduled (${preset.label}).`);
                  } else if (permissionStatus === 'denied') {
                    Alert.alert(
                      'Saved in-app only',
                      'Notifications are denied. Enable them in Settings if you want timed alerts.',
                      [
                        { text: 'OK', style: 'cancel' },
                        { text: 'Open Settings', onPress: () => Linking.openSettings() },
                      ]
                    );
                  } else {
                    Alert.alert('Reminder saved', 'Task saved locally inside Kisora.');
                  }
                }}
              />
            ))}
          </View>

          {reminders
            .filter((r) => r.schemeId === scheme.id)
            .map((rem) => (
              <View
                key={rem.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: spacing.sm,
                  padding: 10,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                }}
              >
                <Pressable onPress={() => toggleReminderCompleted(rem.id)} hitSlop={8}>
                  <Ionicons
                    name={rem.completed ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={rem.completed ? colors.primary : colors.textMuted}
                  />
                </Pressable>
                <Text
                  style={[
                    typography.textVariants.caption,
                    {
                      flex: 1,
                      color: rem.completed ? colors.textMuted : colors.text,
                      textDecorationLine: rem.completed ? 'line-through' : 'none',
                    },
                  ]}
                >
                  {rem.title} · {rem.scheduled ? 'Scheduled' : 'In-app'}
                </Text>
                <Pressable onPress={() => deleteReminder(rem.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={16} color={colors.error} />
                </Pressable>
              </View>
            ))}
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
        {hasAnyProgress ? (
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
  docBlock: {
    paddingVertical: 12,
  },
  docTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  statusGroup: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    paddingLeft: 30,
  },
  statusOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderWidth: 1,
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
