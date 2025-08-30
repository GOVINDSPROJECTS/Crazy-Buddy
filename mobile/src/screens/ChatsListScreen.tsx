import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, FlatList, Pressable, TextInput } from 'react-native';
import { searchUsers } from '../api/users';
import type { User } from '../types';
import { Avatar } from '../components/Avatar';

export default function ChatsListScreen({ navigation }: any) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);

  useEffect(() => { (async () => {
    if (!query) { setResults([]); return; }
    const r = await searchUsers(query);
    setResults(r.items);
  })(); }, [query]);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Chats</Text>
      <TextInput placeholder="Search users" placeholderTextColor="#889" style={styles.search} value={query} onChangeText={setQuery} />
      <FlatList data={results} keyExtractor={(i)=>i.id} renderItem={({ item }) => (
        <Pressable style={styles.row} onPress={() => navigation.navigate('ChatRoom', { peer: item })}>
          <Avatar url={item.avatarUrl} name={item.name} />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>{item.username || item.email}</Text>
          </View>
        </Pressable>
      )} ListEmptyComponent={<Text style={styles.meta}>Search to start a chat</Text>} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1020', padding: 16 },
  title: { color: '#e6e9f2', fontSize: 24, fontWeight: '700', marginBottom: 8 },
  search: { backgroundColor: '#131a2b', color: '#e6e9f2', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  name: { color: '#e6e9f2', fontWeight: '600' },
  meta: { color: '#9aa3b2' }
});
