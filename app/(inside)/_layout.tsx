import { Stack } from 'expo-router';
import React from 'react';

export default function InsideLayout() {

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="ScreeningScreen" />
    </Stack>
  );
}
