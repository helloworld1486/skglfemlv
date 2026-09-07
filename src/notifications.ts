import {createAsyncStorage} from '@react-native-async-storage/async-storage';

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  at: Date;
};

type StoredNotification = {
  id: string;
  title: string;
  body: string;
  at: string;
};

type PendingResponse = {
  fireAt: number;
  sentAt: number;
};

const storage = createAsyncStorage('skglfemlv');
const STORAGE_KEY = 'app.notifications';
const PENDING_KEY = 'app.notifications.pendingResponse';

/** Spinner / live wait before the card finishes updating. */
const CARD_UPDATE_MAX_MS = 60_000;
const CARD_UPDATE_MIN_MS = 15_000;

/** Displayed gap for automatic (non-manual) updates. */
const NOTIFY_GAP_MIN_MS = 10 * 60 * 1000;
const NOTIFY_GAP_MAX_MS = 60 * 60 * 1000;

/** Keep at most this many notification cards. */
const MAX_CARDS = 12;

export const TITLE_REQUEST = 'Надсилаємо запит до реєстру';
export const TITLE_RESPONSE = 'Отримали дані з реєстру';
const BODY_REQUEST = 'Ви отримаєте сповіщення про результат';
const BODY_RESPONSE = 'Картка з QR-кодом уже на головному екрані';

let items: AppNotification[] = [];
let pendingTimer: ReturnType<typeof setTimeout> | null = null;
let pendingFireAt: number | null = null;
let plannedReceivedAt: Date | null = null;
let pendingSentAt: Date | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach(listener => listener());
}

function randomBetween(min: number, max: number) {
  return Math.round(min + Math.random() * (max - min));
}

function randomNotifyGapMs() {
  return randomBetween(NOTIFY_GAP_MIN_MS, NOTIFY_GAP_MAX_MS);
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

function trimItems() {
  if (items.length > MAX_CARDS) {
    items = items.slice(0, MAX_CARDS);
  }
}

function commitItems() {
  trimItems();
  emit();
  void persistItems().catch(() => {});
}

async function persistItems() {
  const payload: StoredNotification[] = items.map(item => ({
    id: item.id,
    title: item.title,
    body: item.body,
    at: item.at.toISOString(),
  }));
  await storage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

async function persistPending(pending: PendingResponse | null) {
  if (!pending) {
    await storage.removeItem(PENDING_KEY);
    return;
  }
  await storage.setItem(PENDING_KEY, JSON.stringify(pending));
}

function clearPendingTimer() {
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }
}

function parseStored(raw: string): AppNotification[] {
  const parsed = JSON.parse(raw) as StoredNotification[];
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed
    .filter(
      item =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.body === 'string' &&
        typeof item.at === 'string',
    )
    .map(item => ({
      id: item.id,
      title: item.title,
      body: item.body,
      at: new Date(item.at),
    }));
}

/** Latest «Отримали дані з реєстру» time, if any. */
export function getLatestRegistryReceivedAt(): Date | null {
  const item = items.find(entry => entry.title === TITLE_RESPONSE);
  return item ? item.at : null;
}

function hasResponseNear(receivedAt: Date, toleranceMs = 2_000) {
  const ms = receivedAt.getTime();
  return items.some(
    item =>
      item.title === TITLE_RESPONSE &&
      Math.abs(item.at.getTime() - ms) < toleranceMs,
  );
}

function hasRequestNear(sentAt: Date, toleranceMs = 2_000) {
  const ms = sentAt.getTime();
  return items.some(
    item =>
      item.title === TITLE_REQUEST &&
      Math.abs(item.at.getTime() - ms) < toleranceMs,
  );
}

/** Prepend a request card; keeps previous history. */
function pushRequest(sentAt: Date) {
  if (hasRequestNear(sentAt)) {
    return;
  }
  items = [
    {
      id: `req-${sentAt.getTime()}`,
      title: TITLE_REQUEST,
      body: BODY_REQUEST,
      at: new Date(sentAt.getTime()),
    },
    ...items,
  ];
  commitItems();
}

/** Prepend a response card; keeps previous history. */
export function pushResponse(receivedAt: Date) {
  if (hasResponseNear(receivedAt)) {
    return;
  }
  items = [
    {
      id: `res-${receivedAt.getTime()}`,
      title: TITLE_RESPONSE,
      body: BODY_RESPONSE,
      at: new Date(receivedAt.getTime()),
    },
    ...items,
  ];
  commitItems();
}

/**
 * Seed or prepend an auto-update pair with a random 10–60 min gap.
 * Never wipes previous update history.
 */
export function ensureRegistryNotifications(receivedAt: Date) {
  const latest = getLatestRegistryReceivedAt();
  if (latest && sameMinute(latest, receivedAt)) {
    return;
  }

  // Already have history and this isn't a newer update — leave as is.
  if (latest && receivedAt.getTime() <= latest.getTime()) {
    return;
  }

  const gapMs = randomNotifyGapMs();
  const sentAt = new Date(receivedAt.getTime() - gapMs);

  items = [
    {
      id: `res-${receivedAt.getTime()}`,
      title: TITLE_RESPONSE,
      body: BODY_RESPONSE,
      at: new Date(receivedAt.getTime()),
    },
    {
      id: `req-${sentAt.getTime()}`,
      title: TITLE_REQUEST,
      body: BODY_REQUEST,
      at: sentAt,
    },
    ...items,
  ];
  commitItems();
}

export async function hydrateNotifications() {
  try {
    const [raw, pendingRaw] = await Promise.all([
      storage.getItem(STORAGE_KEY),
      storage.getItem(PENDING_KEY),
    ]);

    if (raw) {
      items = parseStored(raw);
      trimItems();
      emit();
    }

    if (!pendingRaw) {
      return;
    }

    const pending = JSON.parse(pendingRaw) as PendingResponse;
    if (!pending?.fireAt || typeof pending.fireAt !== 'number') {
      await persistPending(null);
      return;
    }

    const sentAtMs =
      typeof pending.sentAt === 'number'
        ? pending.sentAt
        : pending.fireAt - randomNotifyGapMs();

    if (pending.fireAt <= Date.now()) {
      pendingFireAt = null;
      plannedReceivedAt = new Date(pending.fireAt);
      pendingSentAt = new Date(sentAtMs);
      pushRequest(new Date(sentAtMs));
      pushResponse(new Date(pending.fireAt));
      pendingSentAt = null;
      plannedReceivedAt = null;
      await persistPending(null);
    } else {
      plannedReceivedAt = new Date(pending.fireAt);
      pendingSentAt = new Date(sentAtMs);
      pushRequest(new Date(sentAtMs));
      scheduleResponse(pending.fireAt);
      emit();
    }
  } catch {
    // ignore corrupt storage / native errors
  }
}

function scheduleResponse(fireAt: number) {
  clearPendingTimer();
  pendingFireAt = fireAt;
  const delay = Math.max(0, fireAt - Date.now());
  pendingTimer = setTimeout(() => {
    pendingTimer = null;
    pendingFireAt = null;
    const at = plannedReceivedAt ?? new Date(fireAt);
    pushResponse(at);
    pendingSentAt = null;
    void persistPending(null).catch(() => {});
  }, delay);
}

export function getNotifications(): AppNotification[] {
  return items;
}

export function subscribeNotifications(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function formatNotifyWhen(date: Date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}.${yyyy} о ${hh}:${min}`;
}

/**
 * Manual update: request/response use real clock times.
 * Returns UI delay until the card finishes updating (15s–1 min).
 * Previous update cards are kept (max 12 total).
 */
export function beginCardUpdateFlow(): number {
  clearPendingTimer();

  const uiDelayMs = Math.min(
    CARD_UPDATE_MAX_MS,
    randomBetween(CARD_UPDATE_MIN_MS, CARD_UPDATE_MAX_MS),
  );
  const sentAt = new Date();
  const receivedAt = new Date(Date.now() + uiDelayMs);
  plannedReceivedAt = receivedAt;
  pendingSentAt = sentAt;

  pushRequest(sentAt);

  const fireAt = receivedAt.getTime();
  void persistPending({fireAt, sentAt: sentAt.getTime()}).catch(() => {});
  scheduleResponse(fireAt);

  return uiDelayMs;
}

export function peekPlannedReceivedAt(): Date | null {
  return plannedReceivedAt;
}

export function clearPlannedReceivedAt() {
  plannedReceivedAt = null;
  pendingSentAt = null;
}

export function getPendingCardUpdateRemainingMs(): number | null {
  if (!pendingFireAt) {
    return null;
  }
  const remaining = pendingFireAt - Date.now();
  return remaining > 0 ? remaining : null;
}
