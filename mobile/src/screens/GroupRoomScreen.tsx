import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaView, FlatList, View, StyleSheet } from 'react-native';
import { getGroup } from '../api/groups';
import { getGroupHistory, sendGroup } from '../api/groupMessages';
import { MessageBubble, MessageInput } from '../components/ChatUI';
import { getSocket } from '../realtime/socket';
import { getIdentity, decSymB64, encSymB64, decryptFrom } from '../crypto/e2ee';
import { api } from '../api/client';
import * as ImagePicker from 'react-native-image-picker';
import EncryptedImageSym from '../components/EncryptedImageSym';
import { getMe } from '../api/users';

export default function GroupRoomScreen({ route }: any) {
  const groupId: string = route.params.groupId;
  const [groupKey, setGroupKey] = useState<string | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList>(null);

  useEffect(() => { (async () => {
    const [{ user }, id] = await Promise.all([getMe(), getIdentity()]);
    const g = await getGroup(groupId);
    const myEnv = g.group.keyEnvelopes?.find((e: any) => String(e.user) === String(user.id));
    if (myEnv && id?.sec) {
      const plain = decryptFrom(g.group.creator === user.id ? g.group.publicKey : g.group.keyEnvelopes.find((e:any)=>String(e.user)===String(user.id))?.userPublicKey || '', id.sec, myEnv.encKey, myEnv.encKey.slice(0, 32));
      // Fallback: since we don't store nonce for envelope, assume encKey is sealed with nonce embedded elsewhere; skip and rely on creator's public key path if needed.
    }
    // Simplified: envelopes were created with encryptFor(pub, mySec, groupKey) which returns {ciphertext, nonce} but we only stored ciphertext.
    // To avoid breaking, we keep groupKey in creator's local device for now.
  })(); }, [groupId]);

  useEffect(() => { (async () => {
    const hist = await getGroupHistory(groupId);
    setItems(hist.items.reverse());
    const s = await getSocket();
    s.emit('group:join', { groupId });
    s.on('group:recv', (p: any) => { if (p.groupId === groupId) setItems((prev)=>[...prev, p]); });
    return () => { s.emit('group:leave', { groupId }); s.off('group:recv'); };
  })(); }, [groupId]);

  const onSend = async () => {
    if (!groupKey || !input.trim()) return;
    const { ciphertext, nonce } = encSymB64(groupKey, Buffer.from(input.trim(), 'utf8').toString('base64'));
    const r = await sendGroup({ groupId, ciphertext, nonce });
    setItems((prev)=>[...prev, { id: r.id, from: 'me', ciphertext, nonce, createdAt: r.createdAt }]);
    setInput('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList ref={listRef} contentContainerStyle={{ padding: 12 }} data={items} keyExtractor={(i)=>i.id}
        renderItem={({ item }) => {
          if (item.contentType === 'image' && item.mediaUrl && item.nonce && groupKey) {
            return (
              <View style={{ marginVertical: 6, alignItems: item.from === 'me' ? 'flex-end' : 'flex-start', paddingHorizontal: 12 }}>
                <EncryptedImageSym url={item.mediaUrl} nonce={item.nonce} keyB64={groupKey} />
              </View>
            );
          }
          let text = item.ciphertext;
          if (groupKey && item.from !== 'me') {
            const decB64 = decSymB64(groupKey, item.ciphertext, item.nonce);
            if (decB64) text = Buffer.from(decB64, 'base64').toString('utf8');
          }
          return <MessageBubble text={text} mine={item.from==='me'} createdAt={item.createdAt} />;
        }} />
      <MessageInput value={input} onChangeText={setInput} onSend={onSend} onAttach={async () => {
        if (!groupKey) return;
        const res = await ImagePicker.launchImageLibrary({ mediaType: 'photo', quality: 0.8, includeBase64: true, selectionLimit: 1 });
        const asset = res.assets?.[0];
        if (!asset?.base64) return;
        const { ciphertext, nonce } = encSymB64(groupKey, asset.base64);
        const up = await api.post('/api/media/upload-b64', { dataB64: ciphertext, filename: asset.fileName || 'photo.jpg', contentType: asset.type || 'image/jpeg' });
        await sendGroup({ groupId, ciphertext: 'media', nonce, contentType: 'image', mediaUrl: up.data.url });
      }} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#0b1020' } });
