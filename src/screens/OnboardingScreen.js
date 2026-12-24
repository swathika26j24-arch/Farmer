import { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, StatusBadge } from '../components';
import { useTheme, useTranslation } from '../hooks';

const SLIDE_META = {
  discovery: {
    icon: 'leaf-outline',
    accentIcon: 'search-outline',
    tone: 'primary',
  },
  eligibility: {
    icon: 'shield-checkmark-outline',
    accentIcon: 'checkmark-done-outline',
    tone: 'success',
  },
  compare: {
    icon: 'git-compare-outline',
    accentIcon: 'analytics-outline',
    tone: 'warning',
  },
};

export function OnboardingScreen({ onComplete }) {
  const { width } = useWindowDimensions();
  const { colors, isDark, layout, radius, spacing, typography } = useTheme();
  const { t, language, setLanguage } = useTranslation();

  const listRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = useMemo(
    () => [
      { key: 'language', type: 'language' },
      ...t.onboarding.slides.map((s) => ({ ...s, type: 'feature' })),
    ],
    [t]
  );

  const isLast = activeIndex === slides.length - 1;

  const goToIndex = (nextIndex) => {
    if (nextIndex < 0 || nextIndex >= slides.length) return;
    setActiveIndex(nextIndex);
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
  };

  const handleMomentumEnd = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const idx = Math.round(offsetX / width);
    if (idx >= 0 && idx < slides.length && idx !== activeIndex) {
      setActiveIndex(idx);
    }
  };

  const languageCards = [
    {
      id: 'en',
      title: t.onboarding.englishLabel,
      subtitle: t.onboarding.englishDesc,
      badge: 'EN',
    },
    {
      id: 'ta',
      title: t.onboarding.tamilLabel,
      subtitle: t.onboarding.tamilDesc,
      badge: 'த',
    },
  ];

  const renderSlide = ({ item }) => {
    if (item.type === 'language') {
      return (
        <View style={{ width, flex: 1 }}>
          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: layout.screenPadding,
              paddingTop: spacing.md,
              paddingBottom: spacing.lg,
              flexGrow: 1,
              justifyContent: 'center',
            }}
            showsVerticalScrollIndicator={false}
          >
            <View style={{ alignItems: 'center', marginBottom: spacing.lg }}>
              <View
                style={[
                  styles.heroEmblem,
                  {
                    backgroundColor: colors.primaryLight,
                    borderColor: colors.border,
                    borderRadius: radius.full,
                    marginBottom: spacing.md,
                  },
                ]}
              >
                <Ionicons name="language-outline" size={44} color={colors.primary} />
              </View>
              <StatusBadge label={t.onboarding.languageBadge} tone="primary" />
              <Text
                style={[
                  typography.textVariants.title,
                  { color: colors.text, textAlign: 'center', marginTop: spacing.sm + 2 },
                ]}
              >
                {t.onboarding.languageTitle}
              </Text>
              <Text
                style={[
                  typography.textVariants.body,
                  {
                    color: colors.textSecondary,
                    textAlign: 'center',
                    marginTop: spacing.xs + 2,
                    maxWidth: 320,
                  },
                ]}
              >
                {t.onboarding.languageSubtitle}
              </Text>
            </View>

            <View style={{ gap: spacing.sm + 4 }}>
              {languageCards.map((lang) => {
                const selected = language === lang.id;
                return (
                  <Card
                    key={lang.id}
                    variant={selected ? 'elevated' : 'outlined'}
                    onPress={() => setLanguage(lang.id)}
                    style={{
                      borderColor: selected ? colors.primary : colors.border,
                      borderWidth: selected ? 2 : 1,
                      backgroundColor: selected ? colors.surface : colors.creamSoft,
                    }}
                  >
                    <View style={styles.langRow}>
                      <View
                        style={[
                          styles.langBadge,
                          {
                            backgroundColor: selected ? colors.primary : colors.creamDeep,
                            borderRadius: radius.md,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            typography.textVariants.heading,
                            { color: selected ? colors.textOnPrimary : colors.primary },
                          ]}
                        >
                          {lang.badge}
                        </Text>
                      </View>
                      <View style={styles.langText}>
                        <Text style={[typography.textVariants.heading, { color: colors.text }]}>
                          {lang.title}
                        </Text>
                        <Text
                          style={[
                            typography.textVariants.caption,
                            { color: colors.textSecondary, marginTop: 2 },
                          ]}
                        >
                          {lang.subtitle}
                        </Text>
                      </View>
                      <Ionicons
                        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={26}
                        color={selected ? colors.primary : colors.textMuted}
                      />
                    </View>
                  </Card>
                );
              })}
            </View>
          </ScrollView>
        </View>
      );
    }

    const meta = SLIDE_META[item.key] || SLIDE_META.discovery;

    return (
      <View style={{ width, flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: layout.screenPadding,
            paddingTop: spacing.md,
            paddingBottom: spacing.lg,
            flexGrow: 1,
            justifyContent: 'center',
          }}
          showsVerticalScrollIndicator={false}
        >
          <Card variant="accent" padding="lg" style={{ alignItems: 'center', marginBottom: spacing.md }}>
            <View
              style={[
                styles.illustrationRing,
                {
                  borderRadius: radius.full,
                  backgroundColor: 'rgba(250, 246, 236, 0.14)',
                  borderColor: 'rgba(250, 246, 236, 0.25)',
                },
              ]}
            >
              <View
                style={[
                  styles.illustrationInner,
                  {
                    borderRadius: radius.full,
                    backgroundColor: colors.cream,
                  },
                ]}
              >
                <Ionicons name={meta.icon} size={46} color={colors.primaryDark} />
              </View>
            </View>

            <View
              style={[
                styles.featureChip,
                {
                  backgroundColor: 'rgba(250, 246, 236, 0.16)',
                  borderRadius: radius.full,
                  marginTop: spacing.md,
                },
              ]}
            >
              <Ionicons name={meta.accentIcon} size={14} color={colors.cream} />
              <Text
                style={[
                  typography.textVariants.caption,
                  { color: colors.cream, fontWeight: typography.weights.semibold },
                ]}
              >
                {item.badge}
              </Text>
            </View>
          </Card>

          <Card variant="elevated" padding="lg">
            <Text style={[typography.textVariants.title, { color: colors.text }]}>
              {item.title}
            </Text>
            <Text
              style={[
                typography.textVariants.body,
                { color: colors.textSecondary, marginTop: spacing.sm, lineHeight: 22 },
              ]}
            >
              {item.description}
            </Text>

            <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
              {item.points.map((pt, idx) => (
                <View key={idx} style={styles.pointRow}>
                  <View
                    style={[
                      styles.pointIcon,
                      { backgroundColor: colors.primaryLight, borderRadius: radius.full },
                    ]}
                  >
                    <Ionicons name="checkmark" size={14} color={colors.primary} />
                  </View>
                  <Text
                    style={[
                      typography.textVariants.bodyStrong,
                      { color: colors.text, flex: 1 },
                    ]}
                  >
                    {pt}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        </ScrollView>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.cream }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View
        style={[
          styles.topBar,
          { paddingHorizontal: layout.screenPadding, paddingVertical: spacing.sm },
        ]}
      >
        <View style={styles.brandRow}>
          <View
            style={[
              styles.miniLogo,
              { backgroundColor: colors.primaryDark, borderRadius: radius.sm },
            ]}
          >
            <Ionicons name="leaf" size={16} color={colors.cream} />
          </View>
          <Text style={[typography.textVariants.subheading, { color: colors.text }]}>
            {t.common.appName}
          </Text>
        </View>

        <View style={styles.topRight}>
          <View
            style={[
              styles.langSwitch,
              {
                backgroundColor: colors.creamDeep,
                borderColor: colors.border,
                borderRadius: radius.full,
              },
            ]}
          >
            {['en', 'ta'].map((code) => {
              const active = language === code;
              return (
                <Pressable
                  key={code}
                  onPress={() => setLanguage(code)}
                  style={[
                    styles.langSwitchBtn,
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
                    {code === 'en' ? 'EN' : 'த'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {!isLast ? (
            <Pressable onPress={onComplete} hitSlop={8}>
              <Text style={[typography.textVariants.label, { color: colors.textSecondary }]}>
                {t.common.skip}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(item) => item.key}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        style={styles.pager}
      />

      <View
        style={[
          styles.footer,
          {
            paddingHorizontal: layout.screenPadding,
            paddingTop: spacing.sm,
            paddingBottom: spacing.md,
            borderTopColor: colors.border,
            backgroundColor: colors.surface,
          },
        ]}
      >
        <View style={styles.dotsRow}>
          {slides.map((s, i) => {
            const active = i === activeIndex;
            return (
              <Pressable key={s.key} onPress={() => goToIndex(i)} hitSlop={8}>
                <View
                  style={{
                    height: 8,
                    width: active ? 24 : 8,
                    borderRadius: 4,
                    backgroundColor: active ? colors.primary : colors.borderStrong,
                  }}
                />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.btnRow}>
          {activeIndex > 0 ? (
            <Button
              title={t.common.back}
              variant="cream"
              onPress={() => goToIndex(activeIndex - 1)}
              style={styles.backBtn}
            />
          ) : null}

          <Button
            title={
              activeIndex === 0
                ? t.common.continue
                : isLast
                  ? t.common.getStarted
                  : t.common.next
            }
            iconRight={isLast ? 'arrow-forward' : 'chevron-forward'}
            onPress={() => (isLast ? onComplete() : goToIndex(activeIndex + 1))}
            style={styles.nextBtn}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniLogo: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  langSwitch: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 2,
  },
  langSwitchBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pager: {
    flex: 1,
  },
  heroEmblem: {
    width: 96,
    height: 96,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  langBadge: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langText: {
    flex: 1,
  },
  illustrationRing: {
    width: 128,
    height: 128,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationInner: {
    width: 92,
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pointIcon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  backBtn: {
    minWidth: 104,
  },
  nextBtn: {
    flex: 1,
  },
});
