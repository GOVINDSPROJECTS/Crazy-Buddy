import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaView, View, FlatList, StyleSheet } from 'react-native';
import { getDmHistory, sendDm } from '../api/messages';
import { MessageBubble, MessageInput } from '../components/ChatUI';
import { onDmRecv, offDmRecv, sendDmSocket } from '../realtime/socket';
import type { Message, User } from '../types';

function encPlain(text: string) { return { ciphertext: text, nonce: 'n'+Date.now() }; }

export default function ChatRoomScreen({ route }: any) {
  const peer: User = route.params.peer;
  const [items, setItems] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList>(null);

  useEffect(() => { (async () => {
    const r = await getDmHistory(peer.id);
    setItems(r.items.reverse());
  })(); }, [peer.id]);

  useEffect(() => {
    const handler = (p: any) => {
      if (p.from === peer.id) {
        setItems((prev) => [...prev, { id: p.id, chatId: p.chatId, from: p.from, ciphertext: p.ciphertext, nonce: p.nonce, contentType: p.contentType, mediaUrl: p.mediaUrl, createdAt: p.createdAt }]);
        setTimeout(()=> listRef.current?.scrollToEnd({ animated: true }), 50);
      }
    };
    onDmRecv(handler);
    return () => offDmRecv(handler);
  }, [peer.id]);

  const onSend = async () => {
    if (!input.trim()) return;
    const { ciphertext, nonce } = encPlain(input.trim());
    setInput('');
    const ack = await sendDm({ peerId: peer.id, ciphertext, nonce });
    setItems((prev) => [...prev, { id: ack.id, chatId: ack.chatId, from: 'me', ciphertext, nonce, createdAt: ack.createdAt, contentType: 'text' } as any]);
    sendDmSocket({ toUserId: peer.id, ciphertext, nonce }).catch(()=>{});
    setTimeout(()=> listRef.current?.scrollToEnd({ animated: true }), 50);
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList ref={listRef} contentContainerStyle={{ padding: 12 }} data={items} keyExtractor={(i)=>i.id}
        renderItem={({ item }) => (
          <MessageBubble text={item.ciphertext} mine={item.from === 'me'} createdAt={item.createdAt} />
        )} />
      <MessageInput value={input} onChangeText={setInput} onSend={onSend} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1020' }
});
