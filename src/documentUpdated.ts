import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ensureRegistryNotifications,
  getLatestRegistryReceivedAt,
  pushResponse,
} from './notifications';

const STORAGE_KEY = 'app.documentUpdatedAt';
/** Never show an update older than 2 hours. */
const MAX_AGE_MS = 2 * 60 * 60 * 1000;
/** Random fallback: 30 minutes … 2 hours ago. */
const RANDOM_MIN_MS = 0.5 * 60 * 60 * 1000;
const RANDOM_MAX_MS = MAX_AGE_MS;

let savedUpdatedAt: Date | null = null;
let ephemeralUpdatedAt: Date | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach(listener => listener());
}

function ageMs(date: Date, from = new Date()): number {
  return from.getTime() - date.getTime();
}

function isFresh(date: Date, from = new Date()): boolean {
  const age = ageMs(date, from);
  return age >= 0 && age <= MAX_AGE_MS;
}

function sameMinute(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate() &&
    a.getHours() === b.getHours() &&
    a.getMinutes() === b.getMinutes()
  );
}

/** Random timestamp between 30 minutes and 2 hours ago. */
export function createRandomUpdatedAt(from = new Date()): Date {
  const span = RANDOM_MAX_MS - RANDOM_MIN_MS;
  const back = RANDOM_MIN_MS + Math.random() * span;
  return new Date(from.getTime() - back);
}

export function formatDocumentTicker(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `Документ оновлено о ${hh}:${min} | ${dd}.${mm}.${yyyy}`;
}

/**
 * Document update time always matches the latest «Отримали дані з реєстру»
 * notification when one exists.
 */
export function getDocumentUpdatedAt(): Date {
  const fromNotify = getLatestRegistryReceivedAt();
  if (fromNotify && isFresh(fromNotify)) {
    savedUpdatedAt = fromNotify;
    ephemeralUpdatedAt = null;
    return fromNotify;
  }

  if (savedUpdatedAt && isFresh(savedUpdatedAt)) {
    return savedUpdatedAt;
  }

  if (savedUpdatedAt) {
    savedUpdatedAt = null;
    void AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }

  if (!ephemeralUpdatedAt || !isFresh(ephemeralUpdatedAt)) {
    ephemeralUpdatedAt = createRandomUpdatedAt();
  }
  return ephemeralUpdatedAt;
}

export function getDocumentTickerText(): string {
  return formatDocumentTicker(getDocumentUpdatedAt());
}

export function subscribeDocumentUpdated(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** After both storages hydrate — pick one time and sync ticker + notifications. */
export function reconcileDocumentWithNotifications() {
  const fromNotify = getLatestRegistryReceivedAt();
  const fromSaved =
    savedUpdatedAt && isFresh(savedUpdatedAt) ? savedUpdatedAt : null;

  let chosen: Date;
  if (fromNotify && isFresh(fromNotify) && fromSaved) {
    chosen =
      fromNotify.getTime() >= fromSaved.getTime() ? fromNotify : fromSaved;
  } else if (fromNotify && isFresh(fromNotify)) {
    chosen = fromNotify;
  } else if (fromSaved) {
    chosen = fromSaved;
  } else if (ephemeralUpdatedAt && isFresh(ephemeralUpdatedAt)) {
    chosen = ephemeralUpdatedAt;
  } else {
    chosen = createRandomUpdatedAt();
  }

  savedUpdatedAt = chosen;
  ephemeralUpdatedAt = null;
  ensureRegistryNotifications(chosen);
  void AsyncStorage.setItem(STORAGE_KEY, chosen.toISOString()).catch(() => {});
  emit();
  return chosen;
}

export async function hydrateDocumentUpdatedAt() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }
    const date = new Date(raw);
    if (!isFresh(date)) {
      await AsyncStorage.removeItem(STORAGE_KEY);
      return;
    }
    savedUpdatedAt = date;
    ephemeralUpdatedAt = null;
    emit();
  } catch {
    // ignore
  }
}

/** Persist the moment the user refreshed the document. */
export async function saveDocumentUpdatedAt(date = new Date()) {
  savedUpdatedAt = date;
  ephemeralUpdatedAt = null;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, date.toISOString());
  } catch {
    // ignore
  }
  // Response card is added by the update flow with the real receive time.
  // Ensure it exists (idempotent) without wiping history.
  pushResponse(date);
  emit();
}

export function timesMatchLatestNotification(date: Date = getDocumentUpdatedAt()) {
  const latest = getLatestRegistryReceivedAt();
  return latest ? sameMinute(latest, date) : false;
}
