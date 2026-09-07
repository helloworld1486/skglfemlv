import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'app.finesIntroDismissed';

let dismissed = false;

export function isFinesIntroDismissed() {
  return dismissed;
}

export async function hydrateFinesIntroDismissed() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    dismissed = raw === '1';
  } catch {
    // ignore
  }
}

export async function setFinesIntroDismissed() {
  dismissed = true;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // ignore
  }
}
