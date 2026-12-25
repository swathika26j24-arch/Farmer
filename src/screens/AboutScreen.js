import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, ScreenContainer, StatusBadge } from '../components';
import { APP_CONFIG, ROUTES } from '../constants';
import { NON_GOV_DISCLAIMER, PRIVACY_POINTS, SCHEMES_DATASET_META } from '../data';
import { useTheme } from '../hooks';
import { formatDate } from '../utils';

export function AboutContent({ navigation, showHelpButton = true }) {
  const { colors, radius, spacing, typography } = useTheme();

  const openPortal = async (url) => {
    try {
      const ok = await Linking.canOpenURL(url);
      if (ok) await Linking.openURL(url);
      else Alert.alert('Official Portal', url);
    } catch {
      Alert.alert('Unable to open link', url);
    }
  };

  return (
    <View>
      {/* Brand Card */}
      <Card variant="accent" padding="lg" style={{ alignItems: 'center', marginBottom: spacing.md }}>
        <View
          style={[
            styles.logoCircle,
            { backgroundColor: colors.cream, borderRadius: radius.full },
          ]}
        >
          <Ionicons name="leaf" size={34} color={colors.primaryDark} />
        </View>
        <Text
          style={[
            typography.textVariants.title,
            { color: colors.white, marginTop: spacing.sm + 2 },
          ]}
        >
          {APP_CONFIG.name}
        </Text>
        <Text
          style={[
            typography.textVariants.caption,
            { color: 'rgba(250,246,236,0.85)', marginTop: 2 },
          ]}
        >
          Version {APP_CONFIG.version} · Independent Farmer Guidance App
        </Text>
        <View style={styles.metaRow}>
          <StatusBadge label={`Dataset ${SCHEMES_DATASET_META.version}`} tone="neutral" />
          <StatusBadge
            label={`Reviewed ${formatDate(SCHEMES_DATASET_META.lastReviewed)}`}
            tone="neutral"
          />
        </View>
      </Card>

      {/* Non-Government-Affiliation Disclaimer */}
      <Card
        variant="cream"
        style={{
          backgroundColor: colors.secondaryLight,
          borderColor: colors.secondary,
          borderWidth: 1.5,
          marginBottom: spacing.md,
        }}
      >
        <View style={styles.sectionHeader}>
          <Ionicons name="warning-outline" size={20} color={colors.secondary} />
          <Text style={[typography.textVariants.subheading, { color: colors.text, flex: 1 }]}>
            Non-Government Affiliation Disclaimer
          </Text>
        </View>
        <Text style={[typography.textVariants.body, { color: colors.text, lineHeight: 21 }]}>
          {NON_GOV_DISCLAIMER}
        </Text>
      </Card>

      {/* Privacy & Local Storage */}
      <Card variant="elevated" style={{ marginBottom: spacing.md }}>
        <View style={styles.sectionHeader}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
          <Text style={[typography.textVariants.subheading, { color: colors.text }]}>
            Privacy & Data Practices
          </Text>
        </View>
        <View style={{ gap: 12 }}>
          {PRIVACY_POINTS.map((item) => (
            <View key={item.id} style={styles.privacyRow}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: colors.primaryLight, borderRadius: radius.md },
                ]}
              >
                <Ionicons name={item.icon} size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                  {item.title}
                </Text>
                <Text
                  style={[
                    typography.textVariants.caption,
                    { color: colors.textSecondary, marginTop: 2, lineHeight: 18 },
                  ]}
                >
                  {item.description}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Card>

      {/* Sample Data Notice */}
      <Card variant="cream" style={{ marginBottom: spacing.md }}>
        <View style={styles.sectionHeader}>
          <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
          <Text style={[typography.textVariants.subheading, { color: colors.text }]}>
            About Scheme Data
          </Text>
        </View>
        <Text
          style={[
            typography.textVariants.caption,
            { color: colors.textSecondary, lineHeight: 19, marginBottom: spacing.sm },
          ]}
        >
          {SCHEMES_DATASET_META.notice}
        </Text>
        <Button
          title="Visit myScheme.gov.in"
          icon="open-outline"
          variant="outline"
          size="sm"
          onPress={() => openPortal('https://www.myscheme.gov.in')}
          fullWidth
        />
      </Card>

      {showHelpButton && navigation ? (
        <Button
          title="Open Official Resources & FAQs"
          icon="help-circle-outline"
          onPress={() => navigation.navigate(ROUTES.HELP)}
          fullWidth
        />
      ) : null}
    </View>
  );
}

export function AboutScreen({ navigation }) {
  const { layout, spacing } = useTheme();
  return (
    <ScreenContainer padded={false}>
      <ScrollView
        contentContainerStyle={{
          padding: layout.screenPadding,
          paddingBottom: spacing.xxl,
        }}
        showsVerticalScrollIndicator={false}
      >
        <AboutContent navigation={navigation} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  logoCircle: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  iconBox: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
});
