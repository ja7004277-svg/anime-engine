import AsyncStorage from '@react-native-async-storage/async-storage';
import { Character, CharacterAnimation, BodyPart, AppSettings } from '@/types/character';

const newCharacterImage = require('../assets/images/IMG-20261119-WA9979.jpg') as number;

const CHAR_KEY = 'anime_world_characters_v1';
const SETTINGS_KEY = 'anime_world_settings_v1';

export const defaultSettings: AppSettings = {
  quality: 'medium',
  showFps: false,
  mirrorMode: false,
  sensitivity: 1,
};

const builtinLayers: Array<BodyPart> = [
  {
    id: 'anime-atlas-body',
    kind: 'image',
    asset: newCharacterImage,
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0,
    swingAmp: 4,
    swingLag: 0.35,
    depth: 2,
  },
];

export function createDefaultCharacter(name: string): Character {
  const anim: CharacterAnimation = {
    id: 'anim-idle',
    name: 'تنفس هادئ',
    bobAmp: 0.012,
    bobSpeed: 12,
    swayAmp: 0.008,
    swaySpeed: 8,
    turnAmp: 2.5,
    turnSpeed: 10,
  };
  const parts: BodyPart[] = builtinLayers.map((b) => ({
    id: b.id,
    kind: b.kind,
    builtin: b.builtin,
    uri: b.uri,
    asset: b.asset,
    sprite: b.sprite,
    x: b.x,
    y: b.y,
    scale: b.scale,
    rotation: 0,
    swingAmp: b.swingAmp,
    swingLag: b.swingLag,
    depth: b.depth,
  }));
  return {
    id: `char-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    name,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    parts,
    animations: [anim],
    activeAnimationId: anim.id,
  };
}

function migrateCharacter(character: Character): Character {
  const hasPreviousAtlas = character.parts.some((part) => part.id === 'anime-atlas-body');
  const hasPreviousBuiltIn = character.parts.length >= 7 && character.parts.some((part) => part.builtin === 'hairBack');
  if (!hasPreviousAtlas && !hasPreviousBuiltIn) return character;

  const preservedImageParts = character.parts.filter(
    (part) => part.kind === 'image' && part.id !== 'anime-atlas-body'
  );
  return {
    ...character,
    parts: [
      ...builtinLayers.map((part) => ({ ...part, id: `${character.id}-main-image` })),
      ...preservedImageParts,
    ],
    updatedAt: Date.now(),
  };
}

export async function loadCharacters(): Promise<Character[]> {
  try {
    const raw = await AsyncStorage.getItem(CHAR_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const migrated = (parsed as Character[]).map(migrateCharacter);
    await saveCharacters(migrated);
    return migrated;
  } catch {
    return [];
  }
}

export async function saveCharacters(list: Character[]): Promise<void> {
  await AsyncStorage.setItem(CHAR_KEY, JSON.stringify(list));
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings };
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return { ...defaultSettings };
  }
}

export async function saveSettings(s: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}
