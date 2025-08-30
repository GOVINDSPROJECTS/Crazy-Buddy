import AsyncStorage from '@react-native-async-storage/async-storage';

const PUB = 'e2ee_pub';
const SEC = 'e2ee_sec';

export async function saveKeys(pubB64: string, secB64: string) {
  await AsyncStorage.multiSet([[PUB, pubB64], [SEC, secB64]]);
}

export async function getKeys() {
  const [[, pub], [, sec]] = await AsyncStorage.multiGet([PUB, SEC]);
  return { pub, sec };
}

export async function clearKeys() {
  await AsyncStorage.multiRemove([PUB, SEC]);
}
