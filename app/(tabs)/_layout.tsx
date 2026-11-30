import React from 'react';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { House, Users, Settings, HelpCircle } from 'lucide-react-native';
import { colors, fonts } from '@/constants/theme';

function TabIcon({ icon: Icon, label, color }: { icon: typeof House; label: string; color: unknown }) {
  const c = typeof color === 'string' ? color : colors.textDim;
  return (
    <View style={styles.tabItem}>
      <Icon size={22} color={c} strokeWidth={2} />
      <Text style={[styles.tabLabel, { color: c }]}>{label}</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textDim,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color }) => <TabIcon icon={House} label="الرئيسية" color={color} />,
        }}
      />
      <Tabs.Screen
        name="characters"
        options={{
          title: 'الشخصيات',
          tabBarIcon: ({ color }) => <TabIcon icon={Users} label="الشخصيات" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'الإعدادات',
          tabBarIcon: ({ color }) => <TabIcon icon={Settings} label="الإعدادات" color={color} />,
        }}
      />
      <Tabs.Screen
        name="help"
        options={{
          title: 'المساعدة',
          tabBarIcon: ({ color }) => <TabIcon icon={HelpCircle} label="المساعدة" color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.tabBar,
    borderTopColor: colors.border,
    height: Platform.OS === 'ios' ? 88 : 64,
    paddingTop: 6,
  },
  tabItem: {
    alignItems: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontFamily: fonts.medium,
  },
});
