import React from 'react';
import { Stack } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Slot } from 'expo-router';
export default function AppLayout() {
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: isDark ? '#111' : '#f5f5f5',
        },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ presentation: 'modal' }} />
    </Stack>

    </GestureHandlerRootView>
  );
}