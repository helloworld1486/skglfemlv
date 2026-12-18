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

/** Spinner / live wait before the card finishes updating (manual). */
const CARD_UPDATE_MIN_MS = 90_000; // 1.5 min
const CARD_UPDATE_MAX_MS = 120_000; // 2 min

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

/** Stable 10–60 min gap derived from response time (idempotent normalize). */
function stableNotifyGapMs(receivedAt: Date) {
  const span = NOTIFY_GAP_MAX_MS - NOTIFY_GAP_MIN_MS;
  return NOTIFY_GAP_MIN_MS + (Math.abs(receivedAt.getTime()) % (span + 1));
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function sortByTimeDesc(list: AppNotification[]) {
  return [...list].sort((a, b) => b.at.getTime() - a.at.getTime());
}

function isManualId(id: string) {
  return id.startsWith('manual-');
}

/**
 * Auto history: one request+response pair per calendar day (latest response).
 * Request is always earlier than its response.
 * Manual pairs are kept as-is. Always newest-first.
 */
function normalizeItems(list: AppNotification[]): AppNotification[] {
  const manuals = list.filter(item => isManualId(item.id));
  const nonManual = list.filter(item => !isManualId(item.id));

  const responsesByDay = new Map<string, AppNotification>();
  const requestsByDay = new Map<string, AppNotification>();

  for (const item of nonManual) {
    const key = dayKey(item.at);
    if (item.title === TITLE_RESPONSE || item.id.startsWith('auto-res-')) {
      const prev = responsesByDay.get(key);
      if (!prev || item.at.getTime() > prev.at.getTime()) {
        responsesByDay.set(key, {
          id: `auto-res-${key}`,
          title: TITLE_RESPONSE,
          body: BODY_RESPONSE,
          at: new Date(item.at.getTime()),
        });
      }
    }
    if (item.title === TITLE_REQUEST || item.id.startsWith('auto-req-')) {
      const prev = requestsByDay.get(key);
      // Prefer the latest request that is still before we pick the response later.
      if (!prev || item.at.getTime() > prev.at.getTime()) {
        requestsByDay.set(key, {
          id: `auto-req-${key}`,
          title: TITLE_REQUEST,
          body: BODY_REQUEST,
          at: new Date(item.at.getTime()),
        });
      }
    }
  }

  const autoPairs: AppNotification[] = [];
  for (const [key, response] of responsesByDay) {
    let request = requestsByDay.get(key);
    // Request must be earlier than response; otherwise rebuild gap.
    if (!request || request.at.getTime() >= response.at.getTime()) {
      const gapMs = stableNotifyGapMs(response.at);
      request = {
        id: `auto-req-${key}`,
        title: TITLE_REQUEST,
        body: BODY_REQUEST,
        at: new Date(response.at.getTime() - gapMs),
      };
    } else {
      request = {
        ...request,
        id: `auto-req-${key}`,
      };
    }
    autoPairs.push(response, request);
  }

  return sortByTimeDesc([...manuals, ...autoPairs]);
}

function trimItems() {
  if (items.length > MAX_CARDS) {
    items = items.slice(0, MAX_CARDS);
  }
}

function commitItems() {
  items = normalizeItems(items);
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
  const sorted = sortByTimeDesc(items);
  const item = sorted.find(entry => entry.title === TITLE_RESPONSE);
  return item ? item.at : null;
}

function hasManualResponseNear(receivedAt: Date, toleranceMs = 2_000) {
  const ms = receivedAt.getTime();
  return items.some(
    item =>
      isManualId(item.id) &&
      item.title === TITLE_RESPONSE &&
      Math.abs(item.at.getTime() - ms) < toleranceMs,
  );
}

function hasManualRequestNear(sentAt: Date, toleranceMs = 2_000) {
  const ms = sentAt.getTime();
  return items.some(
    item =>
      isManualId(item.id) &&
      item.title === TITLE_REQUEST &&
      Math.abs(item.at.getTime() - ms) < toleranceMs,
  );
}

/** Manual request card; time must be before its response. */
function pushManualRequest(sentAt: Date) {
  if (hasManualRequestNear(sentAt)) {
    return;
  }
  items = [
    {
      id: `manual-req-${sentAt.getTime()}`,
      title: TITLE_REQUEST,
      body: BODY_REQUEST,
      at: new Date(sentAt.getTime()),
    },
    ...items,
  ];
  commitItems();
}

/** Manual / finalize response card. */
export function pushResponse(receivedAt: Date) {
  if (hasManualResponseNear(receivedAt)) {
    return;
  }

  // Prefer updating same-day auto card when this isn't an in-flight manual pair.
  const pendingManual = pendingSentAt != null;
  if (!pendingManual) {
    ensureRegistryNotifications(receivedAt);
    return;
  }

  items = [
    {
      id: `manual-res-${receivedAt.getTime()}`,
      title: TITLE_RESPONSE,
      body: BODY_RESPONSE,
      at: new Date(receivedAt.getTime()),
    },
    ...items,
  ];
  commitItems();
}

/**
 * Automatic update: one request+response pair per calendar day (latest).
 * Request is always earlier than response (10–60 min gap).
 */
export function ensureRegistryNotifications(receivedAt: Date) {
  const key = dayKey(receivedAt);
  const autoResId = `auto-res-${key}`;
  const autoReqId = `auto-req-${key}`;
  const existing = items.find(item => item.id === autoResId);

  if (existing && existing.at.getTime() >= receivedAt.getTime()) {
    commitItems();
    return;
  }

  const gapMs = stableNotifyGapMs(receivedAt);
  const sentAt = new Date(receivedAt.getTime() - gapMs);

  items = [
    {
      id: autoResId,
      title: TITLE_RESPONSE,
      body: BODY_RESPONSE,
      at: new Date(receivedAt.getTime()),
    },
    {
      id: autoReqId,
      title: TITLE_REQUEST,
      body: BODY_REQUEST,
      at: sentAt,
    },
    ...items.filter(item => item.id !== autoResId && item.id !== autoReqId),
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
      commitItems();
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
      typeof pending.sentAt === 'number' ? pending.sentAt : pending.fireAt - 30_000;

    // Request must always be earlier than response.
    const safeSentMs = Math.min(sentAtMs, pending.fireAt - 1_000);

    if (pending.fireAt <= Date.now()) {
      pendingFireAt = null;
      plannedReceivedAt = new Date(pending.fireAt);
      pendingSentAt = new Date(safeSentMs);
      pushManualRequest(new Date(safeSentMs));
      pushResponse(new Date(pending.fireAt));
      pendingSentAt = null;
      plannedReceivedAt = null;
      await persistPending(null);
    } else {
      plannedReceivedAt = new Date(pending.fireAt);
      pendingSentAt = new Date(safeSentMs);
      pushManualRequest(new Date(safeSentMs));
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
  // Must return a stable reference when the store is unchanged
  // (useSyncExternalStore), otherwise React hits max update depth.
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
 * Manual update: request/response use real clock times (request earlier).
 * Returns UI delay until the card finishes updating (1.5–2 min).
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

  const fireAt = receivedAt.getTime();
  void persistPending({fireAt, sentAt: sentAt.getTime()}).catch(() => {});
  // Arm pendingFireAt before request emit so UI subscribers don't see a
  // "finished" gap between request push and scheduleResponse.
  scheduleResponse(fireAt);
  pushManualRequest(sentAt);

  return uiDelayMs;
}

export function peekPlannedReceivedAt(): Date | null {
  return plannedReceivedAt;
}

export function clearPlannedReceivedAt() {
  plannedReceivedAt = null;
  pendingSentAt = null;
}

/** Stop in-flight manual update timers/state (UI finished or cancelled). */
export function completePendingCardUpdate() {
  clearPendingTimer();
  pendingFireAt = null;
  plannedReceivedAt = null;
  pendingSentAt = null;
  void persistPending(null).catch(() => {});
}

export function getPendingCardUpdateRemainingMs(): number | null {
  if (!pendingFireAt) {
    return null;
  }
  const remaining = pendingFireAt - Date.now();
  return remaining > 0 ? remaining : null;
}

/** True while a manual card update is still waiting for its response. */
export function hasPendingCardUpdate(): boolean {
  return pendingFireAt != null && pendingFireAt > Date.now();
}
