import { useEffect } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, PrimaryButton, ScreenContainer, StatusBadge } from '../components';
import { ROUTES } from '../constants';
import { useHistory, useSchemes, useSettings } from '../hooks';
import { getSchemeById } from '../services';
import { radius, spacing, typography } from '../theme';

export function ApplicationGuideScreen({ navigation, route }) {
  const { schemeId } = route.params || {};
  const { themeColors } = useSettings();
  const { schemes, guideProgress, toggleDocumentCheck, toggleStepComplete } = useSchemes();
  const { addHistoryEntry } = useHistory();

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

  if (!scheme) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="list-outline"
          title="No scheme selected"
          message="Open any scheme's details to launch its interactive document and application checklist."
          actionLabel="Browse Schemes"
          onAction={() => navigation.navigate(ROUTES.MAIN_TABS, { screen: ROUTES.SCHEMES })}
        />
      </ScreenContainer>
    );
  }

  const progress = guideProgress[scheme.id] || { checkedDocumentIds: [], completedSteps: [] };
  const totalItems = scheme.requiredDocuments.length + scheme.applicationSteps.length;
  const doneItems = progress.checkedDocumentIds.length + progress.completedSteps.length;
  const pct = totalItems === 0 ? 0 : Math.round((doneItems / totalItems) * 100);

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

  return (
    <ScreenContainer padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.progressCard,
            { backgroundColor: themeColors.surface, borderColor: themeColors.border },
          ]}
        >
          <View style={styles.progressTop}>
            <Text style={[styles.title, { color: themeColors.text }]}>{scheme.shortTitle} Guide</Text>
            <StatusBadge
              label={`${pct}% Ready`}
              tone={pct === 100 ? 'success' : 'primary'}
            />
          </View>
          <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
            {doneItems} of {totalItems} checklist items completed (saved offline)
          </Text>
          <View style={[styles.track, { backgroundColor: themeColors.surfaceMuted }]}>
            <View
              style={[
                styles.fill,
                { width: `${pct}%`, backgroundColor: themeColors.primary },
              ]}
            />
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: themeColors.surface, borderColor: themeColors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            1. Document Checklist
          </Text>
          {scheme.requiredDocuments.map((doc) => {
            const checked = progress.checkedDocumentIds.includes(doc.id);
            return (
              <Pressable
                key={doc.id}
                onPress={() => toggleDocumentCheck(scheme.id, doc.id)}
                style={[styles.checkRow, { borderBottomColor: themeColors.border }]}
              >
                <Ionicons
                  name={checked ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={checked ? themeColors.primary : themeColors.textMuted}
                />
                <View style={styles.checkBody}>
                  <Text
                    style={[
                      styles.checkTitle,
                      {
                        color: checked ? themeColors.textMuted : themeColors.text,
                        textDecorationLine: checked ? 'line-through' : 'none',
                      },
                    ]}
                  >
                    {doc.label} {doc.required ? '*' : '(Optional)'}
                  </Text>
                  <Text style={[styles.checkNotes, { color: themeColors.textSecondary }]}>
                    {doc.notes}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: themeColors.surface, borderColor: themeColors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            2. Step-by-Step Application
          </Text>
          {scheme.applicationSteps.map((item) => {
            const done = progress.completedSteps.includes(item.step);
            return (
              <Pressable
                key={item.step}
                onPress={() => toggleStepComplete(scheme.id, item.step)}
                style={[styles.stepRow, { borderBottomColor: themeColors.border }]}
              >
                <View
                  style={[
                    styles.stepBadge,
                    {
                      backgroundColor: done ? themeColors.primary : themeColors.primaryLight,
                    },
                  ]}
                >
                  {done ? (
                    <Ionicons name="checkmark" size={14} color={themeColors.white} />
                  ) : (
                    <Text style={[styles.stepNum, { color: themeColors.primary }]}>{item.step}</Text>
                  )}
                </View>
                <View style={styles.checkBody}>
                  <View style={styles.stepHeader}>
                    <Text
                      style={[
                        styles.checkTitle,
                        {
                          color: done ? themeColors.textMuted : themeColors.text,
                          textDecorationLine: done ? 'line-through' : 'none',
                        },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <StatusBadge label={item.channel} tone="neutral" />
                  </View>
                  <Text style={[styles.checkNotes, { color: themeColors.textSecondary }]}>
                    {item.description}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton
          title="Open Official Application Portal"
          icon="open-outline"
          onPress={openPortal}
          style={styles.cta}
        />
        <PrimaryButton
          title="Need Help? View FAQs"
          icon="help-circle-outline"
          variant="outline"
          onPress={() => navigation.navigate(ROUTES.HELP, { topicId: 'official' })}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  progressCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    fontSize: typography.sizes.xs,
    marginBottom: spacing.sm,
  },
  track: {
    height: 8,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNum: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  checkBody: {
    flex: 1,
  },
  checkTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    flexShrink: 1,
  },
  checkNotes: {
    fontSize: typography.sizes.xs,
    lineHeight: 18,
    marginTop: 2,
  },
  cta: {
    marginBottom: spacing.sm,
  },
});
