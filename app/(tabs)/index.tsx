import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  I18nManager,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Sparkles,
  UserPlus,
  ImagePlus,
  Play,
  BookOpen,
  Wand2,
} from 'lucide-react-native';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { useCharacters } from '@/app/_layout';
import { createDefaultCharacter } from '@/lib/storage';
import { colors, fonts, radius } from '@/constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { characters, upsertCharacter, settings } = useCharacters();
  const [demo] = useState(() => createDefaultCharacter('الشخصية الترحيبية'));

  const featured = characters[0] ?? demo;
  const animation = featured.animations.find((a) => a.id === featured.activeAnimationId) ?? featured.animations[0];

  const actions = [
    {
      title: 'إنشاء شخصية جديدة',
      subtitle: 'ابدأ بشخصية جاهزة وعدّلها كما تشاء',
      icon: UserPlus,
      color: colors.primary,
      onPress: () => {
        const c = createDefaultCharacter('شخصيتي');
        upsertCharacter(c);
        router.push({ pathname: '/animate', params: { id: c.id } });
      },
    },
    {
      title: 'استيراد صور من الهاتف',
      subtitle: 'قطع شخصيتك من معرض الصور',
      icon: ImagePlus,
      color: colors.accent,
      onPress: () => router.push('/import'),
    },
    {
      title: 'إدارة الشخصيات',
      subtitle: `${characters.length} شخصية محفوظة على هاتفك`,
      icon: Sparkles,
      color: colors.warning,
      onPress: () => router.push('/(tabs)/characters'),
    },
    {
      title: 'دليل الاستخدام',
      subtitle: 'تعلّم كيفية تحريك شخصياتك خطوة بخطوة',
      icon: BookOpen,
      color: colors.success,
      onPress: () => router.push('/help'),
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>عالم الأنمي المتحرك</Text>
        <Text style={styles.subtitle}>حرّك شخصياتك الأنمي وأطلق حيويتها على هاتفك</Text>
      </View>

      <View style={styles.stage}>
        <AnimatedCharacter
          character={featured}
          animation={animation}
          size={280}
          sensitivity={settings.sensitivity}
        />
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
            <Play size={12} color={colors.accent} />
            <Text style={[styles.badgeText, { color: colors.accent }]}>العرض المباشر يعمل الآن</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
            <Wand2 size={12} color={colors.primary} />
            <Text style={[styles.badgeText, { color: colors.primary }]}>{featured.name}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        {actions.map((a) => (
          <Pressable
            key={a.title}
            onPress={a.onPress}
            android_ripple={{ color: colors.border }}
            style={({ pressed }) => [styles.actionCard, pressed && { opacity: 0.8 }]}
          >
            <View style={[styles.actionIcon, { backgroundColor: `${a.color}22` }]}>
              <a.icon size={22} color={a.color} strokeWidth={2} />
            </View>
            <View style={styles.actionTextWrap}>
              <Text style={styles.actionTitle}>{a.title}</Text>
              <Text style={styles.actionSubtitle}>{a.subtitle}</Text>
            </View>
            <Text style={styles.chevron}>‹</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.offlineNote}>
        <Text style={styles.offlineNoteText}>
          يعمل التطبيق دون إنترنت بالكامل، وكل بياناتك محفوظة على هاتفك فقط.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  header: { marginTop: 60, marginBottom: 16 },
  title: {
    fontSize: 28,
    fontFamily: fonts.bold,
    color: colors.text,
    textAlign: 'right',
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textDim,
    textAlign: 'right',
    lineHeight: 21,
    marginTop: 4,
  },
  stage: {
    backgroundColor: colors.bgSoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  badgeRow: { flexDirection: 'row-reverse', gap: 8, marginTop: 8 },
  badge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  badgeText: { fontSize: 11, fontFamily: fonts.medium },
  actions: { gap: 10 },
  actionCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 12,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextWrap: { flex: 1 },
  actionTitle: { fontSize: 15, fontFamily: fonts.bold, color: colors.text, textAlign: 'right' },
  actionSubtitle: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textDim,
    textAlign: 'right',
    marginTop: 2,
  },
  chevron: { color: colors.textDim, fontSize: 22, marginTop: -4 },
  offlineNote: {
    marginTop: 16,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: 12,
  },
  offlineNoteText: {
    color: colors.accent,
    fontSize: 12,
    fontFamily: fonts.medium,
    textAlign: 'right',
    lineHeight: 19,
  },
});
