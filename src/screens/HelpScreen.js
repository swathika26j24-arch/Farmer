import { useMemo, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, ScreenContainer, SearchBar, StatusBadge } from '../components';
import {
  FAQS,
  GLOSSARY,
  NON_GOV_DISCLAIMER,
  OFFICIAL_RESOURCES,
  QUICK_HELP_GUIDES,
} from '../data';
import { useTheme } from '../hooks';
import { AboutContent } from './AboutScreen';

const TABS = [
  { id: 'help', label: 'Help & Links', icon: 'book-outline' },
  { id: 'faq', label: 'FAQ', icon: 'help-circle-outline' },
  { id: 'about', label: 'About', icon: 'information-circle-outline' },
];

export function HelpScreen({ navigation, route }) {
  const { colors, layout, radius, spacing, typography } = useTheme();
  const [activeTab, setActiveTab] = useState(
    route.params?.initialTab || (route.params?.topicId ? 'faq' : 'help')
  );
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState(() => {
    const match = route.params?.topicId
      ? FAQS.find((f) => f.topic === route.params.topicId)
      : FAQS[0];
    return match ? match.id : null;
  });

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
  }, [query]);

  const openUrl = async (url) => {
    try {
      const ok = await Linking.canOpenURL(url);
      if (ok) await Linking.openURL(url);
      else Alert.alert('Official Portal URL', url);
    } catch {
      Alert.alert('Unable to open link', url);
    }
  };

  const callNumber = async (phone) => {
    const tel = `tel:${phone.replace(/[^0-9+]/g, '')}`;
    try {
      const ok = await Linking.canOpenURL(tel);
      if (ok) await Linking.openURL(tel);
      else Alert.alert('Helpline Number', phone);
    } catch {
      Alert.alert('Helpline Number', phone);
    }
  };

  return (
    <ScreenContainer padded={false}>
      {/* Segmented Tabs: Help / FAQ / About */}
      <View
        style={{
          paddingHorizontal: layout.screenPadding,
          paddingTop: spacing.sm,
          paddingBottom: spacing.xs + 2,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
          backgroundColor: colors.background,
        }}
      >
        <View
          style={[
            styles.tabBar,
            {
              backgroundColor: colors.creamDeep,
              borderColor: colors.border,
              borderRadius: radius.md,
            },
          ]}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[
                  styles.tabBtn,
                  {
                    backgroundColor: active ? colors.surface : 'transparent',
                    borderRadius: radius.sm,
                  },
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={active ? colors.primary : colors.textMuted}
                />
                <Text
                  style={{
                    fontSize: typography.sizes.xs,
                    fontWeight: active ? typography.weights.bold : typography.weights.medium,
                    color: active ? colors.primary : colors.textSecondary,
                  }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: layout.screenPadding,
          paddingBottom: spacing.xxl,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'help' ? (
          <>
            {/* Quick Non-Gov Banner */}
            <Card
              variant="cream"
              padding="sm"
              style={{
                backgroundColor: colors.secondaryLight,
                borderColor: colors.borderStrong,
                marginBottom: spacing.md,
              }}
            >
              <View style={styles.bannerRow}>
                <Ionicons name="shield-outline" size={18} color={colors.secondary} />
                <Text style={[typography.textVariants.caption, { color: colors.text, flex: 1, lineHeight: 18 }]}>
                  {NON_GOV_DISCLAIMER}
                </Text>
              </View>
            </Card>

            {/* Quick Start Guide */}
            <Text style={[typography.textVariants.heading, { color: colors.text, marginBottom: spacing.sm }]}>
              How to Use Kisora
            </Text>
            <Card variant="elevated" padding="none" style={{ marginBottom: spacing.md }}>
              {QUICK_HELP_GUIDES.map((guide, idx) => (
                <View
                  key={guide.step}
                  style={[
                    styles.guideRow,
                    idx < QUICK_HELP_GUIDES.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.guideIcon,
                      { backgroundColor: colors.primaryLight, borderRadius: radius.md },
                    ]}
                  >
                    <Ionicons name={guide.icon} size={18} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                      {guide.step}. {guide.title}
                    </Text>
                    <Text
                      style={[
                        typography.textVariants.caption,
                        { color: colors.textSecondary, marginTop: 2, lineHeight: 18 },
                      ]}
                    >
                      {guide.description}
                    </Text>
                  </View>
                </View>
              ))}
            </Card>

            {/* Verified Official Resources */}
            <Text style={[typography.textVariants.heading, { color: colors.text, marginBottom: spacing.xs }]}>
              Official Government Resources
            </Text>
            <Text
              style={[
                typography.textVariants.caption,
                { color: colors.textSecondary, marginBottom: spacing.sm },
              ]}
            >
              Direct links to primary .gov.in / .nic.in portals and public farmer helplines.
            </Text>

            <View style={{ gap: spacing.sm, marginBottom: spacing.md }}>
              {OFFICIAL_RESOURCES.map((res) => (
                <Card key={res.id} variant="elevated" padding="sm">
                  <View style={styles.resTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                        {res.name}
                      </Text>
                      <Text
                        style={[
                          typography.textVariants.caption,
                          { color: colors.textSecondary, marginTop: 2 },
                        ]}
                      >
                        {res.description}
                      </Text>
                    </View>
                    <StatusBadge label={res.verifiedLabel} tone="success" />
                  </View>

                  <View style={[styles.resActions, { marginTop: spacing.sm }]}>
                    {res.url ? (
                      <Button
                        title="Open Portal"
                        icon="open-outline"
                        variant="outline"
                        size="sm"
                        onPress={() => openUrl(res.url)}
                        style={{ flex: 1 }}
                      />
                    ) : null}
                    {res.phone ? (
                      <Button
                        title={`Call ${res.phone}`}
                        icon="call-outline"
                        variant="cream"
                        size="sm"
                        onPress={() => callNumber(res.phone)}
                        style={{ flex: 1 }}
                      />
                    ) : null}
                  </View>
                </Card>
              ))}
            </View>

            {/* Glossary */}
            <Text style={[typography.textVariants.heading, { color: colors.text, marginBottom: spacing.sm }]}>
              Farmer Glossary
            </Text>
            <Card variant="elevated" padding="none">
              {GLOSSARY.map((item, idx) => (
                <View
                  key={item.term}
                  style={[
                    styles.glossaryRow,
                    idx < GLOSSARY.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[typography.textVariants.bodyStrong, { color: colors.primary }]}>
                    {item.term}
                  </Text>
                  <Text
                    style={[
                      typography.textVariants.caption,
                      { color: colors.textSecondary, marginTop: 2, lineHeight: 18 },
                    ]}
                  >
                    {item.definition}
                  </Text>
                </View>
              ))}
            </Card>
          </>
        ) : null}

        {activeTab === 'faq' ? (
          <>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Search frequently asked questions..."
            />

            <Text
              style={[
                typography.textVariants.heading,
                { color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
              ]}
            >
              Frequently Asked Questions
            </Text>

            {filteredFaqs.length === 0 ? (
              <EmptyState
                icon="help-circle-outline"
                title="No FAQs found"
                message="Try searching for offline, compare, documents, privacy, or eligibility."
                actionLabel="Clear Search"
                onAction={() => setQuery('')}
              />
            ) : (
              <Card variant="elevated" padding="none">
                {filteredFaqs.map((faq, idx) => {
                  const open = expandedId === faq.id;
                  return (
                    <Pressable
                      key={faq.id}
                      onPress={() => setExpandedId(open ? null : faq.id)}
                      style={[
                        styles.faqRow,
                        idx < filteredFaqs.length - 1 && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: colors.border,
                        },
                      ]}
                    >
                      <View style={styles.faqHeader}>
                        <Text style={[typography.textVariants.bodyStrong, { color: colors.text, flex: 1 }]}>
                          {faq.question}
                        </Text>
                        <Ionicons
                          name={open ? 'chevron-up' : 'chevron-down'}
                          size={18}
                          color={colors.textMuted}
                        />
                      </View>
                      {open ? (
                        <Text
                          style={[
                            typography.textVariants.body,
                            { color: colors.textSecondary, marginTop: spacing.sm, lineHeight: 21 },
                          ]}
                        >
                          {faq.answer}
                        </Text>
                      ) : null}
                    </Pressable>
                  );
                })}
              </Card>
            )}
          </>
        ) : null}

        {activeTab === 'about' ? (
          <AboutContent navigation={navigation} showHelpButton={false} />
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    padding: 3,
    borderWidth: 1,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 5,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  guideRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
  },
  guideIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  resActions: {
    flexDirection: 'row',
    gap: 8,
  },
  glossaryRow: {
    padding: 14,
  },
  faqRow: {
    padding: 14,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
});
