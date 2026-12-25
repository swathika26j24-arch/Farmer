import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Input, ScreenContainer, StatusBadge } from '../components';
import { ROUTES } from '../constants';
import { CROP_OPTIONS, FARMER_CATEGORIES, INDIAN_STATES, IRRIGATION_TYPES } from '../data';
import {
  useHistory,
  useProfile,
  useReminders,
  useSavedSchemes,
  useSchemes,
  useTheme,
  useTranslation,
} from '../hooks';
import { formatLandSize } from '../utils';

export function ProfileScreen({ navigation }) {
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { t, language, setLanguage } = useTranslation();
  const { profile, updateProfile } = useProfile();
  const { savedIds } = useSavedSchemes();
  const { guideProgress } = useSchemes();
  const { entries } = useHistory();
  const { reminders, permissionState } = useReminders();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name || '');
  const [district, setDistrict] = useState(profile.district || '');
  const [landAcres, setLandAcres] = useState(profile.landAcres ? String(profile.landAcres) : '');

  const activeRemindersCount = reminders.filter((r) => !r.completed).length;
  const startedGuidesCount = Object.keys(guideProgress || {}).length;

  const startEditing = () => {
    setName(profile.name || '');
    setDistrict(profile.district || '');
    setLandAcres(profile.landAcres ? String(profile.landAcres) : '');
    setEditing(true);
  };

  const handleToggleEdit = () => {
    if (editing) {
      setEditing(false);
    } else {
      startEditing();
    }
  };

  const handleSave = () => {
    updateProfile({
      name: name.trim(),
      district: district.trim(),
      landAcres: landAcres.trim(),
    });
    setEditing(false);
  };

  const toggleCrop = (crop) => {
    const current = Array.isArray(profile.primaryCrops) ? profile.primaryCrops : [];
    const next = current.includes(crop)
      ? current.filter((c) => c !== crop)
      : [...current, crop];
    updateProfile({ primaryCrops: next });
  };

  const categoryLabel =
    FARMER_CATEGORIES.find((c) => c.id === profile.farmerCategory)?.label || 'Not set';
  const irrigationLabel =
    IRRIGATION_TYPES.find((i) => i.id === profile.irrigationType)?.label || 'Not set';

  const notifLabel =
    permissionState.status === 'granted'
      ? 'Alerts On'
      : permissionState.status === 'denied'
        ? 'Off'
        : 'Optional';

  const menuItems = [
    {
      title: t.profile.savedTitle,
      subtitle: `${savedIds.length} · ${t.profile.savedSub}`,
      icon: 'bookmark-outline',
      onPress: () => navigation.navigate(ROUTES.SAVED_SCHEMES),
    },
    {
      title: t.profile.eligibilityTitle,
      subtitle: t.profile.eligibilitySub,
      icon: 'checkmark-done-circle-outline',
      onPress: () => navigation.navigate(ROUTES.ELIGIBILITY),
    },
    {
      title: t.profile.historyTitle,
      subtitle: `${entries.length} · ${t.profile.historySub}`,
      icon: 'time-outline',
      onPress: () => navigation.navigate(ROUTES.HISTORY),
    },
    {
      title: t.profile.settingsTitle,
      subtitle: `${language === 'ta' ? 'தமிழ்' : 'English'} · ${notifLabel} · ${activeRemindersCount} reminders`,
      icon: 'settings-outline',
      onPress: () => navigation.navigate(ROUTES.SETTINGS),
    },
    {
      title: t.profile.helpTitle,
      subtitle: t.profile.helpSub,
      icon: 'help-circle-outline',
      onPress: () => navigation.navigate(ROUTES.HELP),
    },
    {
      title: t.headers.about,
      subtitle: 'Privacy & non-government disclaimer',
      icon: 'information-circle-outline',
      onPress: () => navigation.navigate(ROUTES.ABOUT),
    },
  ];

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        contentContainerStyle={{ padding: layout.screenPadding, paddingBottom: spacing.xxl }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Farmer Identity & Farm Details Card */}
        <Card variant="elevated" style={{ marginBottom: spacing.md }}>
          <View style={styles.avatarRow}>
            <View
              style={[
                styles.avatar,
                { backgroundColor: colors.primaryLight, borderColor: colors.border },
              ]}
            >
              <Ionicons name="person" size={28} color={colors.primary} />
            </View>
            <View style={styles.identity}>
              <Text style={[typography.textVariants.heading, { color: colors.text }]}>
                {profile.name?.trim() || t.profile.defaultName}
              </Text>
              <Text style={[typography.textVariants.body, { color: colors.textSecondary }]}>
                {[profile.district, profile.state].filter(Boolean).join(', ') || 'All India'}
              </Text>
            </View>
            <Pressable
              onPress={handleToggleEdit}
              accessibilityLabel={editing ? 'Cancel editing' : 'Edit profile'}
              hitSlop={8}
              style={[
                styles.editIconBtn,
                { backgroundColor: colors.creamDeep, borderRadius: radius.full },
              ]}
            >
              <Ionicons
                name={editing ? 'close' : 'create-outline'}
                size={20}
                color={colors.primary}
              />
            </Pressable>
          </View>

          {editing ? (
            <View style={{ marginTop: spacing.md, gap: spacing.sm + 2 }}>
              <Input
                label="Full Name"
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                leftIcon="person-outline"
                surface="cream"
              />
              <Input
                label="District"
                value={district}
                onChangeText={setDistrict}
                placeholder="Enter your district"
                leftIcon="location-outline"
                surface="cream"
              />
              <Input
                label="Land Size (acres)"
                value={landAcres}
                onChangeText={setLandAcres}
                placeholder="e.g. 3.5"
                leftIcon="leaf-outline"
                keyboardType="decimal-pad"
                surface="cream"
              />

              <View>
                <Text
                  style={[
                    typography.textVariants.label,
                    { color: colors.text, marginBottom: spacing.xs + 2 },
                  ]}
                >
                  State
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: spacing.xs + 2, paddingVertical: 2 }}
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
              </View>

              <View>
                <Text
                  style={[
                    typography.textVariants.label,
                    { color: colors.text, marginBottom: spacing.xs + 2 },
                  ]}
                >
                  Farmer Category
                </Text>
                <View style={styles.wrapRow}>
                  {FARMER_CATEGORIES.map((cat) => {
                    const active = profile.farmerCategory === cat.id;
                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() => updateProfile({ farmerCategory: cat.id })}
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
                          {cat.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View>
                <Text
                  style={[
                    typography.textVariants.label,
                    { color: colors.text, marginBottom: spacing.xs + 2 },
                  ]}
                >
                  Irrigation Type
                </Text>
                <View style={styles.wrapRow}>
                  {IRRIGATION_TYPES.map((item) => {
                    const active = profile.irrigationType === item.id;
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => updateProfile({ irrigationType: item.id })}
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
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View>
                <Text
                  style={[
                    typography.textVariants.label,
                    { color: colors.text, marginBottom: spacing.xs + 2 },
                  ]}
                >
                  Primary Crops
                </Text>
                <View style={styles.wrapRow}>
                  {CROP_OPTIONS.map((crop) => {
                    const active = profile.primaryCrops?.includes(crop);
                    return (
                      <Pressable
                        key={crop}
                        onPress={() => toggleCrop(crop)}
                        style={{
                          paddingHorizontal: spacing.sm + 4,
                          paddingVertical: 6,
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
              </View>

              <Button
                title={t.profile.saveProfile}
                icon="checkmark-outline"
                onPress={handleSave}
                fullWidth
              />
            </View>
          ) : (
            <View
              style={[
                styles.summaryStrip,
                {
                  backgroundColor: colors.creamDeep,
                  borderRadius: radius.md,
                  padding: spacing.sm + 4,
                  marginTop: spacing.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.summaryCol}>
                <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                  {t.profile.land}
                </Text>
                <Text
                  style={[
                    typography.textVariants.bodyStrong,
                    { color: colors.text, marginTop: 2 },
                  ]}
                >
                  {formatLandSize(profile.landAcres)}
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.summaryCol}>
                <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                  {t.profile.category}
                </Text>
                <Text
                  style={[
                    typography.textVariants.bodyStrong,
                    { color: colors.text, marginTop: 2 },
                  ]}
                  numberOfLines={1}
                >
                  {categoryLabel.split(' ')[0]}
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.summaryCol}>
                <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                  {t.profile.crops}
                </Text>
                <Text
                  style={[
                    typography.textVariants.bodyStrong,
                    { color: colors.text, marginTop: 2 },
                  ]}
                >
                  {profile.primaryCrops?.length || 0} selected
                </Text>
              </View>
            </View>
          )}
        </Card>

        {/* Quick Language & State Preferences */}
        <Card variant="cream" padding="sm" style={{ marginBottom: spacing.md }}>
          <View style={styles.prefRow}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Language
              </Text>
              <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                {language === 'ta' ? 'தமிழ் (Tamil)' : 'English'}
              </Text>
            </View>
            <View
              style={[
                styles.langToggle,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.full,
                },
              ]}
            >
              {[
                { id: 'en', label: 'EN' },
                { id: 'ta', label: 'தமிழ்' },
              ].map((opt) => {
                const active = language === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => setLanguage(opt.id)}
                    style={[
                      styles.langPill,
                      {
                        backgroundColor: active ? colors.primary : 'transparent',
                        borderRadius: radius.full,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: typography.sizes.xs,
                        fontWeight: typography.weights.bold,
                        color: active ? colors.textOnPrimary : colors.textSecondary,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View
            style={[
              styles.metaLine,
              {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: colors.border,
                marginTop: spacing.sm,
                paddingTop: spacing.sm,
              },
            ]}
          >
            <StatusBadge label={`State: ${profile.state || 'All India'}`} tone="info" />
            <StatusBadge label={`Irrigation: ${irrigationLabel}`} tone="neutral" />
            <StatusBadge
              label={`Notifications: ${notifLabel}`}
              tone={permissionState.status === 'granted' ? 'success' : 'warning'}
            />
          </View>
        </Card>

        {/* Local Data Overview */}
        <Card variant="elevated" padding="sm" style={{ marginBottom: spacing.md }}>
          <View style={styles.dataHeader}>
            <Text style={[typography.textVariants.label, { color: colors.text }]}>
              Stored Locally on Device
            </Text>
            <Pressable onPress={() => navigation.navigate(ROUTES.SETTINGS)} hitSlop={8}>
              <Text style={[typography.textVariants.caption, { color: colors.primary, fontWeight: typography.weights.bold }]}>
                Manage →
              </Text>
            </Pressable>
          </View>
          <View style={[styles.dataGrid, { marginTop: spacing.xs + 2 }]}>
            <View style={styles.summaryCol}>
              <Text style={[typography.textVariants.subheading, { color: colors.primary }]}>
                {savedIds.length}
              </Text>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Saved
              </Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={[typography.textVariants.subheading, { color: colors.primary }]}>
                {startedGuidesCount}
              </Text>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Guides
              </Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={[typography.textVariants.subheading, { color: colors.primary }]}>
                {activeRemindersCount}
              </Text>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                Reminders
              </Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={[typography.textVariants.subheading, { color: colors.primary }]}>
                {entries.length}
              </Text>
              <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                History
              </Text>
            </View>
          </View>
        </Card>

        {/* Navigation Menu */}
        <Card variant="elevated" padding="none">
          {menuItems.map((item, idx) => (
            <Pressable
              key={item.title}
              onPress={item.onPress}
              style={[
                styles.menuRow,
                { padding: spacing.md, gap: spacing.sm + 4 },
                idx < menuItems.length - 1 && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: colors.primaryLight, borderRadius: radius.md },
                ]}
              >
                <Ionicons name={item.icon} size={20} color={colors.primary} />
              </View>
              <View style={styles.menuBody}>
                <Text style={[typography.textVariants.subheading, { color: colors.text }]}>
                  {item.title}
                </Text>
                <Text
                  style={[
                    typography.textVariants.caption,
                    { color: colors.textSecondary, marginTop: 2 },
                  ]}
                >
                  {item.subtitle}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          ))}
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identity: {
    flex: 1,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 28,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  langToggle: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 2,
  },
  langPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  metaLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dataHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dataGrid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBody: {
    flex: 1,
  },
});
