import { useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Input, ScreenContainer, StatusBadge } from '../components';
import { APP_CONFIG, STORAGE_KEYS } from '../constants';
import { LANGUAGE_OPTIONS, THEME_OPTIONS } from '../data';
import {
  useHistory,
  useProfile,
  useReminders,
  useSchemes,
  useSettings,
  useTheme,
  useTranslation,
} from '../hooks';
import { removeStorageKeys } from '../services';
import { formatDate } from '../utils';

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
  const { resetProfile } = useProfile();
  const { resetSchemesState } = useSchemes();
  const { clearHistory } = useHistory();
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

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        contentContainerStyle={{ padding: layout.screenPadding, paddingBottom: spacing.xxl }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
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

        {/* Optional Local Reminders & Permission Handling */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="notifications-outline" size={18} color={colors.primary} />
            <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
              Local Task Reminders
            </Text>
            <StatusBadge label={permMeta.label} tone={permMeta.tone} />
          </View>

          <Text style={[typography.textVariants.caption, { color: colors.textSecondary, marginBottom: spacing.sm }]}>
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
                  <Pressable onPress={() => toggleReminderCompleted(rem.id)} hitSlop={8}>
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
                  <Pressable onPress={() => deleteReminder(rem.id)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}
        </Card>

        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <Text
            style={[
              typography.textVariants.subheading,
              { color: colors.text, marginBottom: spacing.xs },
            ]}
          >
            {t.settings.preferences}
          </Text>
          <View
            style={[
              styles.switchRow,
              {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: colors.border,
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

        <Card variant="cream">
          <Text
            style={[
              typography.textVariants.subheading,
              { color: colors.text, marginBottom: spacing.xs },
            ]}
          >
            {t.settings.dataAbout}
          </Text>
          <Text
            style={[
              typography.textVariants.caption,
              { color: colors.textSecondary, marginBottom: spacing.md },
            ]}
          >
            {APP_CONFIG.name} v{APP_CONFIG.version} · All data is stored locally on your device.
          </Text>
          <Button
            title={t.settings.replayOnboarding}
            icon="sparkles-outline"
            variant="outline"
            onPress={() => updateSettings({ hasCompletedOnboarding: false })}
            fullWidth
            style={{ marginBottom: spacing.sm + 2 }}
          />
          <Button
            title={t.settings.resetAllData}
            icon="trash-outline"
            variant="danger"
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
});
