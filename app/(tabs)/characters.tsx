import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { UserPlus, Play, Pencil, Trash2, Users } from 'lucide-react-native';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { useCharacters } from '@/app/_layout';
import { createDefaultCharacter } from '@/lib/storage';
import { Character } from '@/types/character';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function CharactersScreen() {
  const router = useRouter();
  const { characters, upsertCharacter, removeCharacter, settings } = useCharacters();
  const [selectedId, setSelectedId] = useState<string | null>(characters[0]?.id ?? null);
  const [renaming, setRenaming] = useState<Character | null>(null);
  const [renameText, setRenameText] = useState('');

  const selected = characters.find((c) => c.id === selectedId) ?? characters[0] ?? null;
  const animation = selected
    ? selected.animations.find((a) => a.id === selected.activeAnimationId) ?? selected.animations[0]
    : null;

  const handleCreate = () => {
    const existingNames = new Set(characters.map((c) => c.name));
    let n = 1;
    while (existingNames.has(`شخصيتي ${n}`)) n++;
    const c = createDefaultCharacter(`شخصيتي ${n}`);
    upsertCharacter(c);
    setSelectedId(c.id);
  };

  const handleDelete = (c: Character) => {
    Alert.alert('حذف الشخصية', `هل تريد حذف "${c.name}" نهائيًا؟`, [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: () => {
          removeCharacter(c.id);
          if (selectedId === c.id) setSelectedId(null);
        },
      },
    ]);
  };

  const commitRename = () => {
    if (renaming && renameText.trim()) {
      upsertCharacter({ ...renaming, name: renameText.trim(), updatedAt: Date.now() });
    }
    setRenaming(null);
  };

  if (characters.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <View style={styles.emptyIcon}>
          <Users size={40} color={colors.textDim} />
        </View>
        <Text style={styles.emptyTitle}>لا توجد شخصيات بعد</Text>
        <Text style={styles.emptyText}>
          أنشئ شخصيتك الأولى وابدأ بتحريكها فورًا، كل شيء يعمل دون إنترنت.
        </Text>
        <Pressable style={styles.emptyButton} onPress={handleCreate}>
          <UserPlus size={18} color={colors.text} />
          <Text style={styles.emptyButtonText}>إنشاء شخصية جديدة</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {selected && animation && (
        <View style={styles.stage}>
          <AnimatedCharacter
            character={selected}
            animation={animation}
            size={200}
            sensitivity={settings.sensitivity}
          />
          <Text style={styles.stageName}>{selected.name}</Text>
        </View>
      )}

      <FlatList
        data={characters}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>شخصياتي ({characters.length})</Text>
            <Pressable style={styles.addButton} onPress={handleCreate}>
              <UserPlus size={16} color={colors.text} />
              <Text style={styles.addButtonText}>جديدة</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const active = selected?.id === item.id;
          return (
            <Pressable
              onPress={() => setSelectedId(item.id)}
              style={[styles.card, active && styles.cardActive]}
            >
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{item.name}</Text>
                <Text style={styles.cardMeta}>
                  آخر تعديل: {new Date(item.updatedAt).toLocaleDateString('ar')}
                </Text>
                <View style={styles.cardButtons}>
                  <Pressable
                    style={[styles.cardBtn, { backgroundColor: colors.primarySoft }]}
                    onPress={() => router.push({ pathname: '/animate', params: { id: item.id } })}
                  >
                    <Play size={14} color={colors.primary} />
                    <Text style={[styles.cardBtnText, { color: colors.primary }]}>تحريك</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.cardBtn, { backgroundColor: colors.accentSoft }]}
                    onPress={() => {
                      setRenaming(item);
                      setRenameText(item.name);
                    }}
                  >
                    <Pencil size={14} color={colors.accent} />
                    <Text style={[styles.cardBtnText, { color: colors.accent }]}>تسمية</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.cardBtn, { backgroundColor: 'rgba(248,113,113,0.15)' }]}
                    onPress={() => handleDelete(item)}
                  >
                    <Trash2 size={14} color={colors.error} />
                    <Text style={[styles.cardBtnText, { color: colors.error }]}>حذف</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          );
        }}
      />

      <Modal
        visible={renaming !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setRenaming(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>إعادة تسمية الشخصية</Text>
            <TextInput
              style={styles.modalInput}
              value={renameText}
              onChangeText={setRenameText}
              placeholder="اكتب الاسم الجديد"
              placeholderTextColor={colors.textDim}
              textAlign="right"
              maxLength={40}
              onSubmitEditing={commitRename}
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalBtn, { backgroundColor: colors.cardLight }]}
                onPress={() => setRenaming(null)}
              >
                <Text style={[styles.modalBtnText, { color: colors.textDim }]}>إلغاء</Text>
              </Pressable>
              <Pressable style={[styles.modalBtn, { backgroundColor: colors.primary }]} onPress={commitRename}>
                <Text style={[styles.modalBtnText, { color: colors.text }]}>حفظ</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  emptyWrap: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 20, fontFamily: fonts.bold, color: colors.text, marginTop: 8 },
  emptyText: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textDim,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 8,
  },
  emptyButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radius.md,
    marginTop: 20,
  },
  emptyButtonText: { color: colors.text, fontFamily: fonts.bold, fontSize: 15 },
  stage: {
    backgroundColor: colors.bgSoft,
    borderBottomWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    paddingTop: 56,
    paddingBottom: 12,
    overflow: 'hidden',
  },
  stageName: { fontSize: 15, fontFamily: fonts.bold, color: colors.text, marginTop: -14 },
  list: { padding: 16, paddingBottom: 32 },
  listHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  listTitle: { fontSize: 17, fontFamily: fonts.bold, color: colors.text },
  addButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.sm,
  },
  addButtonText: { color: colors.text, fontFamily: fonts.bold, fontSize: 13 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
  },
  cardActive: { borderColor: colors.primary, backgroundColor: colors.cardLight },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontFamily: fonts.bold, color: colors.text, textAlign: 'right' },
  cardMeta: { fontSize: 11, fontFamily: fonts.regular, color: colors.textDim, textAlign: 'right', marginTop: 2 },
  cardButtons: { flexDirection: 'row-reverse', gap: 8, marginTop: 10 },
  cardBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.sm,
  },
  cardBtnText: { fontSize: 12, fontFamily: fonts.medium },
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
  modalTitle: {
    fontSize: 17,
    fontFamily: fonts.bold,
    color: colors.text,
    textAlign: 'right',
    marginBottom: 14,
  },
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
  modalBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: radius.sm,
  },
  modalBtnText: { fontSize: 14, fontFamily: fonts.bold },
});
