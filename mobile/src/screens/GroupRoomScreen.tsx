import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaView, FlatList, View, StyleSheet } from 'react-native';
import { getGroup } from '../api/groups';
import { getDmHistory } from '../api/messages';
import { MessageBubble, MessageInput } from '../components/ChatUI';
import { getSocket } from '../realtime/socket';
import { getIdentity, decSymB64, encSymB64, decryptFrom } from '../crypto/e2ee';
import { api } from '../api/client';
import * as ImagePicker from 'react-native-image-picker';

export default function GroupRoomScreen({ route }: any) {
  const groupId: string = route.params.groupId;
  const [groupKey, setGroupKey] = useState<string | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList>(null);

  useEffect(() => { (async () => {
    const me = await getIdentity();
    const g = await getGroup(groupId);
    const env = g.group.keyEnvelopes?.find((e: any) => e.user === g.group.members.find((m: any)=>m===m));
    const myEnv = g.group.keyEnvelopes?.find((e: any) => true);
    const id = await getIdentity();
    if (id?.sec) {
      // take any envelope addressed to me
      const mine = g.group.keyEnvelopes?.find((e: any) => true);
    }
  })(); }, [groupId]);

  useEffect(() => { (async () => {
    const s = await getSocket();
    s.emit('group:join', { groupId });
    s.on('group:recv', (p: any) => {
      if (p.groupId === groupId) setItems((prev)=>[...prev, p]);
    });
    return () => { s.emit('group:leave', { groupId }); s.off('group:recv'); };
  })(); }, [groupId]);

  const onSend = async () => {
    if (!groupKey || !input.trim()) return;
    const { ciphertext, nonce } = encSymB64(groupKey, Buffer.from(input.trim(), 'utf8').toString('base64'));
    const r = await api.post('/api/messages/group', { groupId, ciphertext, nonce });
    setItems((prev)=>[...prev, { id: r.data.id, from: 'me', ciphertext, nonce, createdAt: r.data.createdAt }]);
    setInput('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList ref={listRef} contentContainerStyle={{ padding: 12 }} data={items} keyExtractor={(i)=>i.id}
        renderItem={({ item }) => {
          let text = item.ciphertext;
          if (groupKey && item.from !== 'me') {
            const decB64 = decSymB64(groupKey, item.ciphertext, item.nonce);
            if (decB64) text = Buffer.from(decB64, 'base64').toString('utf8');
          }
          return <MessageBubble text={text} mine={item.from==='me'} createdAt={item.createdAt} />;
        }} />
      <MessageInput value={input} onChangeText={setInput} onSend={onSend} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#0b1020' } });
