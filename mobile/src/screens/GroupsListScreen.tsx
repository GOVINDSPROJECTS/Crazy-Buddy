import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { listGroups } from '../api/groups';

export default function GroupsListScreen({ navigation }: any) {
  const [groups, setGroups] = useState<any[]>([]);
  useEffect(() => { (async () => { const r = await listGroups(); setGroups(r.items); })(); }, []);
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Groups</Text>
        <Pressable onPress={() => navigation.navigate('CreateGroup')}><Text style={styles.add}>+ New</Text></Pressable>
      </View>
      <FlatList data={groups} keyExtractor={(i)=>i._id} renderItem={({ item }) => (
        <Pressable style={styles.row} onPress={() => navigation.navigate('GroupRoom', { groupId: item._id, name: item.name })}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>{item.members.length} members</Text>
        </Pressable>
      )} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1020', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: '#e6e9f2', fontSize: 24, fontWeight: '700' },
  add: { color: '#4f8cff', fontWeight: '700' },
  row: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  name: { color: '#e6e9f2', fontWeight: '600' },
  meta: { color: '#9aa3b2' }
});
