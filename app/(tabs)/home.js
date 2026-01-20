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
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTheme } from '../../src/theme/colors';

export default function HomeScreen() {
  const theme = getTheme(useColorScheme());
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useRouter();
  const [groups, setGroups] = useState([]);
  const [activities, setActivities] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({ title: '', amount: '', groupId: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let mounted = true;
    const loadGroups = async () => {
      try {
        const stored = await AsyncStorage.getItem('groups:list');
        if (!stored) return;
        const parsed = JSON.parse(stored);
        if (mounted && Array.isArray(parsed) && parsed.length > 0) {
          setGroups(parsed);
        }
      } catch (err) {
        // Keep empty state.
      }
    };
    loadGroups();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const loadActivities = async () => {
      const next = [];
      for (const group of groups) {
        const storageKey = `group:${group.id}:expenses`;
        try {
          const stored = await AsyncStorage.getItem(storageKey);
          const parsed = stored ? JSON.parse(stored) : null;
          const base = Array.isArray(parsed)
            ? parsed
            : Array.isArray(group.expenses)
              ? group.expenses
              : [];
          base.slice(0, 2).forEach((item) => {
            next.push({
              id: `${group.id}-${item.id}`,
              title: item.title,
              meta: `${group.name} • ${item.meta}`,
            });
          });
        } catch (err) {
          // Ignore per-group failures.
        }
      }
      setActivities(next.slice(0, 5));
    };
    loadActivities();
  }, [groups]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleSubmit = async () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Titulo obrigatorio';
    const numeric = parseFloat((form.amount || '').replace(',', '.'));
    if (!form.amount.trim()) nextErrors.amount = 'Valor obrigatorio';
    else if (Number.isNaN(numeric) || numeric <= 0)
      nextErrors.amount = 'Valor invalido';
    if (!form.groupId) nextErrors.groupId = 'Selecione um grupo';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const entry = {
      id: `e${Date.now()}`,
      title: form.title.trim(),
      meta: `Voce pagou - R$ ${numeric.toFixed(2).replace('.', ',')}`,
    };
    const storageKey = `group:${form.groupId}:expenses`;
    try {
      const stored = await AsyncStorage.getItem(storageKey);
      const parsed = stored ? JSON.parse(stored) : [];
      const base = Array.isArray(parsed) ? parsed : [];
      const nextExpenses = [entry, ...base];
      await AsyncStorage.setItem(storageKey, JSON.stringify(nextExpenses));
    } catch (err) {
      // Ignore persistence errors for now.
    }

    setForm({ title: '', amount: '', groupId: '' });
    setModalVisible(false);
    setActivities([]);
    setGroups((prev) => [...prev]);
  };

  const totalGroups = groups.length;
  const totalMembers = groups.reduce(
    (acc, group) => acc + (group.members ? group.members.length : 0),
    0
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <View style={styles.background}>
        <View style={styles.blobPrimary} />
        <View style={styles.blobAccent} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Ola, Carlo</Text>
            <Text style={styles.subtitle}>Resumo de hoje</Text>
          </View>
          <Pressable
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.addButtonText}>+ Nova despesa</Text>
          </Pressable>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>Resumo rapido</Text>
          <Text style={styles.heroValue}>{totalGroups} grupos ativos</Text>
          <View style={styles.heroMeta}>
            <Text style={styles.heroMetaText}>{totalMembers} participantes</Text>
            <View style={styles.dot} />
            <Text style={styles.heroMetaText}>
              {activities.length} atividades
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Grupos</Text>
          </View>
          {groups.length === 0 && (
            <Text style={styles.emptyText}>
              Nenhum grupo cadastrado ainda.
            </Text>
          )}
          {groups.map((group) => (
            <Pressable
              key={group.id}
              style={styles.groupCard}
              onPress={() => router.push(`/(tabs)/groups/${group.id}`)}
            >
              <View>
                <Text style={styles.groupName}>{group.name}</Text>
                <Text style={styles.groupMeta}>
                  {group.members?.length || 0} pessoas
                </Text>
              </View>
              <Text style={styles.groupBalance}>{group.balance || 'R$ 0,00'}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Atividades recentes</Text>
          </View>
          {activities.length === 0 && (
            <Text style={styles.emptyText}>Sem atividades recentes.</Text>
          )}
          {activities.map((item) => (
            <View key={item.id} style={styles.activityRow}>
              <View style={styles.activityBullet} />
              <View>
                <Text style={styles.activityTitle}>{item.title}</Text>
                <Text style={styles.activityMeta}>{item.meta}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal transparent visible={modalVisible} animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nova despesa rapida</Text>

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

            <View style={styles.field}>
              <Text style={styles.label}>Grupo</Text>
              <View style={styles.groupPicker}>
                {groups.map((group) => {
                  const isActive = form.groupId === group.id;
                  return (
                    <Pressable
                      key={group.id}
                      style={[
                        styles.groupChip,
                        isActive ? styles.groupChipActive : null,
                      ]}
                      onPress={() => handleChange('groupId', group.id)}
                    >
                      <Text
                        style={[
                          styles.groupChipText,
                          isActive ? styles.groupChipTextActive : null,
                        ]}
                      >
                        {group.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {!!errors.groupId && (
                <Text style={styles.error}>{errors.groupId}</Text>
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
      width: 280,
      height: 280,
      borderRadius: 200,
      backgroundColor: colors.primary,
      opacity: 0.24,
    },
    blobAccent: {
      position: 'absolute',
      bottom: -140,
      left: -80,
      width: 260,
      height: 260,
      borderRadius: 180,
      backgroundColor: colors.accent,
      opacity: 0.28,
    },
    scroll: {
      padding: 24,
      paddingTop: 18,
      paddingBottom: 40,
      gap: 20,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
    },
    greeting: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.text,
    },
    subtitle: {
      fontSize: 13,
      color: colors.muted,
    },
    addButton: {
      backgroundColor: colors.secondary,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 14,
    },
    addButtonText: {
      color: theme.mode === 'dark' ? '#10131A' : '#FFFFFF',
      fontWeight: '700',
      fontSize: 12,
      letterSpacing: 0.3,
    },
    heroCard: {
      backgroundColor: colors.card,
      borderRadius: 24,
      padding: 22,
      gap: 10,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
      shadowColor: colors.secondary,
      shadowOffset: { width: 0, height: 16 },
      shadowOpacity: 0.18,
      shadowRadius: 18,
      elevation: 6,
    },
    heroLabel: {
      fontSize: 13,
      color: colors.muted,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    heroValue: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
    },
    heroMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    heroMetaText: {
      fontSize: 12,
      color: colors.muted,
    },
    dot: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.muted,
    },
    section: {
      gap: 12,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    groupCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    groupName: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    groupMeta: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 4,
    },
    groupBalance: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.accent,
    },
    activityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#F0F1F6',
    },
    activityBullet: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
    activityTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    activityMeta: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 2,
    },
    emptyText: {
      fontSize: 12,
      color: colors.muted,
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
    groupPicker: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    groupChip: {
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#232A3F' : '#E6E9F2',
      backgroundColor: colors.card,
    },
    groupChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    groupChipText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.text,
    },
    groupChipTextActive: {
      color: '#FFFFFF',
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
    primaryButton: {
      flex: 1,
      backgroundColor: colors.primary,
      paddingVertical: 12,
      borderRadius: 14,
      alignItems: 'center',
    },
    primaryButtonText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '700',
    },
  });
}
