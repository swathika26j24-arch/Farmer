import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, ScreenContainer, SearchBar } from '../components';
import { APP_CONFIG } from '../constants';
import { FAQS, GLOSSARY } from '../data';
import { useSettings } from '../hooks';
import { radius, spacing, typography } from '../theme';

export function HelpScreen({ route }) {
  const { themeColors } = useSettings();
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

  return (
    <ScreenContainer padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search help topics & FAQs..."
        />

        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
          Frequently Asked Questions
        </Text>

        {filteredFaqs.length === 0 ? (
          <EmptyState
            icon="help-circle-outline"
            title="No help articles found"
            message="Try searching with a different keyword like offline, documents, or compare."
          />
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: themeColors.surface, borderColor: themeColors.border },
            ]}
          >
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
                      borderBottomColor: themeColors.border,
                    },
                  ]}
                >
                  <View style={styles.faqHeader}>
                    <Text style={[styles.faqQuestion, { color: themeColors.text }]}>
                      {faq.question}
                    </Text>
                    <Ionicons
                      name={open ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={themeColors.textMuted}
                    />
                  </View>
                  {open ? (
                    <Text style={[styles.faqAnswer, { color: themeColors.textSecondary }]}>
                      {faq.answer}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}

        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Glossary</Text>
        <View
          style={[
            styles.card,
            { backgroundColor: themeColors.surface, borderColor: themeColors.border },
          ]}
        >
          {GLOSSARY.map((item, idx) => (
            <View
              key={item.term}
              style={[
                styles.glossaryRow,
                idx < GLOSSARY.length - 1 && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: themeColors.border,
                },
              ]}
            >
              <Text style={[styles.term, { color: themeColors.primary }]}>{item.term}</Text>
              <Text style={[styles.definition, { color: themeColors.textSecondary }]}>
                {item.definition}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.infoCard,
            { backgroundColor: themeColors.primaryLight, borderColor: themeColors.border },
          ]}
        >
          <Ionicons name="information-circle-outline" size={20} color={themeColors.primary} />
          <Text style={[styles.infoText, { color: themeColors.text }]}>
            {APP_CONFIG.name} v{APP_CONFIG.version} is an independent guidance app. Always verify
            deadlines and official rules at government portals or your nearest CSC / Agriculture
            Extension Office.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  faqRow: {
    padding: spacing.md,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  faqQuestion: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  faqAnswer: {
    fontSize: typography.sizes.sm,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  glossaryRow: {
    padding: spacing.md,
  },
  term: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  definition: {
    fontSize: typography.sizes.xs,
    lineHeight: 18,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginTop: spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    lineHeight: 18,
  },
});
