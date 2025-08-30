import React from 'react';
import { View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import dayjs from 'dayjs';

export function MessageBubble({ text, mine, createdAt }: { text: string; mine: boolean; createdAt: string }) {
  return (
    <View style={[styles.row, mine ? styles.rowEnd : styles.rowStart]}>
      <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubblePeer]}>
        <Text style={styles.text}>{text}</Text>
        <Text style={styles.time}>{dayjs(createdAt).format('HH:mm')}</Text>
      </View>
    </View>
  );
}

export function MessageInput({ value, onChangeText, onSend, onAttach, disabled }: { value: string; onChangeText: (t: string)=>void; onSend: ()=>void; onAttach?: ()=>void; disabled?: boolean }) {
  return (
    <View style={styles.inputRow}>
      <Pressable style={styles.attach} onPress={onAttach}>
        <Text style={{ color: '#e6e9f2' }}>��</Text>
      </Pressable>
      <TextInput style={styles.input} placeholder="Message" placeholderTextColor="#889" value={value} onChangeText={onChangeText} />
      <Pressable style={styles.send} onPress={onSend} disabled={disabled}>
        <Text style={{ color: '#fff', fontWeight: '700' }}>Send</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 12, marginVertical: 4 },
  rowEnd: { alignItems: 'flex-end' },
  rowStart: { alignItems: 'flex-start' },
  bubble: { maxWidth: '80%', padding: 10, borderRadius: 12 },
  bubbleMine: { backgroundColor: '#4f8cff' },
  bubblePeer: { backgroundColor: '#131a2b' },
  text: { color: '#e6e9f2' },
  time: { color: '#c6cbd6', fontSize: 10, marginTop: 4, textAlign: 'right' },
  inputRow: { flexDirection: 'row', gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  attach: { width: 36, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, backgroundColor: '#131a2b', color: '#e6e9f2', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  send: { backgroundColor: '#4f8cff', borderRadius: 12, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' }
});
