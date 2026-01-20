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
import { getTheme } from '../src/theme/colors';
import { isValidEmail } from '../src/validation/loginSchema';

const initialValues = { name: '', email: '', password: '' };

export default function RegisterScreen() {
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

  const validate = () => {
    const nextErrors = {};
    if (!values.name) nextErrors.name = 'Nome obrigatorio';
    if (!values.email) nextErrors.email = 'Email obrigatorio';
    else if (!isValidEmail(values.email)) nextErrors.email = 'Email invalido';
    if (!values.password) nextErrors.password = 'Senha obrigatoria';
    else if (values.password.length < 6)
      nextErrors.password = 'Senha deve ter 6+ caracteres';
    return nextErrors;
  };

  const handleSubmit = () => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <View style={styles.background}>
        <View style={styles.blobPrimary} />
        <View style={styles.blobAccent} />
      </View>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.card}>
            <Text style={styles.title}>Criar conta</Text>
            <Text style={styles.subtitle}>
              Entre no grupo e comece a dividir as despesas.
            </Text>

            <View style={styles.field}>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={[styles.input, errors.name ? styles.inputError : null]}
                placeholder="Seu nome"
                placeholderTextColor={theme.colors.muted}
                value={values.name}
                onChangeText={(text) => handleChange('name', text)}
              />
              {!!errors.name && <Text style={styles.error}>{errors.name}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[styles.input, errors.email ? styles.inputError : null]}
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
                style={[styles.input, errors.password ? styles.inputError : null]}
                placeholder="Crie uma senha"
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
              <Text style={styles.primaryButtonText}>Criar conta</Text>
            </Pressable>

            <Pressable onPress={() => router.back()} style={styles.secondaryLink}>
              <Text style={styles.linkText}>Ja tenho conta</Text>
            </Pressable>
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
      top: -110,
      right: -120,
      width: 240,
      height: 240,
      borderRadius: 160,
      backgroundColor: colors.primary,
      opacity: 0.28,
    },
    blobAccent: {
      position: 'absolute',
      bottom: -130,
      left: -90,
      width: 240,
      height: 240,
      borderRadius: 160,
      backgroundColor: colors.accent,
      opacity: 0.3,
    },
    scroll: {
      padding: 24,
      paddingTop: 40,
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
    title: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.text,
    },
    subtitle: {
      fontSize: 13,
      color: colors.muted,
      lineHeight: 18,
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
    secondaryLink: {
      alignItems: 'center',
      marginTop: 8,
    },
    linkText: {
      color: colors.accent,
      fontWeight: '700',
    },
  });
}
