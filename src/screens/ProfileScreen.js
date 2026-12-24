import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Input, ScreenContainer } from '../components';
import { ROUTES } from '../constants';
import { FARMER_CATEGORIES, INDIAN_STATES } from '../data';
import { useHistory, useProfile, useSavedSchemes, useTheme, useTranslation } from '../hooks';
import { formatLandSize } from '../utils';

export function ProfileScreen({ navigation }) {
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { t } = useTranslation();
  const { profile, updateProfile } = useProfile();
  const { savedIds } = useSavedSchemes();
  const { entries } = useHistory();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name || '');
  const [district, setDistrict] = useState(profile.district || '');
  const [landAcres, setLandAcres] = useState(profile.landAcres ? String(profile.landAcres) : '');

  const handleSave = () => {
    updateProfile({ name: name.trim(), district: district.trim(), landAcres });
    setEditing(false);
  };

  const categoryLabel =
    FARMER_CATEGORIES.find((c) => c.id === profile.farmerCategory)?.label || 'Not set';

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
      subtitle: t.profile.settingsSub,
      icon: 'settings-outline',
      onPress: () => navigation.navigate(ROUTES.SETTINGS),
    },
    {
      title: t.profile.helpTitle,
      subtitle: t.profile.helpSub,
      icon: 'help-circle-outline',
      onPress: () => navigation.navigate(ROUTES.HELP),
    },
  ];

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        contentContainerStyle={{ padding: layout.screenPadding, paddingBottom: spacing.xl }}
        showsVerticalScrollIndicator={false}
      >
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
              onPress={() => setEditing((v) => !v)}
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
            <View style={{ marginTop: spacing.md, gap: spacing.sm + 4 }}>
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
              <Button title={t.profile.saveProfile} icon="checkmark-outline" onPress={handleSave} fullWidth />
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
