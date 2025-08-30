import React, { useEffect, useState } from 'react';
import { SafeAreaView, Text, StyleSheet, TextInput, FlatList, Pressable, View, Alert } from 'react-native';
import { searchUsers } from '../api/users';
import { getUserById } from '../api/usersById';
import { createGroup } from '../api/groups';
import { getIdentity, encryptFor, generateGroupKeyB64 } from '../crypto/e2ee';

export default function CreateGroupScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [selected, setSelected] = useState<any[]>([]);

  useEffect(() => { (async () => { if (!query) { setResults([]); return; } const r = await searchUsers(query); setResults(r.items); })(); }, [query]);

  const toggle = (u: any) => {
    setSelected((prev) => prev.find((x) => x.id === u.id) ? prev.filter((x) => x.id !== u.id) : [...prev, u]);
  };

  const create = async () => {
    try {
      if (!name || selected.length === 0) return;
      const id = await getIdentity();
      if (!id?.sec) { Alert.alert('Keys needed', 'Generate keys in Profile first.'); return; }
      const groupKey = generateGroupKeyB64();
      const envelopes: { user: string; encKey: string }[] = [];
      for (const u of selected) {
        const user = await getUserById(u.id);
        if (!user.user.publicKey) { Alert.alert('Missing key', `${u.name} has no public key yet.`); return; }
        const { ciphertext, nonce } = encryptFor(user.user.publicKey, id.sec, groupKey);
        envelopes.push({ user: u.id, encKey: ciphertext, encKeyNonce: nonce });
      }
      const res = await createGroup({ name, members: selected.map((s)=>s.id), keyEnvelopes: envelopes });
      navigation.replace('GroupRoom', { groupId: res.group._id, name: res.group.name });
    } catch (e: any) { Alert.alert('Failed', e?.response?.data?.error || 'Unknown error'); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>New group</Text>
      <TextInput style={styles.input} placeholder="Group name" placeholderTextColor="#889" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Search members" placeholderTextColor="#889" value={query} onChangeText={setQuery} />
      <FlatList data={results} keyExtractor={(i)=>i.id} renderItem={({ item }) => (
        <Pressable style={styles.row} onPress={() => toggle(item)}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>{item.username || item.email}</Text>
        </Pressable>
      )} />
      <Pressable style={styles.btn} onPress={create}><Text style={styles.btnText}>Create</Text></Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1020', padding: 16 },
  title: { color: '#e6e9f2', fontSize: 24, fontWeight: '700', marginBottom: 12 },
  input: { backgroundColor: '#131a2b', color: '#e6e9f2', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', marginBottom: 10 },
  row: { paddingVertical: 10 },
  name: { color: '#e6e9f2', fontWeight: '600' },
  meta: { color: '#9aa3b2' },
  btn: { backgroundColor: '#4f8cff', padding: 12, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  btnText: { color: '#fff', fontWeight: '700' }
});
