import React, { useMemo } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { getTheme } from '../../src/theme/colors';

const shortcuts = [
  { id: 's1', label: 'Minhas notificacoes' },
  { id: 's2', label: 'Metodos de pagamento' },
  { id: 's3', label: 'Convites pendentes' },
];

export default function ProfileScreen() {
  const theme = getTheme(useColorScheme());
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <View style={styles.background}>
        <View style={styles.blobPrimary} />
        <View style={styles.blobAccent} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>C</Text>
          </View>
          <View>
            <Text style={styles.name}>Carlo Silva</Text>
            <Text style={styles.email}>carlo@email.com</Text>
          </View>
          <Pressable style={styles.editButton}>
            <Text style={styles.editButtonText}>Editar</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acesso rapido</Text>
          {shortcuts.map((item) => (
            <View key={item.id} style={styles.row}>
              <Text style={styles.rowText}>{item.label}</Text>
              <Text style={styles.rowHint}>Ver</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferencias</Text>
          <View style={styles.row}>
            <Text style={styles.rowText}>Modo escuro</Text>
            <Text style={styles.rowHint}>Automatico</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowText}>Alertas de saldo</Text>
            <Text style={styles.rowHint}>Ativo</Text>
          </View>
        </View>

        <Pressable style={styles.logoutButton}>
          <Text style={styles.logoutText}>Sair</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme) {
  const { colors } = theme;
  return StyleSheet.create({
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
      top: -140,
      right: -120,
      width: 260,
      height: 260,
      borderRadius: 180,
      backgroundColor: colors.primary,
      opacity: 0.22,
    },
    blobAccent: {
      position: 'absolute',
      bottom: -140,
      left: -80,
      width: 240,
      height: 240,
      borderRadius: 160,
      backgroundColor: colors.accent,
      opacity: 0.26,
    },
    scroll: {
      padding: 24,
      paddingTop: 18,
      gap: 18,
      paddingBottom: 40,
    },
    profileCard: {
      backgroundColor: colors.card,
      borderRadius: 22,
      padding: 18,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    avatar: {
      width: 54,
      height: 54,
      borderRadius: 27,
      backgroundColor: colors.secondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.mode === 'dark' ? '#10131A' : '#FFFFFF',
    },
    name: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    email: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 4,
    },
    editButton: {
      marginLeft: 'auto',
      backgroundColor: colors.primary,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
    },
    editButtonText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '700',
    },
    section: {
      gap: 10,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    row: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    rowText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
    },
    rowHint: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.accent,
    },
    logoutButton: {
      backgroundColor: colors.error,
      paddingVertical: 14,
      borderRadius: 16,
      alignItems: 'center',
    },
    logoutText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
    },
  });
}
