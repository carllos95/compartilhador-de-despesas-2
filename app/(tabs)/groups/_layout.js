import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import { getTheme } from '../../../src/theme/colors';

export default function GroupsLayout() {
  const theme = getTheme(useColorScheme());
  const { colors } = theme;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
    </Stack>
  );
}
