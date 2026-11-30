import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import {
  useFonts,
  Cairo_400Regular,
  Cairo_600SemiBold,
  Cairo_700Bold,
} from '@expo-google-fonts/cairo';
import * as SplashScreen from 'expo-splash-screen';
import { colors } from '@/constants/theme';
import { Character, AppSettings } from '@/types/character';
import { loadCharacters, saveCharacters, loadSettings, saveSettings } from '@/lib/storage';

interface CharacterContextValue {
  characters: Character[];
  setCharacters: (c: Character[]) => void;
  upsertCharacter: (c: Character) => void;
  removeCharacter: (id: string) => void;
  settings: AppSettings;
  updateSettings: (s: Partial<AppSettings>) => void;
  ready: boolean;
}

const CharacterContext = createContext<CharacterContextValue | null>(null);

export function useCharacters(): CharacterContextValue {
  const ctx = useContext(CharacterContext);
  if (!ctx) throw new Error('useCharacters must be used within CharacterProvider');
  return ctx;
}

function CharacterProvider({ children }: { children: React.ReactNode }) {
  const [characters, setCharactersState] = useState<Character[]>([]);
  const [settings, setSettingsState] = useState<AppSettings>({
    quality: 'medium',
    showFps: false,
    mirrorMode: false,
    sensitivity: 1,
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const [chars, st] = await Promise.all([loadCharacters(), loadSettings()]);
      setCharactersState(chars);
      setSettingsState(st);
      setReady(true);
    })();
  }, []);

  const setCharacters = useCallback((list: Character[]) => {
    setCharactersState(list);
    saveCharacters(list);
  }, []);

  const upsertCharacter = useCallback((c: Character) => {
    setCharactersState((prev) => {
      const next = prev.some((p) => p.id === c.id)
        ? prev.map((p) => (p.id === c.id ? c : p))
        : [...prev, c];
      saveCharacters(next);
      return next;
    });
  }, []);

  const removeCharacter = useCallback((id: string) => {
    setCharactersState((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveCharacters(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((s: Partial<AppSettings>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...s };
      saveSettings(next);
      return next;
    });
  }, []);

  return (
    <CharacterContext.Provider
      value={{ characters, setCharacters, upsertCharacter, removeCharacter, settings, updateSettings, ready }}
    >
      {children}
    </CharacterContext.Provider>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  const [fontsLoaded] = useFonts({ Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !('serviceWorker' in navigator)) return;
    void navigator.serviceWorker.register('/sw.js');
  }, []);

  if (!fontsLoaded) return null;

  return (
    <CharacterProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="import" />
        <Stack.Screen name="animate" />
        <Stack.Screen name="help" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="light" />
    </CharacterProvider>
  );
}


