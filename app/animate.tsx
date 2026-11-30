import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Modal,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ChevronRight,
  Play,
  Pause,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Layers,
  Film,
} from 'lucide-react-native';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import MotionRecordingPanel from '@/components/MotionRecordingPanel';
import { useCharacters } from '@/app/_layout';
import { Character, BodyPart, CharacterAnimation } from '@/types/character';
import { colors, fonts, radius } from '@/constants/theme';

interface EditablePart extends BodyPart {}

export default function AnimateScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { characters, upsertCharacter, settings } = useCharacters();
  const { width } = useWindowDimensions();

  const character = useMemo(
    () => characters.find((c) => c.id === params.id) ?? characters[0] ?? null,
    [characters, params.id]
  );

  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [renamingAnim, setRenamingAnim] = useState(false);
  const [newAnimName, setNewAnimName] = useState('');
  const [motionBoost, setMotionBoost] = useState(1);
  const handleMotionLevel = useCallback((level: number) => setMotionBoost(level), []);

  useEffect(() => {
    if (character && !selectedPartId) setSelectedPartId(character.parts[character.parts.length - 1]?.id ?? null);
  }, [character, selectedPartId]);

  const animation: CharacterAnimation | null = character
    ? character.animations.find((a) => a.id === character.activeAnimationId) ??
      character.animations[0] ??
      null
    : null;

  if (!character || !animation) {
    return (
      <View style={styles.emptyWrap}>
        <Film size={36} color={colors.textDim} />
        <Text style={styles.emptyTitle}>لا توجد شخصية للتحريك</Text>
        <Text style={styles.emptyText}>أنشئ شخصية أولًا من الشاشة الرئيسية.</Text>
        <Pressable style={styles.backBtn} onPress={() => router.push('/(tabs)')}>
          <Text style={styles.backBtnText}>رجوع</Text>
        </Pressable>
      </View>
    );
  }

  const selectedPart = character.parts.find((p) => p.id === selectedPartId) ?? null;

  const patchCharacter = (patch: Partial<Character>) => {
    upsertCharacter({ ...character, ...patch, updatedAt: Date.now() });
  };

  const patchAnimation = (patch: Partial<CharacterAnimation>) => {
    patchCharacter({
      animations: character.animations.map((a) =>
        a.id === animation.id ? { ...a, ...patch } : a
      ),
    });
  };

  const patchPart = (id: string, patch: Partial<EditablePart>) => {
    patchCharacter({
      parts: character.parts.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const nudge = (part: BodyPart, dx: number, dy: number) => {
    patchPart(part.id, {
      x: Math.max(-0.9, Math.min(0.9, part.x + dx)),
      y: Math.max(-0.9, Math.min(0.9, part.y + dy)),
    });
  };

  const changeDepth = (part: BodyPart, dir: 1 | -1) => {
    patchPart(part.id, { depth: Math.max(0, Math.min(9, part.depth + dir)) });
  };

  const removePart = (id: string) => {
    patchCharacter({ parts: character.parts.filter((p) => p.id !== id) });
    setSelectedPartId(null);
  };

  const addAnimation = () => {
    const num = character.animations.length + 1;
    const anim: CharacterAnimation = {
      id: `anim-${Date.now()}`,
      name: newAnimName.trim() || `حركة ${num}`,
      bobAmp: 0.015,
      bobSpeed: 10,
      swayAmp: 0.01,
      swaySpeed: 7,
      turnAmp: 3,
      turnSpeed: 9,
    };
    patchCharacter({ animations: [...character.animations, anim], activeAnimationId: anim.id });
    setNewAnimName('');
    setRenamingAnim(false);
  };

  const sortedParts = [...character.parts].sort((a, b) => b.depth - a.depth);
  const stageSize = Math.min(width - 24, 340);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ChevronRight size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle} numberOfLines={1}>تحريك: {character.name}</Text>
        <Pressable
          style={styles.playBtn}
          onPress={() => setPaused((p) => !p)}
        >
          {paused ? <Play size={18} color={colors.text} /> : <Pause size={18} color={colors.text} />}
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.stage, { width: stageSize, height: stageSize }]}>
          <AnimatedCharacter
            character={character}
            animation={animation}
            size={stageSize}
            paused={paused}
            sensitivity={settings.sensitivity}
            motionBoost={motionBoost}
          />
        </View>

        <MotionRecordingPanel onMotionLevel={handleMotionLevel} />

        <View style={styles.sectionHeader}>
          <Film size={16} color={colors.accent} />
          <Text style={styles.sectionTitle}>الحركة</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.animChips}>
            {character.animations.map((a) => (
              <Pressable
                key={a.id}
                onPress={() => patchCharacter({ activeAnimationId: a.id })}
                style={[styles.chip, a.id === animation.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, a.id === animation.id && styles.chipTextActive]}>
                  {a.name}
                </Text>
              </Pressable>
            ))}
            <Pressable style={[styles.chip, styles.chipAdd]} onPress={() => setRenamingAnim(true)}>
              <Plus size={14} color={colors.accent} />
            </Pressable>
          </ScrollView>
        </View>

        <View style={styles.sliderGroup}>
          <SliderRow
            label="قوة التمايل"
            value={animation.turnAmp}
            min={0}
            max={15}
            onChange={(v) => patchAnimation({ turnAmp: v })}
          />
          <SliderRow
            label="سرعة التمايل"
            value={animation.turnSpeed}
            min={2}
            max={30}
            onChange={(v) => patchAnimation({ turnSpeed: v })}
          />
          <SliderRow
            label="الطَفْر العمودي"
            value={animation.bobAmp * 1000}
            min={0}
            max={60}
            onChange={(v) => patchAnimation({ bobAmp: v / 1000 })}
          />
          <SliderRow
            label="سرعة الطَفْر"
            value={animation.bobSpeed}
            min={2}
            max={30}
            onChange={(v) => patchAnimation({ bobSpeed: v })}
          />
          <SliderRow
            label="التأرجح الجانبي"
            value={animation.swayAmp * 1000}
            min={0}
            max={40}
            onChange={(v) => patchAnimation({ swayAmp: v / 1000 })}
          />
          <SliderRow
            label="سرعة التأرجح"
            value={animation.swaySpeed}
            min={2}
            max={30}
            onChange={(v) => patchAnimation({ swaySpeed: v })}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Layers size={16} color={colors.primary} />
          <Text style={styles.sectionTitle}>قطع الشخصية</Text>
        </View>

        <View style={styles.partsList}>
          {sortedParts.map((part) => {
            const active = part.id === selectedPartId;
            return (
              <View key={part.id} style={[styles.partCard, active && styles.partCardActive]}>
                <Pressable style={styles.partInfo} onPress={() => setSelectedPartId(part.id)}>
                  <Text style={styles.partName}>
                    {part.kind === 'image' ? 'صورة مستوردة' : partBuiltinName(part.builtin)}
                  </Text>
                  <Text style={styles.partMeta}>طبقة {part.depth}</Text>
                </Pressable>
                <View style={styles.partActions}>
                  <Pressable style={styles.iconBtn} onPress={() => changeDepth(part, 1)}>
                    <MoveUp size={15} color={colors.accent} />
                  </Pressable>
                  <Pressable style={styles.iconBtn} onPress={() => changeDepth(part, -1)}>
                    <MoveDown size={15} color={colors.accent} />
                  </Pressable>
                  {part.kind === 'image' && (
                    <Pressable style={styles.iconBtn} onPress={() => removePart(part.id)}>
                      <Trash2 size={15} color={colors.error} />
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {selectedPart && (
          <View style={styles.adjustPanel}>
            <Text style={styles.adjustTitle}>ضبط القطعة المحددة</Text>
            <View style={styles.nudgeGrid}>
              <View style={styles.nudgeRow}>
                <Text style={styles.nudgeLabel}>الموضع</Text>
                <View style={styles.nudgeButtons}>
                  <Pressable style={styles.nudgeBtn} onPress={() => nudge(selectedPart, 0, -0.04)}>
                    <Text style={styles.nudgeBtnText}>أعلى</Text>
                  </Pressable>
                  <Pressable style={styles.nudgeBtn} onPress={() => nudge(selectedPart, 0, 0.04)}>
                    <Text style={styles.nudgeBtnText}>أسفل</Text>
                  </Pressable>
                  <Pressable style={styles.nudgeBtn} onPress={() => nudge(selectedPart, 0.04, 0)}>
                    <Text style={styles.nudgeBtnText}>يمين</Text>
                  </Pressable>
                  <Pressable style={styles.nudgeBtn} onPress={() => nudge(selectedPart, -0.04, 0)}>
                    <Text style={styles.nudgeBtnText}>يسار</Text>
                  </Pressable>
                </View>
              </View>
              <SliderRow
                label="الحجم"
                value={selectedPart.scale * 100}
                min={20}
                max={250}
                unit="٪"
                onChange={(v) => patchPart(selectedPart.id, { scale: v / 100 })}
              />
              <SliderRow
                label="الدوران الثابت"
                value={selectedPart.rotation}
                min={-45}
                max={45}
                onChange={(v) => patchPart(selectedPart.id, { rotation: v })}
              />
              <SliderRow
                label="قوة تأرجح القطعة"
                value={selectedPart.swingAmp}
                min={0}
                max={30}
                onChange={(v) => patchPart(selectedPart.id, { swingAmp: v })}
              />
              <SliderRow
                label="تأخر القطعة عن الجسم"
                value={selectedPart.swingLag * 10}
                min={0}
                max={10}
                onChange={(v) => patchPart(selectedPart.id, { swingLag: v / 10 })}
              />
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={renamingAnim} transparent animationType="fade" onRequestClose={() => setRenamingAnim(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>حركة جديدة</Text>
            <TextInput
              style={styles.modalInput}
              value={newAnimName}
              onChangeText={setNewAnimName}
              placeholder="اسم الحركة (مثال: رقصة سريعة)"
              placeholderTextColor={colors.textDim}
              textAlign="right"
              maxLength={40}
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalBtn, { backgroundColor: colors.cardLight }]}
                onPress={() => setRenamingAnim(false)}
              >
                <Text style={[styles.modalBtnText, { color: colors.textDim }]}>إلغاء</Text>
              </Pressable>
              <Pressable style={[styles.modalBtn, { backgroundColor: colors.accent }]} onPress={addAnimation}>
                <Text style={[styles.modalBtnText, { color: colors.bg }]}>إضافة</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function partBuiltinName(builtin?: string): string {
  switch (builtin) {
    case 'hairBack': return 'الشعر الخلفي';
    case 'body': return 'الجسم';
    case 'armLeft': return 'الذراع اليسرى';
    case 'armRight': return 'الذراع اليمنى';
    case 'head': return 'الرأس';
    case 'face': return 'الوجه';
    case 'hairFront': return 'الشعر الأمامي';
    default: return 'قطعة';
  }
}

function SliderRow({
  label,
  value,
  min,
  max,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.sliderRow}>
      <View style={styles.sliderLabels}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={styles.sliderValue}>{Math.round(value)}{unit}</Text>
      </View>
      <View style={styles.sliderTrackWrap}>
        <Pressable
          style={styles.sliderBtn}
          onPress={() => onChange(Math.max(min, value - (max - min) / 20))}
        >
          <Text style={styles.sliderBtnText}>−</Text>
        </Pressable>
        <View style={styles.sliderTrack}>
          <View style={[styles.sliderFill, { width: `${Math.round(((value - min) / (max - min)) * 100)}%` }]} />
        </View>
        <Pressable
          style={styles.sliderBtn}
          onPress={() => onChange(Math.min(max, value + (max - min) / 20))}
        >
          <Text style={styles.sliderBtnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 54,
    paddingBottom: 10,
    backgroundColor: colors.bgSoft,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { flex: 1, fontSize: 16, fontFamily: fonts.bold, color: colors.text, textAlign: 'right' },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 16, alignItems: 'center' },
  stage: {
    backgroundColor: colors.bgSoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  sectionHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'stretch',
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 15, fontFamily: fonts.bold, color: colors.text },
  animChips: { flexDirection: 'row-reverse', gap: 8, flex: 1, paddingHorizontal: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  chipAdd: { paddingHorizontal: 10 },
  chipText: { color: colors.textDim, fontFamily: fonts.medium, fontSize: 12 },
  chipTextActive: { color: colors.accent },
  sliderGroup: {
    alignSelf: 'stretch',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 12,
  },
  sliderRow: { gap: 6 },
  sliderLabels: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  sliderLabel: { fontSize: 13, fontFamily: fonts.medium, color: colors.text },
  sliderValue: { fontSize: 12, fontFamily: fonts.bold, color: colors.accent },
  sliderTrackWrap: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  sliderBtn: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.cardLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderBtnText: { color: colors.text, fontSize: 16, fontFamily: fonts.bold },
  sliderTrack: {
    flex: 1,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  sliderFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.full },
  partsList: { alignSelf: 'stretch', gap: 8 },
  partCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 10,
  },
  partCardActive: { borderColor: colors.primary },
  partInfo: { flex: 1 },
  partName: { fontSize: 14, fontFamily: fonts.bold, color: colors.text, textAlign: 'right' },
  partMeta: { fontSize: 11, fontFamily: fonts.regular, color: colors.textDim, textAlign: 'right', marginTop: 2 },
  partActions: { flexDirection: 'row-reverse', gap: 6 },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.cardLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustPanel: {
    alignSelf: 'stretch',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: 14,
    marginTop: 14,
    gap: 12,
  },
  adjustTitle: { fontSize: 14, fontFamily: fonts.bold, color: colors.primary, textAlign: 'right' },
  nudgeGrid: { gap: 12 },
  nudgeRow: { gap: 8 },
  nudgeLabel: { fontSize: 13, fontFamily: fonts.medium, color: colors.text, textAlign: 'right' },
  nudgeButtons: { flexDirection: 'row-reverse', gap: 8 },
  nudgeBtn: {
    flex: 1,
    backgroundColor: colors.cardLight,
    borderRadius: radius.sm,
    paddingVertical: 9,
    alignItems: 'center',
  },
  nudgeBtnText: { color: colors.text, fontFamily: fonts.medium, fontSize: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10,10,18,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  modalTitle: { fontSize: 17, fontFamily: fonts.bold, color: colors.text, textAlign: 'right', marginBottom: 14 },
  modalInput: {
    backgroundColor: colors.bgSoft,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  modalButtons: { flexDirection: 'row-reverse', gap: 10, marginTop: 16 },
  modalBtn: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: radius.sm },
  modalBtnText: { fontSize: 14, fontFamily: fonts.bold },
  emptyWrap: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyTitle: { fontSize: 20, fontFamily: fonts.bold, color: colors.text },
  emptyText: { fontSize: 14, fontFamily: fonts.regular, color: colors.textDim, textAlign: 'center' },
  backBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: radius.md,
    marginTop: 12,
  },
  backBtnText: { color: colors.text, fontFamily: fonts.bold },
});
