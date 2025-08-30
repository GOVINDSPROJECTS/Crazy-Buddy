import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { register, login } from './api/auth';
import { setToken, getToken, clearToken } from './storage/token';
import { SafeAreaView, Text, TextInput, View, Pressable, StyleSheet, Alert } from 'react-native';

const Stack = createNativeStackNavigator();

function Field(props: any) { return <TextInput placeholderTextColor="#889" {...props} style={[styles.input, props.style]} />; }
function Btn({ title, onPress, variant = 'primary' }: { title: string; onPress: () => void; variant?: 'primary'|'ghost' }) {
  return (
    <Pressable onPress={onPress} style={[styles.btn, variant === 'ghost' && styles.btnGhost]}>
      <Text style={styles.btnText}>{title}</Text>
    </Pressable>
  );
}

function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const doLogin = async () => {
    try {
      setLoading(true);
      const res = await login({ email, password });
      await setToken(res.token);
      navigation.replace('Home', { user: res.user });
    } catch (e: any) {
      Alert.alert('Login failed', e?.response?.data?.error || 'Unknown error');
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Sign in</Text>
      <Field autoCapitalize="none" keyboardType="email-address" placeholder="Email" value={email} onChangeText={setEmail} />
      <Field secureTextEntry placeholder="Password" value={password} onChangeText={setPassword} />
      <Btn title={loading ? '...' : 'Continue'} onPress={doLogin} />
      <Btn title="Create account" variant="ghost" onPress={() => navigation.navigate('Register')} />
    </SafeAreaView>
  );
}

function RegisterScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const doRegister = async () => {
    try {
      setLoading(true);
      const res = await register({ name, email, password });
      await setToken(res.token);
      navigation.replace('Home', { user: res.user });
    } catch (e: any) {
      Alert.alert('Register failed', e?.response?.data?.error || 'Unknown error');
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <Field placeholder="Name" value={name} onChangeText={setName} />
      <Field autoCapitalize="none" keyboardType="email-address" placeholder="Email" value={email} onChangeText={setEmail} />
      <Field secureTextEntry placeholder="Password (min 8)" value={password} onChangeText={setPassword} />
      <Btn title={loading ? '...' : 'Create'} onPress={doRegister} />
    </SafeAreaView>
  );
}

function HomeScreen({ route, navigation }: any) {
  const [user, setUser] = useState(route.params?.user);
  useEffect(() => { (async () => {
    const t = await getToken(); if (!t) navigation.replace('Login');
  })(); }, [navigation]);
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Welcome{user?.name ? `, ${user.name}` : ''}</Text>
      <Btn title="Sign out" onPress={async () => { await clearToken(); navigation.replace('Login'); }} />
    </SafeAreaView>
  );
}

export default function App() {
  const [initial, setInitial] = useState<'Login' | 'Home'>('Login');
  useEffect(() => { (async () => { setInitial((await getToken()) ? 'Home' : 'Login'); })(); }, []);
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initial} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1020', padding: 20, justifyContent: 'center' },
  title: { color: '#e6e9f2', fontSize: 24, fontWeight: '700', marginBottom: 12 },
  input: { backgroundColor: '#131a2b', color: '#e6e9f2', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  btn: { backgroundColor: '#4f8cff', padding: 12, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  btnGhost: { backgroundColor: 'rgba(255,255,255,0.08)' },
  btnText: { color: '#fff', fontWeight: '700' }
});
