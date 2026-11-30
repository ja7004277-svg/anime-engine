import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { Gauge, Info, MonitorSmartphone, Trash2, Sparkles, FlipHorizontal } from 'lucide-react-native';
import { useCharacters } from '@/app/_layout';
import { AppSettings } from '@/types/character';
import { colors, fonts, radius } from '@/constants/theme';

const QUALITY_LABELS: Record<AppSettings['quality'], string> = {
  low: 'منخفضة (أجهزة ضعيفة)',
  medium: 'متوسطة',
  high: 'عالية',
};

export default function SettingsScreen() {
  const { settings, updateSettings, characters, setCharacters } = useCharacters();
  const [confirming, setConfirming] = useState(false);

  const qualityOrder: AppSettings['quality'][] = ['low', 'medium', 'high'];

  const handleReset = () => {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 4000);
      return;
    }
    setConfirming(false);
    setCharacters([]);
    Alert.alert('تم', 'حُذفت جميع الشخصيات من هذا الهاتف.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>الإعدادات</Text>
        <Text style={styles.subtitle}>اضبط سلوك التطبيق بما يناسب هاتفك</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Gauge size={18} color={colors.primary} />
          <Text style={styles.cardTitle}>حساسية الحركة</Text>
        </View>
        <Text style={styles.cardDesc}>كلما زادت القيمة، كانت حركات الشخصية أوضح وأسرع.</Text>
        <View style={styles.segmentRow}>
          {([0.5, 1, 1.5, 2] as const).map((v) => (
            <Pressable
              key={v}
              style={[styles.segment, settings.sensitivity === v && styles.segmentActive]}
              onPress={() => updateSettings({ sensitivity: v })}
            >
              <Text style={[styles.segmentText, settings.sensitivity === v && styles.segmentTextActive]}>
                {v === 0.5 ? 'نصف' : v === 1 ? 'عادي' : v === 1.5 ? 'عالي' : 'أقصى'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MonitorSmartphone size={18} color={colors.accent} />
          <Text style={styles.cardTitle}>جودة العرض</Text>
        </View>
        <View style={styles.segmentRow}>
          {qualityOrder.map((q) => (
            <Pressable
              key={q}
              style={[styles.segment, settings.quality === q && styles.segmentActive]}
              onPress={() => updateSettings({ quality: q })}
            >
              <Text style={[styles.segmentText, settings.quality === q && styles.segmentTextActive]}>
                {QUALITY_LABELS[q].split(' ')[0]}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.cardDesc}>
          الجودة المنخفضة توفّر البطارية على الهواتف ذات الإمكانات المحدودة.
        </Text>
      </View>

      <Pressable
        style={styles.card}
        onPress={() => updateSettings({ mirrorMode: !settings.mirrorMode })}
      >
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardHeader}>
            <FlipHorizontal size={18} color={colors.success} />
            <View>
              <Text style={styles.cardTitle}>وضع المرآة</Text>
              <Text style={styles.cardDesc}>اعكس اتجاه حركة الشخصية أفقيًا.</Text>
            </View>
          </View>
          <View style={[styles.toggle, settings.mirrorMode && styles.toggleOn]}>
            <View style={[styles.toggleDot, settings.mirrorMode && styles.toggleDotOn]} />
          </View>
        </View>
      </Pressable>

      <Pressable
        style={styles.card}
        onPress={() => updateSettings({ showFps: !settings.showFps })}
      >
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardHeader}>
            <Info size={18} color={colors.warning} />
            <View>
              <Text style={styles.cardTitle}>عرض عدّاد الأداء</Text>
              <Text style={styles.cardDesc}>أظهر مؤشر سلاسة الحركة أثناء التشغيل.</Text>
            </View>
          </View>
          <View style={[styles.toggle, settings.showFps && styles.toggleOn]}>
            <View style={[styles.toggleDot, settings.showFps && styles.toggleDotOn]} />
          </View>
        </View>
      </Pressable>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Sparkles size={18} color={colors.textDim} />
          <Text style={styles.cardTitle}>حول التطبيق</Text>
        </View>
        <Text style={styles.aboutText}>عالم الأنمي المتحرك — الإصدار 1.0.0</Text>
        <Text style={styles.cardDesc}>
          يعمل التطبيق دون إنترنت بالكامل، ولا يُرسل أي بيانات إلى أي خادم. جميع الشخصيات
          والإعدادات ({characters.length} شخصية) محفوظة محليًا على هاتفك.
        </Text>
      </View>

      <Pressable style={[styles.dangerBtn, confirming && styles.dangerBtnArmed]} onPress={handleReset}>
        <Trash2 size={17} color={confirming ? '#fff' : colors.error} />
        <Text style={[styles.dangerText, confirming && { color: '#fff' }]}>
          {confirming ? 'اضغط مرة أخرى للتأكيد' : 'حذف جميع الشخصيات'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 40 },
  header: { marginTop: 56, marginBottom: 18 },
  title: { fontSize: 26, fontFamily: fonts.bold, color: colors.text, textAlign: 'right' },
  subtitle: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textDim,
    textAlign: 'right',
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, flex: 1 },
  cardHeaderRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 15, fontFamily: fonts.bold, color: colors.text, textAlign: 'right' },
  cardDesc: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.textDim,
    textAlign: 'right',
    lineHeight: 19,
    marginTop: 6,
  },
  segmentRow: { flexDirection: 'row-reverse', gap: 8, marginTop: 12 },
  segment: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.sm,
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  segmentActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  segmentText: { fontSize: 12, fontFamily: fonts.medium, color: colors.textDim },
  segmentTextActive: { color: colors.primary },
  toggle: {
    width: 46,
    height: 26,
    borderRadius: radius.full,
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  toggleDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.textDim,
    alignSelf: 'flex-start',
  },
  toggleDotOn: { backgroundColor: colors.primary, alignSelf: 'flex-end' },
  aboutText: { fontSize: 13, fontFamily: fonts.bold, color: colors.text, textAlign: 'right', marginTop: 8 },
  dangerBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.md,
    paddingVertical: 13,
    marginTop: 8,
  },
  dangerBtnArmed: { backgroundColor: colors.error },
  dangerText: { color: colors.error, fontFamily: fonts.bold, fontSize: 14 },
});
