import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, TextInput, Pressable, Image } from 'react-native';
import { api } from '../api/client';
import { getMe } from '../api/users';
import { generateIdentity, getIdentity } from '../crypto/e2ee';

export default function ProfileScreen() {
  const [me, setMe] = useState<any>(null);
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [pubKey, setPubKey] = useState<string | null>(null);

  useEffect(() => { (async () => {
    const r = await getMe();
    setMe(r.user);
    setUsername(r.user.username || '');
    setName(r.user.name || '');
    const id = await getIdentity();
    setPubKey(id?.pub || null);
  })(); }, []);

  const save = async () => {
    const body: any = { username, name };
    if (pubKey && !me?.publicKey) body.publicKey = pubKey;
    const { data } = await api.put('/api/profile/me', body);
    setMe(data.user);
  };

  const genKeys = async () => {
    const id = await generateIdentity();
    setPubKey(id.pub);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      {me?.avatarUrl ? <Image source={{ uri: me.avatarUrl }} style={{ width: 72, height: 72, borderRadius: 36 }} /> : null}
      <TextInput style={styles.input} placeholder="Username" placeholderTextColor="#889" value={username} onChangeText={setUsername} />
      <TextInput style={styles.input} placeholder="Name" placeholderTextColor="#889" value={name} onChangeText={setName} />
      <Pressable style={styles.btn} onPress={save}><Text style={styles.btnText}>Save</Text></Pressable>
      <Pressable style={[styles.btn, { backgroundColor: '#2a3250' }]} onPress={genKeys}><Text style={styles.btnText}>Generate Keys</Text></Pressable>
      {pubKey ? <Text style={{ color: '#9aa3b2', marginTop: 8 }} numberOfLines={1}>Public key set</Text> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1020', padding: 16 },
  title: { color: '#e6e9f2', fontSize: 24, fontWeight: '700', marginBottom: 12 },
  input: { backgroundColor: '#131a2b', color: '#e6e9f2', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', marginTop: 10 },
  btn: { backgroundColor: '#4f8cff', padding: 12, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  btnText: { color: '#fff', fontWeight: '700' }
});
