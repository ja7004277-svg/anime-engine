import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import {
  UserPlus,
  ImagePlus,
  Play,
  Layers,
  Settings,
  WifiOff,
  ShieldCheck,
} from 'lucide-react-native';
import { colors, fonts, radius } from '@/constants/theme';

interface HelpSection {
  icon: typeof UserPlus;
  color: string;
  title: string;
  steps: string[];
}

const SECTIONS: HelpSection[] = [
  {
    icon: UserPlus,
    color: colors.primary,
    title: 'إنشاء شخصية جديدة',
    steps: [
      'من الشاشة الرئيسية اضغط على زر "إنشاء شخصية جديدة".',
      'تُنشأ شخصية أنمي جاهزة بأجزاء كاملة: شعر، رأس، وجه، جسم، وذراعان.',
      'ستنتقل مباشرة إلى شاشة التحريك لتجربة الحركة فورًا.',
    ],
  },
  {
    icon: ImagePlus,
    color: colors.accent,
    title: 'استيراد صور من الهاتف',
    steps: [
      'افتح شاشة "استيراد الصور" من الشاشة الرئيسية.',
      'اختر الشخصية التي تريد إضافة الصور إليها من قائمة الشخصيات.',
      'حدد نوع القطعة: جسم، رأس/وجه، أو ذراع.',
      'التقط صورة بالكاميرا أو اختر صورة من معرض الهاتف.',
      'بعد إضافة الصور اذهب إلى شاشة التحريك لضبط مواضعها وأحجامها.',
    ],
  },
  {
    icon: Play,
    color: colors.warning,
    title: 'تحريك الشخصية',
    steps: [
      'افتح شاشة التحريك من بطاقة الشخصية في قائمة "الشخصيات".',
      'شاهد المعاينة الحية أعلى الشاشة؛ الشخصية تتحرك دائمًا.',
      'اختر حركة جاهزة أو أضف حركة جديدة بزر الزائد.',
      'اضبط قوة وسرعة التمايل والطَفْر والتأرجح بأزرار الزيادة والنقصان.',
      'استخدم زر الإيقاف المؤقت لتجميد الحركة أثناء الضبط.',
    ],
  },
  {
    icon: Layers,
    color: colors.success,
    title: 'ضبط قطع الشخصية',
    steps: [
      'في شاشة التحريك اختر القطعة من قائمة "قطع الشخصية".',
      'حرّك القطعة بأزرار الاتجاهات الأربعة.',
      'غيّر الحجم والدوران الثابت وقوة التأرجح والتأخر عن الجسم.',
      'ارفع أو أنزل ترتيب الطبقات لأي قطعة لتظهر أمام أو خلف غيرها.',
      'يمكنك حذف أي صورة مستوردة بزر الحذف.',
    ],
  },
  {
    icon: Settings,
    color: colors.primary,
    title: 'الإعدادات والأداء',
    steps: [
      'اضبط حساسية الحركة حسب ذوقك: من النصف إلى الأقصى.',
      'على الهواتف ذات الإمكانات المحدودة اختر جودة عرض منخفضة لتوفير البطارية.',
      'وضع المرآة يعكس اتجاه الحركة أفقيًا.',
      'يمكنك حذف جميع الشخصيات نهائيًا من زر الحذف أسفل الإعدادات.',
    ],
  },
  {
    icon: WifiOff,
    color: colors.accent,
    title: 'العمل دون إنترنت',
    steps: [
      'التطبيق لا يحتاج إلى إنترنت إطلاقًا بعد تثبيته.',
      'لا يوجد تسجيل دخول ولا اتصال بأي خادم خارجي.',
      'جميع الشخصيات والإعدادات تُحفظ محليًا في ذاكرة هاتفك.',
      'يمكنك إغلاق التطبيق وإعادة فتحه وستجد كل شيء كما تركته.',
    ],
  },
  {
    icon: ShieldCheck,
    color: colors.success,
    title: 'خصوصيتك',
    steps: [
      'لا نجمع أي بيانات شخصية منك.',
      'صورك المستوردة تبقى على هاتفك ولا تُرسل لأي مكان.',
      'حذف شخصية يعني حذفها نهائيًا من الهاتف.',
    ],
  },
];

export default function HelpScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>المساعدة</Text>
        <Text style={styles.subtitle}>دليل سريع لاستخدام كل ميزة في التطبيق</Text>
      </View>

      {SECTIONS.map((s) => (
        <View key={s.title} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconWrap, { backgroundColor: `${s.color}22` }]}>
              <s.icon size={18} color={s.color} />
            </View>
            <Text style={styles.cardTitle}>{s.title}</Text>
          </View>
          {s.steps.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={[styles.stepDot, { backgroundColor: s.color }]}>
                <Text style={styles.stepDotText}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      ))}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          استمتع بإحياء شخصياتك الأنمي ومشاركتها مع أصدقائك على هاتفك.
        </Text>
      </View>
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
  cardHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 12 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 16, fontFamily: fonts.bold, color: colors.text, flex: 1, textAlign: 'right' },
  stepRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 10, alignItems: 'flex-start' },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepDotText: { color: colors.bg, fontSize: 11, fontFamily: fonts.bold },
  stepText: {
    flex: 1,
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.text,
    textAlign: 'right',
    lineHeight: 21,
  },
  footer: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: 14,
    marginTop: 4,
  },
  footerText: {
    color: colors.primary,
    fontSize: 13,
    fontFamily: fonts.medium,
    textAlign: 'center',
    lineHeight: 21,
  },
});
