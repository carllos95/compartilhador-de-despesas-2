import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { getTheme } from '../theme/colors';
import { validateLogin } from '../validation/loginSchema';

const initialValues = { email: '', password: '' };

export default function LoginScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const router = useRouter();

  const handleChange = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleSubmit = () => {
    const result = validateLogin(values);
    setErrors(result.errors);
    if (!result.isValid) return;
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <View style={styles.background}>
        <View style={styles.blobPrimary} />
        <View style={styles.blobAccent} />
        <View style={styles.blobSecondary} />
      </View>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.hero}>
            <Text style={styles.appName}>RateioForte</Text>
            <Text style={styles.headline}>Compartilhe despesas sem stress</Text>
            <Text style={styles.subhead}>
              Organize grupos, saldos e pagamentos em segundos.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Entrar</Text>
            <Text style={styles.cardSubtitle}>
              Use seu email e senha para continuar.
            </Text>

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.email ? styles.inputError : null,
                ]}
                placeholder="voce@email.com"
                placeholderTextColor={theme.colors.muted}
                autoCapitalize="none"
                keyboardType="email-address"
                value={values.email}
                onChangeText={(text) => handleChange('email', text)}
              />
              {!!errors.email && <Text style={styles.error}>{errors.email}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Senha</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.password ? styles.inputError : null,
                ]}
                placeholder="Sua senha"
                placeholderTextColor={theme.colors.muted}
                secureTextEntry
                value={values.password}
                onChangeText={(text) => handleChange('password', text)}
              />
              {!!errors.password && (
                <Text style={styles.error}>{errors.password}</Text>
              )}
            </View>

            <Pressable style={styles.primaryButton} onPress={handleSubmit}>
              <Text style={styles.primaryButtonText}>Entrar</Text>
            </Pressable>

            <View style={styles.links}>
              <Pressable onPress={() => router.push('/forgot')}>
                <Text style={styles.linkText}>Esqueci a senha</Text>
              </Pressable>
              <Pressable onPress={() => router.push('/register')}>
                <Text style={styles.linkText}>Cadastrar</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(theme) {
  const { colors } = theme;
  return StyleSheet.create({
    flex: { flex: 1 },
    safe: {
      flex: 1,
      backgroundColor: colors.background,
    },
    background: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.background,
    },
    blobPrimary: {
      position: 'absolute',
      top: -120,
      right: -100,
      width: 260,
      height: 260,
      borderRadius: 200,
      backgroundColor: colors.primary,
      opacity: 0.35,
    },
    blobAccent: {
      position: 'absolute',
      bottom: -120,
      left: -80,
      width: 240,
      height: 240,
      borderRadius: 180,
      backgroundColor: colors.accent,
      opacity: 0.35,
    },
    blobSecondary: {
      position: 'absolute',
      top: 180,
      left: -140,
      width: 220,
      height: 220,
      borderRadius: 160,
      backgroundColor: colors.secondary,
      opacity: theme.mode === 'dark' ? 0.22 : 0.12,
    },
    scroll: {
      padding: 24,
      paddingTop: 48,
      gap: 24,
    },
    hero: {
      gap: 8,
    },
    appName: {
      fontSize: 36,
      fontWeight: '800',
      color: colors.primary,
      letterSpacing: 0.5,
      fontFamily: Platform.select({
        ios: 'AvenirNext-Heavy',
        android: 'serif',
        default: 'System',
      }),
    },
    headline: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.text,
    },
    subhead: {
      fontSize: 14,
      color: colors.muted,
      lineHeight: 20,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 22,
      padding: 22,
      gap: 16,
      shadowColor: colors.secondary,
      shadowOffset: { width: 0, height: 16 },
      shadowOpacity: 0.18,
      shadowRadius: 18,
      elevation: 6,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
    },
    cardTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
    },
    cardSubtitle: {
      fontSize: 13,
      color: colors.muted,
    },
    field: {
      gap: 8,
    },
    label: {
      fontSize: 13,
      color: colors.text,
      fontWeight: '600',
    },
    input: {
      backgroundColor: colors.inputBg,
      borderColor: colors.inputBorder,
      borderWidth: 1,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.text,
    },
    inputError: {
      borderColor: colors.error,
    },
    error: {
      fontSize: 12,
      color: colors.error,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      paddingVertical: 14,
      borderRadius: 16,
      alignItems: 'center',
      marginTop: 8,
    },
    primaryButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
      letterSpacing: 0.3,
    },
    links: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    linkText: {
      color: colors.accent,
      fontWeight: '700',
    },
  });
}
