import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, ScreenContainer } from '../components';
import { APP_CONFIG, STORAGE_KEYS } from '../constants';
import { LANGUAGE_OPTIONS, THEME_OPTIONS } from '../data';
import { useHistory, useProfile, useSchemes, useSettings, useTheme, useTranslation } from '../hooks';
import { removeStorageKeys } from '../services';

export function SettingsScreen() {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { t } = useTranslation();
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { resetProfile } = useProfile();
  const { resetSchemesState } = useSchemes();
  const { clearHistory } = useHistory();

  const swatches = [
    { label: 'Green', color: colors.primary },
    { label: 'White', color: colors.surface },
    { label: 'Cream', color: colors.cream },
    { label: 'Cream Deep', color: colors.creamDeep },
  ];

  const handleResetAll = () => {
    Alert.alert(
      'Reset all local data?',
      'This will clear your profile, saved schemes, compare tray, application checklists, history, and settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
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
        contentContainerStyle={{ padding: layout.screenPadding, paddingBottom: spacing.xl }}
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
