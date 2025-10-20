import { Stack } from 'expo-router';

export default function HomeLayout() {
  return (
    <Stack>
      <Stack.Screen
        name='(taps)'
        options={{ headerShown: false, title: 'Home' }}
      />
    </Stack>
  );
}
