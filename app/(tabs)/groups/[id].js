import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTheme } from '../../../src/theme/colors';

const groupsById = {
  g1: {
    name: 'Viagem Floripa',
    members: [
      { name: 'Carlo', phone: '999999999' },
      { name: 'Ana', phone: '988888888' },
      { name: 'Marcos', phone: '977777777' },
      { name: 'Bia', phone: '966666666' },
      { name: 'Leo', phone: '955555555' },
    ],
    balance: '+ R$ 185,40',
    expenses: [
      { id: 'e1', title: 'Hospedagem', meta: 'Carlo pagou - R$ 820,00' },
      { id: 'e2', title: 'Mercado', meta: 'Ana pagou - R$ 210,00' },
      { id: 'e3', title: 'Uber', meta: 'Voce deve - R$ 18,50' },
    ],
  },
  g2: {
    name: 'Ap 302 - Contas',
    members: [
      { name: 'Carlo', phone: '999999999' },
      { name: 'Joao', phone: '988888888' },
      { name: 'Nina', phone: '977777777' },
    ],
    balance: '- R$ 62,90',
    expenses: [
      { id: 'e4', title: 'Internet', meta: 'Joao pagou - R$ 120,00' },
      { id: 'e5', title: 'Energia', meta: 'Carlo pagou - R$ 210,00' },
    ],
  },
  g3: {
    name: 'Churrasco',
    members: [
      { name: 'Carlo', phone: '999999999' },
      { name: 'Bia', phone: '966666666' },
      { name: 'Rafa', phone: '955555555' },
      { name: 'Gus', phone: '944444444' },
      { name: 'Lia', phone: '933333333' },
      { name: 'Paula', phone: '922222222' },
      { name: 'Tito', phone: '911111111' },
    ],
    balance: '+ R$ 24,00',
    expenses: [
      { id: 'e6', title: 'Carnes', meta: 'Bia pagou - R$ 320,00' },
      { id: 'e7', title: 'Bebidas', meta: 'Rafa pagou - R$ 140,00' },
    ],
  },
};

export default function GroupDetailsScreen() {
  const theme = getTheme(useColorScheme());
  const styles = useMemo(() => createStyles(theme), [theme]);
  const params = useLocalSearchParams();
  const groupId = Array.isArray(params.id) ? params.id[0] : params.id;
  const fallbackGroup = groupsById[groupId] || groupsById.g1;
  const router = useRouter();
  const storageKey = `group:${groupId || 'g1'}:expenses`;
  const [groupData, setGroupData] = useState(fallbackGroup);
  const [expenses, setExpenses] = useState(fallbackGroup.expenses || []);
  const [modalVisible, setModalVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [form, setForm] = useState({ title: '', amount: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let mounted = true;
    const loadGroup = async () => {
      try {
        const stored = await AsyncStorage.getItem('groups:list');
        if (!stored) {
          if (mounted) setGroupData(fallbackGroup);
          return;
        }
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const found = parsed.find((item) => item.id === groupId);
          if (mounted) setGroupData(found || fallbackGroup);
        }
      } catch (err) {
        if (mounted) setGroupData(fallbackGroup);
      }
    };
    loadGroup();
    return () => {
      mounted = false;
    };
  }, [fallbackGroup, groupId]);

  useEffect(() => {
    setExpenses(fallbackGroup.expenses || []);
  }, [groupId, fallbackGroup]);

  useEffect(() => {
    let mounted = true;
    const loadExpenses = async () => {
      try {
        const stored = await AsyncStorage.getItem(storageKey);
        if (!stored) return;
        const parsed = JSON.parse(stored);
        if (mounted && Array.isArray(parsed)) {
          setExpenses(parsed);
        }
      } catch (err) {
        // Silent fallback to initial data.
      }
    };
    loadExpenses();
    return () => {
      mounted = false;
    };
  }, [storageKey]);

  useEffect(() => {
    const persist = async () => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(expenses));
      } catch (err) {
        // Ignore persistence errors for now.
      }
    };
    persist();
  }, [expenses, storageKey]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleSubmit = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Titulo obrigatorio';
    const numeric = parseFloat((form.amount || '').replace(',', '.'));
    if (!form.amount.trim()) nextErrors.amount = 'Valor obrigatorio';
    else if (Number.isNaN(numeric) || numeric <= 0)
      nextErrors.amount = 'Valor invalido';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const entry = {
      id: `e${Date.now()}`,
      title: form.title.trim(),
      meta: `Voce pagou - R$ ${numeric.toFixed(2).replace('.', ',')}`,
    };
    setExpenses((prev) => [entry, ...prev]);
    setForm({ title: '', amount: '' });
    setModalVisible(false);
  };

  const handleDeleteGroup = async () => {
    try {
      const stored = await AsyncStorage.getItem('groups:list');
      const parsed = stored ? JSON.parse(stored) : [];
      const nextGroups = Array.isArray(parsed)
        ? parsed.filter((item) => item.id !== groupId)
        : [];
      await AsyncStorage.setItem('groups:list', JSON.stringify(nextGroups));
      await AsyncStorage.removeItem(storageKey);
    } catch (err) {
      // Ignore errors to allow navigation fallback.
    }
    setConfirmVisible(false);
    router.replace('/(tabs)/groups');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <View style={styles.background}>
        <View style={styles.blobPrimary} />
        <View style={styles.blobAccent} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>{groupData.name}</Text>
          <Text style={styles.subtitle}>
            {groupData.members.length} pessoas
          </Text>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Seu saldo</Text>
          {(() => {
            const balance = groupData.balance || 'R$ 0,00';
            const isPositive = !balance.trim().startsWith('-');
            return (
              <Text
                style={[
                  styles.balanceValue,
                  isPositive ? styles.positive : styles.negative,
                ]}
              >
                {balance}
              </Text>
            );
          })()}
          <Pressable
            style={styles.primaryButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.primaryButtonText}>Adicionar despesa</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Participantes</Text>
          <View style={styles.memberRow}>
            {groupData.members.map((member) => {
              const name = typeof member === 'string' ? member : member.name;
              const phone =
                typeof member === 'string' ? '' : member.phone || '';
              return (
                <View key={`${name}-${phone}`} style={styles.memberChip}>
                  <Text style={styles.memberText}>
                    {phone ? `${name} (${phone})` : name}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Despesas recentes</Text>
          {expenses.map((item) => (
            <View key={item.id} style={styles.expenseCard}>
              <View style={styles.expenseBullet} />
              <View>
                <Text style={styles.expenseTitle}>{item.title}</Text>
                <Text style={styles.expenseMeta}>{item.meta}</Text>
              </View>
            </View>
          ))}
        </View>

        <Pressable
          style={styles.deleteButton}
          onPress={() => setConfirmVisible(true)}
        >
          <Text style={styles.deleteButtonText}>Excluir grupo</Text>
        </Pressable>
      </ScrollView>

      <Modal transparent visible={modalVisible} animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nova despesa</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Titulo</Text>
              <TextInput
                style={[styles.input, errors.title ? styles.inputError : null]}
                placeholder="Ex: Mercado"
                placeholderTextColor={theme.colors.muted}
                value={form.title}
                onChangeText={(text) => handleChange('title', text)}
              />
              {!!errors.title && <Text style={styles.error}>{errors.title}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Valor</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.amount ? styles.inputError : null,
                ]}
                placeholder="Ex: 120,50"
                placeholderTextColor={theme.colors.muted}
                keyboardType="decimal-pad"
                value={form.amount}
                onChangeText={(text) => handleChange('amount', text)}
              />
              {!!errors.amount && (
                <Text style={styles.error}>{errors.amount}</Text>
              )}
            </View>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.secondaryButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.secondaryButtonText}>Cancelar</Text>
              </Pressable>
              <Pressable style={styles.primaryButton} onPress={handleSubmit}>
                <Text style={styles.primaryButtonText}>Salvar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={confirmVisible} animationType="fade">
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>Excluir grupo?</Text>
            <Text style={styles.confirmSubtitle}>
              Essa acao remove o grupo e suas despesas salvas.
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                style={styles.secondaryButton}
                onPress={() => setConfirmVisible(false)}
              >
                <Text style={styles.secondaryButtonText}>Cancelar</Text>
              </Pressable>
              <Pressable style={styles.deleteButton} onPress={handleDeleteGroup}>
                <Text style={styles.deleteButtonText}>Excluir</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
      top: -120,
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
      paddingTop: 12,
      gap: 18,
      paddingBottom: 40,
    },
    header: {
      gap: 6,
    },
    title: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.text,
    },
    subtitle: {
      fontSize: 13,
      color: colors.muted,
    },
    balanceCard: {
      backgroundColor: colors.card,
      borderRadius: 22,
      padding: 18,
      gap: 10,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
      shadowColor: colors.secondary,
      shadowOffset: { width: 0, height: 16 },
      shadowOpacity: 0.18,
      shadowRadius: 18,
      elevation: 6,
    },
    balanceLabel: {
      fontSize: 12,
      color: colors.muted,
      textTransform: 'uppercase',
      letterSpacing: 1,
      fontWeight: '600',
    },
    balanceValue: {
      fontSize: 26,
      fontWeight: '800',
    },
    positive: {
      color: colors.accent,
    },
    negative: {
      color: colors.error,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      paddingVertical: 12,
      borderRadius: 14,
      alignItems: 'center',
    },
    primaryButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: theme.mode === 'dark' ? '#070912CC' : '#10131A80',
      justifyContent: 'flex-end',
    },
    modalCard: {
      backgroundColor: colors.card,
      padding: 20,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      gap: 12,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
    },
    modalTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    field: {
      gap: 8,
    },
    label: {
      fontSize: 12,
      color: colors.text,
      fontWeight: '600',
    },
    input: {
      backgroundColor: colors.inputBg,
      borderColor: colors.inputBorder,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      fontSize: 14,
      color: colors.text,
    },
    inputError: {
      borderColor: colors.error,
    },
    error: {
      fontSize: 12,
      color: colors.error,
    },
    modalActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
      marginTop: 6,
    },
    secondaryButton: {
      flex: 1,
      backgroundColor: theme.mode === 'dark' ? '#1F2535' : '#EEF1F6',
      paddingVertical: 12,
      borderRadius: 14,
      alignItems: 'center',
    },
    secondaryButtonText: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '700',
    },
    section: {
      gap: 12,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    memberRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    memberChip: {
      backgroundColor: colors.card,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
    },
    memberText: {
      fontSize: 12,
      color: colors.text,
      fontWeight: '600',
    },
    expenseCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
    },
    expenseBullet: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
    expenseTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    expenseMeta: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 2,
    },
    deleteButton: {
      backgroundColor: colors.error,
      paddingVertical: 12,
      borderRadius: 14,
      alignItems: 'center',
      marginTop: 8,
    },
    deleteButtonText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '700',
    },
    confirmBackdrop: {
      flex: 1,
      backgroundColor: theme.mode === 'dark' ? '#070912CC' : '#10131A80',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    confirmCard: {
      width: '100%',
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 18,
      gap: 10,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
    },
    confirmTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    confirmSubtitle: {
      fontSize: 12,
      color: colors.muted,
      lineHeight: 18,
    },
    confirmActions: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 6,
    },
  });
}
