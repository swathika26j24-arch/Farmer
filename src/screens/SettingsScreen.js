import { useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Input, ScreenContainer, StatusBadge } from '../components';
import { APP_CONFIG, STORAGE_KEYS } from '../constants';
import { INDIAN_STATES, LANGUAGE_OPTIONS, THEME_OPTIONS } from '../data';
import {
  useHistory,
  useProfile,
  useReminders,
  useSavedSchemes,
  useSchemes,
  useSettings,
  useTheme,
  useTranslation,
} from '../hooks';
import { DATA_SOURCE, removeStorageKeys } from '../services';
import { formatDate, formatRelativeTime } from '../utils';

const REMINDER_PRESETS = [
  { id: '1h', label: 'In 1 hour', getDate: () => new Date(Date.now() + 60 * 60 * 1000) },
  {
    id: 'tomorrow',
    label: 'Tomorrow 9 AM',
    getDate: () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(9, 0, 0, 0);
      return d;
    },
  },
  {
    id: '3d',
    label: 'In 3 days',
    getDate: () => {
      const d = new Date();
      d.setDate(d.getDate() + 3);
      d.setHours(9, 0, 0, 0);
      return d;
    },
  },
];

const PERM_META = {
  granted: { label: 'Allowed', tone: 'success', desc: 'Local notification alerts are enabled.' },
  denied: {
    label: 'Denied',
    tone: 'error',
    desc: 'Notifications are off. Reminders still save in-app; open system Settings to allow alerts.',
  },
  undetermined: {
    label: 'Not set',
    tone: 'warning',
    desc: 'Optional — enable alerts only if you want timed reminders on your device.',
  },
  unavailable: {
    label: 'Unavailable',
    tone: 'neutral',
    desc: 'Notifications are unavailable on this environment; reminders save in-app only.',
  },
};

export function SettingsScreen() {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { t } = useTranslation();
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { profile, updateProfile, resetProfile } = useProfile();
  const { savedIds, clearSaved } = useSavedSchemes();
  const {
    guideProgress,
    catalogSource,
    catalogCachedAt,
    catalogMeta,
    refreshCatalogCache,
    clearCatalogCache,
    resetSchemesState,
  } = useSchemes();
  const { entries, clearHistory } = useHistory();
  const {
    reminders,
    permissionState,
    enableNotifications,
    addReminder,
    toggleReminderCompleted,
    deleteReminder,
    clearAllReminders,
  } = useReminders();

  const [taskTitle, setTaskTitle] = useState('');
  const [selectedPreset, setSelectedPreset] = useState('tomorrow');

  const swatches = [
    { label: 'Green', color: colors.primary },
    { label: 'White', color: colors.surface },
    { label: 'Cream', color: colors.cream },
    { label: 'Cream Deep', color: colors.creamDeep },
  ];

  const permMeta = PERM_META[permissionState.status] || PERM_META.undetermined;
  const startedGuidesCount = Object.keys(guideProgress || {}).length;

  const handleEnableNotifications = async () => {
    const res = await enableNotifications();
    if (res.status === 'granted') {
      updateSettings({ notificationsEnabled: true });
      Alert.alert('Notifications enabled', 'You can now receive optional local task reminders.');
    } else if (res.status === 'denied') {
      Alert.alert(
        'Notifications turned off',
        'You can still save reminders inside Kisora. Enable notifications anytime in system Settings.',
        [
          { text: 'Not Now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]
      );
    }
  };

  const handleAddCustomReminder = async () => {
    const clean = taskTitle.trim();
    if (!clean) {
      Alert.alert('Enter a task', 'For example: "Prepare Aadhaar e-KYC copy"');
      return;
    }
    const preset = REMINDER_PRESETS.find((p) => p.id === selectedPreset) || REMINDER_PRESETS[1];
    const { reminder, permissionStatus } = await addReminder({
      title: clean,
      note: 'Task reminder saved in Kisora.',
      remindAt: preset.getDate(),
      askPermission: settings.notificationsEnabled,
    });
    setTaskTitle('');

    if (reminder.scheduled) {
      Alert.alert('Reminder scheduled', `Notification set for ${preset.label}.`);
    } else if (permissionStatus === 'denied' || permissionStatus === 'unavailable') {
      Alert.alert(
        'Saved in-app only',
        'Your task reminder is saved locally inside Kisora without a system notification.'
      );
    } else {
      Alert.alert('Reminder saved', 'Task saved locally in Kisora.');
    }
  };

  const handleExportSummary = async () => {
    const summaryText = [
      `${APP_CONFIG.name} v${APP_CONFIG.version} — Local Data Summary`,
      `Language: ${settings.language === 'ta' ? 'Tamil' : 'English'}`,
      `State: ${profile.state || 'All India'}`,
      `Land Size: ${profile.landAcres || 'Not set'} acres`,
      `Saved Schemes: ${savedIds.length}`,
      `Started Guides: ${startedGuidesCount}`,
      `Reminders: ${reminders.length}`,
      `History Records: ${entries.length}`,
      '',
      'Note: Stored strictly offline on this device.',
    ].join('\n');

    try {
      await Share.share({ message: summaryText });
    } catch {
      // Dismissed
    }
  };

  const confirmClearSection = (title, message, onConfirm) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: onConfirm },
    ]);
  };

  const handleResetAll = () => {
    Alert.alert(
      'Reset all local data?',
      'This will clear your profile, saved schemes, compare tray, application checklists, reminders, history, and settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await clearAllReminders();
            await removeStorageKeys(Object.values(STORAGE_KEYS));
            resetProfile();
            resetSchemesState();
            clearHistory();
            resetSettings();
            Alert.alert('Done', 'Local Kisora data has been reset.');
          },
        },
      ]
    );
  };

  const dataRows = [
    {
      label: catalogSource === DATA_SOURCE.CACHED ? 'Schemes Cache (Offline)' : 'Bundled Catalog',
      count: catalogSource === DATA_SOURCE.CACHED ? 'Cached' : 'Bundled',
      icon: 'cloud-offline-outline',
      disabled: catalogSource !== DATA_SOURCE.CACHED,
      onClear: () =>
        confirmClearSection(
          'Clear offline scheme cache?',
          'Kisora will revert to the built-in bundled dataset until re-cached.',
          clearCatalogCache
        ),
    },
    {
      label: 'Saved Schemes',
      count: savedIds.length,
      icon: 'bookmark-outline',
      onClear: () =>
        confirmClearSection(
          'Clear saved schemes?',
          'All bookmarked schemes will be removed from this device.',
          clearSaved
        ),
    },
    {
      label: 'Decision History',
      count: entries.length,
      icon: 'time-outline',
      onClear: () =>
        confirmClearSection(
          'Clear decision history?',
          'All viewed schemes, eligibility checks, and comparison records will be removed.',
          clearHistory
        ),
    },
    {
      label: 'Task Reminders',
      count: reminders.length,
      icon: 'alarm-outline',
      onClear: () =>
        confirmClearSection(
          'Clear all reminders?',
          'All scheduled and in-app task reminders will be cancelled and removed.',
          clearAllReminders
        ),
    },
  ];

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        contentContainerStyle={{ padding: layout.screenPadding, paddingBottom: spacing.xxl }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Appearance */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <Text
            style={[
              typography.textVariants.subheading,
              { color: colors.text, marginBottom: spacing.sm },
            ]}
          >
            {t.settings.appearance}
          </Text>
          <View style={styles.optionRow}>
            {THEME_OPTIONS.map((opt) => {
              const active = settings.themeMode === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => updateSettings({ themeMode: opt.id })}
                  style={{
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.xs + 5,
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
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.swatchRow, { marginTop: spacing.md }]}>
            {swatches.map((sw) => (
              <View key={sw.label} style={styles.swatchItem}>
                <View
                  style={[
                    styles.swatchDot,
                    {
                      backgroundColor: sw.color,
                      borderColor: colors.borderStrong,
                      borderRadius: radius.sm,
                    },
                  ]}
                />
                <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                  {sw.label}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* 2. Language */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <Text
            style={[
              typography.textVariants.subheading,
              { color: colors.text, marginBottom: spacing.xs },
            ]}
          >
            {t.settings.language}
          </Text>
          <Text
            style={[
              typography.textVariants.caption,
              { color: colors.textMuted, marginBottom: spacing.xs },
            ]}
          >
            {t.settings.languageHint}
          </Text>
          {LANGUAGE_OPTIONS.map((lang, idx) => {
            const active = settings.language === lang.id;
            const disabled = lang.id !== 'en' && lang.id !== 'ta';
            return (
              <Pressable
                key={lang.id}
                disabled={disabled}
                onPress={() => updateSettings({ language: lang.id })}
                style={[
                  styles.langRow,
                  idx < LANGUAGE_OPTIONS.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                  disabled && { opacity: 0.6 },
                ]}
              >
                <View>
                  <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                    {lang.label}
                  </Text>
                  <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                    {lang.native}
                  </Text>
                </View>
                <Ionicons
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={active ? colors.primary : colors.textMuted}
                />
              </Pressable>
            );
          })}
        </Card>

        {/* 3. Default State / Region */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="location-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              Default State
            </Text>
            <StatusBadge label={profile.state || 'All India'} tone="info" />
          </View>
          <Text
            style={[
              typography.textVariants.caption,
              { color: colors.textSecondary, marginBottom: spacing.sm },
            ]}
          >
            Used to personalize Home, scheme filters, and potential eligibility estimates.
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6, paddingVertical: 2 }}
          >
            {INDIAN_STATES.map((st) => {
              const active = profile.state === st;
              return (
                <Pressable
                  key={st}
                  onPress={() => updateProfile({ state: st })}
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
        </Card>

        {/* 4. Notifications & Optional Local Reminders */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="notifications-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              Local Task Reminders
            </Text>
            <StatusBadge label={permMeta.label} tone={permMeta.tone} />
          </View>

          <Text
            style={[
              typography.textVariants.caption,
              { color: colors.textSecondary, marginBottom: spacing.sm },
            ]}
          >
            {permMeta.desc}
          </Text>

          {permissionState.status === 'denied' ? (
            <Button
              title="Open System Settings"
              icon="settings-outline"
              variant="outline"
              size="sm"
              onPress={() => Linking.openSettings()}
              fullWidth
              style={{ marginBottom: spacing.md }}
            />
          ) : permissionState.status !== 'granted' && permissionState.status !== 'unavailable' ? (
            <Button
              title="Enable Notification Alerts"
              icon="notifications-outline"
              variant="cream"
              size="sm"
              onPress={handleEnableNotifications}
              fullWidth
              style={{ marginBottom: spacing.md }}
            />
          ) : null}

          <View
            style={[
              styles.switchRow,
              {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderColor: colors.border,
                marginBottom: spacing.sm + 2,
              },
            ]}
          >
            <View style={styles.switchBody}>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                {t.settings.deadlineReminders}
              </Text>
              <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                {t.settings.deadlineRemindersSub}
              </Text>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(val) => updateSettings({ notificationsEnabled: val })}
              trackColor={{ false: colors.borderStrong, true: colors.primaryMid }}
              thumbColor={colors.white}
            />
          </View>

          <Input
            label="Add optional task reminder"
            value={taskTitle}
            onChangeText={setTaskTitle}
            placeholder="e.g. Prepare Aadhaar & Patta copies"
            surface="cream"
            leftIcon="alarm-outline"
          />

          <View style={[styles.optionRow, { marginTop: spacing.xs + 4, marginBottom: spacing.sm }]}>
            {REMINDER_PRESETS.map((preset) => {
              const active = selectedPreset === preset.id;
              return (
                <Pressable
                  key={preset.id}
                  onPress={() => setSelectedPreset(preset.id)}
                  style={{
                    paddingHorizontal: spacing.sm + 4,
                    paddingVertical: 6,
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
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Button
            title="Save Reminder"
            icon="add-circle-outline"
            size="sm"
            onPress={handleAddCustomReminder}
            fullWidth
          />

          {reminders.length > 0 ? (
            <View style={{ marginTop: spacing.md, gap: 8 }}>
              {reminders.map((rem) => (
                <View
                  key={rem.id}
                  style={[
                    styles.remRow,
                    {
                      backgroundColor: colors.creamSoft,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  <Pressable
                    onPress={() => toggleReminderCompleted(rem.id)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: rem.completed }}
                    accessibilityLabel={`Mark reminder ${rem.title} as ${rem.completed ? 'incomplete' : 'complete'}`}
                    hitSlop={8}
                  >
                    <Ionicons
                      name={rem.completed ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={rem.completed ? colors.primary : colors.textMuted}
                    />
                  </Pressable>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        typography.textVariants.bodyStrong,
                        {
                          color: rem.completed ? colors.textMuted : colors.text,
                          textDecorationLine: rem.completed ? 'line-through' : 'none',
                        },
                      ]}
                    >
                      {rem.title}
                    </Text>
                    <View style={styles.remMeta}>
                      <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                        {formatDate(rem.remindAt)}
                      </Text>
                      <StatusBadge
                        label={rem.completed ? 'Done' : rem.scheduled ? 'Scheduled' : 'In-app only'}
                        tone={rem.completed ? 'success' : rem.scheduled ? 'info' : 'neutral'}
                      />
                    </View>
                  </View>
                  <Pressable
                    onPress={() => deleteReminder(rem.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete reminder ${rem.title}`}
                    hitSlop={8}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}
        </Card>

        {/* 5. Offline Mode */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.switchRow}>
            <View style={styles.switchBody}>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                {t.settings.offlineMode}
              </Text>
              <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
                {t.settings.offlineModeSub}
              </Text>
            </View>
            <Switch
              value={settings.offlineCacheEnabled}
              onValueChange={(val) => updateSettings({ offlineCacheEnabled: val })}
              trackColor={{ false: colors.borderStrong, true: colors.primaryMid }}
              thumbColor={colors.white}
            />
          </View>
        </Card>

        {/* 6. Granular Local Data Management */}
        <Card variant="cream">
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="server-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              Local Data Management
            </Text>
            <StatusBadge label={`v${APP_CONFIG.version}`} tone="neutral" />
          </View>

          <Text
            style={[
              typography.textVariants.caption,
              { color: colors.textSecondary, marginBottom: spacing.sm },
            ]}
          >
            All profile details, bookmarks, checklists, reminders, and history stay strictly on
            your device via AsyncStorage.
          </Text>

          <View
            style={[
              styles.dataTable,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                marginBottom: spacing.md,
              },
            ]}
          >
            {dataRows.map((row, idx) => (
              <View
                key={row.label}
                style={[
                  styles.dataRow,
                  idx < dataRows.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <Ionicons name={row.icon} size={18} color={colors.primary} />
                <Text style={[typography.textVariants.bodyStrong, { color: colors.text, flex: 1 }]}>
                  {row.label}
                </Text>
                <StatusBadge label={`${row.count}`} tone="neutral" />
                <Pressable
                  disabled={row.disabled !== undefined ? row.disabled : row.count === 0}
                  onPress={row.onClear}
                  hitSlop={8}
                  style={{ opacity: (row.disabled !== undefined ? row.disabled : row.count === 0) ? 0.35 : 1 }}
                >
                  <Text
                    style={[
                      typography.textVariants.caption,
                      { color: colors.error, fontWeight: typography.weights.bold },
                    ]}
                  >
                    Clear
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>

          <Button
            title={
              catalogSource === DATA_SOURCE.CACHED && catalogCachedAt
                ? `Refresh Offline Cache (${formatRelativeTime(catalogCachedAt)})`
                : `Cache Bundled Catalog (Rev. ${formatDate(catalogMeta?.lastReviewed)})`
            }
            icon="refresh-outline"
            variant="cream"
            size="sm"
            onPress={async () => {
              await refreshCatalogCache();
              Alert.alert('Offline cache updated', 'Bundled schemes snapshot saved locally on device.');
            }}
            fullWidth
            style={{ marginBottom: spacing.sm }}
          />
          <Button
            title="Share Data Summary"
            icon="share-outline"
            variant="secondary"
            size="sm"
            onPress={handleExportSummary}
            fullWidth
            style={{ marginBottom: spacing.sm }}
          />
          <Button
            title={t.settings.replayOnboarding}
            icon="sparkles-outline"
            variant="outline"
            size="sm"
            onPress={() => updateSettings({ hasCompletedOnboarding: false })}
            fullWidth
            style={{ marginBottom: spacing.sm }}
          />
          <Button
            title={t.settings.resetAllData}
            icon="trash-outline"
            variant="danger"
            size="sm"
            onPress={handleResetAll}
            fullWidth
          />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  swatchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  swatchItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  swatchDot: {
    width: '100%',
    height: 24,
    borderWidth: 1,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  remRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderWidth: 1,
  },
  remMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  switchBody: {
    flex: 1,
    paddingRight: 8,
  },
  dataTable: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
});
