import { Stack } from 'expo-router';

export default function ProblemLayout() {

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ServiceProblemScreen" />
      <Stack.Screen name="InternetConnectionProblemScreen" />
    </Stack>
  );
}
