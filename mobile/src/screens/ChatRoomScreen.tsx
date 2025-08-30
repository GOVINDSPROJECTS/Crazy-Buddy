import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaView, View, FlatList, StyleSheet } from 'react-native';
import { getDmHistory, sendDm } from '../api/messages';
import { MessageBubble, MessageInput } from '../components/ChatUI';
import { onDmRecv, offDmRecv, sendDmSocket } from '../realtime/socket';
import type { Message, User } from '../types';
import { getUserById } from '../api/usersById';
import { getIdentity, encryptFor, decryptFrom } from '../crypto/e2ee';
import * as ImagePicker from 'react-native-image-picker';
import { api } from '../api/client';
import EncryptedImage from '../components/EncryptedImage';

export default function ChatRoomScreen({ route }: any) {
  const peer: User = route.params.peer;
  const [items, setItems] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [peerPub, setPeerPub] = useState<string | null>(null);
  const [mySec, setMySec] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);

  useEffect(() => { (async () => {
    const me = await getIdentity();
    setMySec(me?.sec || null);
    const r = await getUserById(peer.id);
    setPeerPub(r.user.publicKey || null);
    const hist = await getDmHistory(peer.id);
    setItems(hist.items.reverse());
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
    if (!input.trim() || !peerPub || !mySec) return;
    const { ciphertext, nonce } = encryptFor(peerPub, mySec, input.trim());
    setInput('');
    const ack = await sendDm({ peerId: peer.id, ciphertext, nonce });
    setItems((prev) => [...prev, { id: ack.id, chatId: ack.chatId, from: 'me', ciphertext, nonce, createdAt: ack.createdAt, contentType: 'text' } as any]);
    sendDmSocket({ toUserId: peer.id, ciphertext, nonce }).catch(()=>{});
    setTimeout(()=> listRef.current?.scrollToEnd({ animated: true }), 50);
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList ref={listRef} contentContainerStyle={{ padding: 12 }} data={items} keyExtractor={(i)=>i.id}
        renderItem={({ item }) => {
          if (item.contentType === 'image' && item.mediaUrl && item.nonce) {
            if (peerPub && mySec && item.from === peer.id) {
              return (
                <View style={{ marginVertical: 6, alignItems: item.from === 'me' ? 'flex-end' : 'flex-start', paddingHorizontal: 12 }}>
                  <EncryptedImage url={item.mediaUrl} nonce={item.nonce} peerPub={peerPub} mySec={mySec} />
                </View>
              );
            }
          }
          let text = item.ciphertext;
          if (peerPub && mySec && item.from === peer.id) {
            const dec = decryptFrom(peerPub, mySec, item.ciphertext, item.nonce);
            if (dec) text = dec;
          }
          return <MessageBubble text={text} mine={item.from === 'me'} createdAt={item.createdAt} />;
        }} />
      <MessageInput value={input} onChangeText={setInput} onSend={onSend} onAttach={async () => {
        if (!peerPub || !mySec) return;
        const res = await ImagePicker.launchImageLibrary({ mediaType: 'photo', quality: 0.8, includeBase64: true, selectionLimit: 1 });
        const asset = res.assets?.[0];
        if (!asset?.base64) return;
        const { ciphertext, nonce } = encryptFor(peerPub, mySec, asset.base64);
        const up = await api.post('/api/media/upload-b64', { dataB64: ciphertext, filename: asset.fileName || 'photo.jpg', contentType: asset.type || 'image/jpeg' });
        const ack = await sendDm({ peerId: peer.id, ciphertext: 'media', nonce, contentType: 'image', mediaUrl: up.data.url });
        setItems((prev) => [...prev, { id: ack.id, chatId: ack.chatId, from: 'me', ciphertext: 'media', nonce, createdAt: ack.createdAt, contentType: 'image', mediaUrl: up.data.url } as any]);
        sendDmSocket({ toUserId: peer.id, ciphertext: 'media', nonce, contentType: 'image', mediaUrl: up.data.url }).catch(()=>{});
      }} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1020' }
});
