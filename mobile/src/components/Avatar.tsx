import React from 'react';
import { Image, Text, View, StyleSheet } from 'react-native';

export function Avatar({ url, name, size = 36 }: { url?: string; name?: string; size?: number }) {
  if (url) return <Image source={{ uri: url }} style={{ width: size, height: size, borderRadius: size/2 }} />;
  const letter = name?.[0]?.toUpperCase() || '?';
  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: size/2 }]}>
      <Text style={styles.letter}>{letter}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { backgroundColor: '#2a3250', alignItems: 'center', justifyContent: 'center' },
  letter: { color: '#e6e9f2', fontWeight: '700' }
});
