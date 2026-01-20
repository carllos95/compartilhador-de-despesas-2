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
import { getTheme } from '../../../src/theme/colors';

const storageKey = 'groups:list';
const seedGroups = [
  {
    id: 'g1',
    name: 'Viagem Floripa',
    members: [
      { name: 'Carlo', phone: '999999999' },
      { name: 'Ana', phone: '988888888' },
      { name: 'Marcos', phone: '977777777' },
      { name: 'Bia', phone: '966666666' },
      { name: 'Leo', phone: '955555555' },
    ],
    total: 'R$ 1.240,00',
    balance: '+ R$ 185,40',
  },
  {
    id: 'g2',
    name: 'Ap 302 - Contas',
    members: [
      { name: 'Carlo', phone: '999999999' },
      { name: 'Joao', phone: '988888888' },
      { name: 'Nina', phone: '977777777' },
    ],
    total: 'R$ 820,00',
    balance: '- R$ 62,90',
  },
  {
    id: 'g3',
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
    total: 'R$ 460,00',
    balance: '+ R$ 24,00',
  },
];

export default function GroupsScreen() {
  const theme = getTheme(useColorScheme());
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useRouter();
  const [groups, setGroups] = useState(seedGroups);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({
    name: '',
    participantName: '',
    participantPhone: '',
  });
  const [participants, setParticipants] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let mounted = true;
    const loadGroups = async () => {
      try {
        const stored = await AsyncStorage.getItem(storageKey);
        if (!stored) return;
        const parsed = JSON.parse(stored);
        if (mounted && Array.isArray(parsed) && parsed.length > 0) {
          setGroups(parsed);
        }
      } catch (err) {
        // Keep seed groups.
      }
    };
    loadGroups();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const persist = async () => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(groups));
      } catch (err) {
        // Ignore persistence errors for now.
      }
    };
    persist();
  }, [groups]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleAddParticipant = () => {
    const nextErrors = {};
    if (!form.participantName.trim()) {
      nextErrors.participantName = 'Nome obrigatorio';
    }
    if (!form.participantPhone.trim()) {
      nextErrors.participantPhone = 'Celular obrigatorio';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const phone = form.participantPhone.replace(/\D/g, '');
    const entry = {
      id: `p${Date.now()}`,
      name: form.participantName.trim(),
      phone: phone || form.participantPhone.trim(),
    };
    setParticipants((prev) => [...prev, entry]);
    setForm((prev) => ({
      ...prev,
      participantName: '',
      participantPhone: '',
    }));
  };

  const handleCreateGroup = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Nome do grupo obrigatorio';
    if (participants.length === 0)
      nextErrors.participants = 'Adicione ao menos 1 participante';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const newGroup = {
      id: `g${Date.now()}`,
      name: form.name.trim(),
      members: participants.map((p) => ({ name: p.name, phone: p.phone })),
      total: 'R$ 0,00',
      balance: 'R$ 0,00',
    };
    setGroups((prev) => [newGroup, ...prev]);
    setForm({ name: '', participantName: '', participantPhone: '' });
    setParticipants([]);
    setErrors({});
    setModalVisible(false);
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
          <View>
            <Text style={styles.title}>Seus grupos</Text>
            <Text style={styles.subtitle}>Acompanhe despesas e saldos.</Text>
          </View>
          <Pressable
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.addButtonText}>+ Novo grupo</Text>
          </Pressable>
        </View>

        {groups.map((group) => (
          <Pressable
            key={group.id}
            style={styles.groupCard}
            onPress={() => router.push(`/(tabs)/groups/${group.id}`)}
          >
            <View>
              <Text style={styles.groupName}>{group.name}</Text>
              <Text style={styles.groupMeta}>
                {group.members.length} pessoas • Total {group.total}
              </Text>
            </View>
            <View style={styles.cta}>
              <Text style={styles.ctaText}>Abrir</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <Modal transparent visible={modalVisible} animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Novo grupo</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Nome do grupo</Text>
              <TextInput
                style={[styles.input, errors.name ? styles.inputError : null]}
                placeholder="Ex: Viagem 2025"
                placeholderTextColor={theme.colors.muted}
                value={form.name}
                onChangeText={(text) => handleChange('name', text)}
              />
              {!!errors.name && <Text style={styles.error}>{errors.name}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Participantes</Text>
              {participants.length > 0 && (
                <View style={styles.memberRow}>
                  {participants.map((p) => (
                    <View key={p.id} style={styles.memberChip}>
                      <Text style={styles.memberText}>
                        {p.name} ({p.phone})
                      </Text>
                    </View>
                  ))}
                </View>
              )}
              {!!errors.participants && (
                <Text style={styles.error}>{errors.participants}</Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.participantName ? styles.inputError : null,
                ]}
                placeholder="Ex: Ana"
                placeholderTextColor={theme.colors.muted}
                value={form.participantName}
                onChangeText={(text) => handleChange('participantName', text)}
              />
              {!!errors.participantName && (
                <Text style={styles.error}>{errors.participantName}</Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Celular</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.participantPhone ? styles.inputError : null,
                ]}
                placeholder="Ex: 11999999999"
                placeholderTextColor={theme.colors.muted}
                keyboardType="phone-pad"
                value={form.participantPhone}
                onChangeText={(text) => handleChange('participantPhone', text)}
              />
              {!!errors.participantPhone && (
                <Text style={styles.error}>{errors.participantPhone}</Text>
              )}
            </View>

            <Pressable
              style={styles.secondaryButton}
              onPress={handleAddParticipant}
            >
              <Text style={styles.secondaryButtonText}>Adicionar participante</Text>
            </Pressable>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </Pressable>
              <Pressable style={styles.primaryButton} onPress={handleCreateGroup}>
                <Text style={styles.primaryButtonText}>Salvar grupo</Text>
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
      opacity: 0.28,
    },
    scroll: {
      padding: 24,
      paddingTop: 18,
      gap: 16,
      paddingBottom: 40,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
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
      gap: 16,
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
    cta: {
      backgroundColor: colors.primary,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
    },
    ctaText: {
      color: '#FFFFFF',
      fontSize: 12,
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
    secondaryButton: {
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
    modalActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
      marginTop: 4,
    },
    cancelButton: {
      flex: 1,
      backgroundColor: theme.mode === 'dark' ? '#1F2535' : '#EEF1F6',
      paddingVertical: 12,
      borderRadius: 14,
      alignItems: 'center',
    },
    cancelButtonText: {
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
