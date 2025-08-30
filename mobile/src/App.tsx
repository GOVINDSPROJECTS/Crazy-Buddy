import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { register, login } from './api/auth';
import { setToken, getToken, clearToken } from './storage/token';
import { SafeAreaView, Text, TextInput, View, Pressable, StyleSheet, Alert } from 'react-native';
import ChatsListScreen from './screens/ChatsListScreen';
import ChatRoomScreen from './screens/ChatRoomScreen';
import ProfileScreen from './screens/ProfileScreen';
import GroupsListScreen from './screens/GroupsListScreen';
import CreateGroupScreen from './screens/CreateGroupScreen';
import GroupRoomScreen from './screens/GroupRoomScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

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
      navigation.replace('Main');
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
      navigation.replace('Main');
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

function TabsRoot() {
  return (
    <Tabs.Navigator screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: '#0b1020', borderTopColor: 'rgba(255,255,255,0.06)' }, tabBarActiveTintColor: '#e6e9f2' }}>
      <Tabs.Screen name="Chats" component={ChatsListScreen} />
      <Tabs.Screen name="Groups" component={GroupsListScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export default function App() {
  const [initial, setInitial] = useState<'Auth' | 'Main'>('Auth');
  useEffect(() => { (async () => { setInitial((await getToken()) ? 'Main' : 'Auth'); })(); }, []);
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {initial === 'Auth' ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : null}
        <Stack.Screen name="Main" component={TabsRoot} />
        <Stack.Screen name="ChatRoom" component={ChatRoomScreen} options={{ headerShown: true, headerStyle: { backgroundColor: '#0b1020' }, headerTintColor: '#e6e9f2', title: 'Chat' }} />
        <Stack.Screen name="CreateGroup" component={CreateGroupScreen} options={{ headerShown: true, headerStyle: { backgroundColor: '#0b1020' }, headerTintColor: '#e6e9f2', title: 'New Group' }} />
        <Stack.Screen name="GroupRoom" component={GroupRoomScreen} options={{ headerShown: true, headerStyle: { backgroundColor: '#0b1020' }, headerTintColor: '#e6e9f2', title: 'Group' }} />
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
