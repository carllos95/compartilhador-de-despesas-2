import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import { getTheme } from '../src/theme/colors';

export default function RootLayout() {
  const theme = getTheme(useColorScheme());

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerTintColor: theme.colors.text,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="forgot" options={{ title: 'Recuperar senha' }} />
      <Stack.Screen name="register" options={{ title: 'Cadastro' }} />
    </Stack>
  );
}
