import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'app.vacanciesIntroDismissed';

let dismissed = false;

export function isVacanciesIntroDismissed() {
  return dismissed;
}

export async function hydrateVacanciesIntroDismissed() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    dismissed = raw === '1';
  } catch {
    // ignore
  }
}

export async function setVacanciesIntroDismissed() {
  dismissed = true;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // ignore
  }
}
