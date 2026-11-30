import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  ChevronRight,
  ImagePlus,
  Check,
  User,
  Shirt,
  Hand,
  Sparkles,
} from 'lucide-react-native';
import { useCharacters } from '@/app/_layout';
import { Character, BodyPart } from '@/types/character';
import { colors, fonts, radius } from '@/constants/theme';

type PartKind = 'head' | 'body' | 'arm';

const PART_KINDS: Array<{ kind: PartKind; label: string; icon: typeof User; depth: number; anchor: { x: number; y: number } }> = [
  { kind: 'body', label: 'جسم', icon: Shirt, depth: 1, anchor: { x: 0, y: 0.1 } },
  { kind: 'head', label: 'رأس / وجه', icon: User, depth: 3, anchor: { x: 0, y: -0.22 } },
  { kind: 'arm', label: 'ذراع', icon: Hand, depth: 2, anchor: { x: 0.3, y: 0.12 } },
];

interface ImportedPart {
  uri: string;
  kind: PartKind;
}

export default function ImportScreen() {
  const router = useRouter();
  const { characters, upsertCharacter } = useCharacters();
  const [targetId, setTargetId] = useState<string | null>(characters[0]?.id ?? null);
  const [pendingKind, setPendingKind] = useState<PartKind>('body');
  const [imported, setImported] = useState<ImportedPart[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const target = characters.find((c) => c.id === targetId) ?? characters[0] ?? null;

  const pickImage = async () => {
    setError(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setError('نحتاج إذنًا للوصول إلى معرض الصور. فعّل الإذن من إعدادات الهاتف ثم أعد المحاولة.');
      return;
    }
    setBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (!result.canceled && result.assets[0]) {
        setImported((prev) => [...prev, { uri: result.assets[0].uri, kind: pendingKind }]);
      }
    } catch {
      setError('تعذّر اختيار الصورة، حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  };

  const takePhoto = async () => {
    setError(null);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setError('نحتاج إذن الكاميرا لالتقاط صورة. فعّل الإذن من إعدادات الهاتف ثم أعد المحاولة.');
      return;
    }
    setBusy(true);
    try {
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (!result.canceled && result.assets[0]) {
        setImported((prev) => [...prev, { uri: result.assets[0].uri, kind: pendingKind }]);
      }
    } catch {
      setError('تعذّر التقاط الصورة، حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  };

  const applyToCharacter = () => {
    if (!target || imported.length === 0) return;
    const maxDepth = Math.max(...target.parts.map((p) => p.depth), 0);
    let nextDepth = maxDepth + 1;
    const newParts: BodyPart[] = imported.map((imp, i) => ({
      id: `part-${Date.now()}-${i}-${Math.floor(Math.random() * 1e4)}`,
      kind: 'image' as const,
      uri: imp.uri,
      x: PART_KINDS.find((k) => k.kind === imp.kind)?.anchor.x ?? 0,
      y: PART_KINDS.find((k) => k.kind === imp.kind)?.anchor.y ?? 0,
      scale: 1,
      rotation: 0,
      swingAmp: imp.kind === 'arm' ? 12 : 5,
      swingLag: imp.kind === 'arm' ? 0.7 : 0.3,
      depth: imp.kind === 'body' ? 1 : nextDepth + i,
    }));
    upsertCharacter({
      ...target,
      parts: [...target.parts, ...newParts],
      updatedAt: Date.now(),
    });
    setImported([]);
    Alert.alert('تم', `أُضيفت ${imported.length} قطعة إلى شخصية "${target.name}". اذهب لشاشة التحريك لضبط مواضعها.`);
  };

  if (characters.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <Sparkles size={36} color={colors.warning} />
        <Text style={styles.emptyTitle}>أنشئ شخصية أولًا</Text>
        <Text style={styles.emptyText}>
          تحتاج إلى شخصية واحدة على الأقل قبل استيراد الصور إليها.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={() => router.push('/(tabs)')}>
          <Text style={styles.primaryBtnText}>الذهاب إلى الرئيسية</Text>
          <ChevronRight size={16} color={colors.text} />
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>استيراد الصور</Text>
        <Text style={styles.subtitle}>اختر قطعة الصورة المناسبة ثم التقط أو اختر صورة من هاتفك</Text>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <Text style={styles.sectionLabel}>الشخصية المستهدفة</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {characters.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => setTargetId(c.id)}
            style={[styles.chip, target?.id === c.id && styles.chipActive]}
          >
            <Text style={[styles.chipText, target?.id === c.id && styles.chipTextActive]}>{c.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.sectionLabel}>نوع القطعة</Text>
      <View style={styles.kindRow}>
        {PART_KINDS.map((k) => {
          const active = pendingKind === k.kind;
          return (
            <Pressable
              key={k.kind}
              onPress={() => setPendingKind(k.kind)}
              style={[styles.kindCard, active && styles.kindCardActive]}
            >
              <k.icon size={20} color={active ? colors.primary : colors.textDim} />
              <Text style={[styles.kindLabel, active && { color: colors.primary }]}>{k.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.pickButtons}>
        <Pressable style={[styles.pickBtn, { backgroundColor: colors.primary }]} onPress={pickImage} disabled={busy}>
          {busy ? <ActivityIndicator color={colors.text} /> : (
            <>
              <ImagePlus size={18} color={colors.text} />
              <Text style={styles.pickBtnText}>من المعرض</Text>
            </>
          )}
        </Pressable>
        <Pressable style={[styles.pickBtn, { backgroundColor: colors.accentSoft }]} onPress={takePhoto} disabled={busy}>
          <ImagePlus size={18} color={colors.accent} />
          <Text style={[styles.pickBtnText, { color: colors.accent }]}>التقاط صورة</Text>
        </Pressable>
      </View>

      {imported.length > 0 && (
        <>
          <Text style={styles.sectionLabel}>الصور المستوردة ({imported.length})</Text>
          <View style={styles.thumbGrid}>
            {imported.map((imp, i) => (
              <View key={i} style={styles.thumb}>
                <Image source={{ uri: imp.uri }} style={styles.thumbImg} />
                <Pressable
                  style={styles.thumbRemove}
                  onPress={() => setImported((prev) => prev.filter((_, j) => j !== i))}
                >
                  <Text style={styles.thumbRemoveText}>×</Text>
                </Pressable>
                <View style={styles.thumbKind}>
                  <Text style={styles.thumbKindText}>
                    {PART_KINDS.find((k) => k.kind === imp.kind)?.label}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {target && (
            <Pressable style={styles.applyBtn} onPress={applyToCharacter}>
              <Check size={18} color={colors.text} />
              <Text style={styles.applyBtnText}>إضافة إلى {target.name}</Text>
            </Pressable>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 40 },
  header: { marginTop: 56, marginBottom: 16 },
  title: { fontSize: 26, fontFamily: fonts.bold, color: colors.text, textAlign: 'right' },
  subtitle: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textDim,
    textAlign: 'right',
    marginTop: 4,
    lineHeight: 20,
  },
  errorBox: {
    backgroundColor: 'rgba(248,113,113,0.15)',
    borderRadius: radius.sm,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { color: colors.error, fontFamily: fonts.medium, fontSize: 13, textAlign: 'right', lineHeight: 20 },
  sectionLabel: {
    fontSize: 14,
    fontFamily: fonts.bold,
    color: colors.text,
    textAlign: 'right',
    marginTop: 14,
    marginBottom: 8,
  },
  chipRow: { flexDirection: 'row-reverse', gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  chipText: { color: colors.textDim, fontFamily: fonts.medium, fontSize: 13 },
  chipTextActive: { color: colors.primary },
  kindRow: { flexDirection: 'row-reverse', gap: 10 },
  kindCard: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 14,
  },
  kindCardActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  kindLabel: { fontSize: 12, fontFamily: fonts.medium, color: colors.textDim },
  pickButtons: { flexDirection: 'row-reverse', gap: 10, marginTop: 18 },
  pickBtn: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: radius.md,
  },
  pickBtnText: { color: colors.text, fontFamily: fonts.bold, fontSize: 14 },
  thumbGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  thumb: {
    width: 96,
    height: 96,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbImg: { width: '100%', height: '100%' },
  thumbRemove: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbRemoveText: { color: '#fff', fontSize: 14, lineHeight: 16 },
  thumbKind: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 6,
    paddingVertical: 2,
    alignItems: 'center',
  },
  thumbKindText: { color: '#fff', fontSize: 10, fontFamily: fonts.medium },
  applyBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.success,
    paddingVertical: 14,
    borderRadius: radius.md,
    marginTop: 18,
  },
  applyBtnText: { color: '#052', fontFamily: fonts.bold, fontSize: 15 },
  emptyWrap: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
  },
  emptyTitle: { fontSize: 20, fontFamily: fonts.bold, color: colors.text, marginTop: 8 },
  emptyText: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textDim,
    textAlign: 'center',
    lineHeight: 22,
  },
  primaryBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radius.md,
    marginTop: 12,
  },
  primaryBtnText: { color: colors.text, fontFamily: fonts.bold, fontSize: 14 },
});
