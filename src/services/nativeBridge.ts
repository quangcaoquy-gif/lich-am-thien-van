/**
 * Native Bridge Abstraction Layer (Capacitor-Ready for Android / iOS)
 *
 * - Provides unified Local Notification scheduling & Shared Preferences storage
 *   for Android Home Screen Widgets.
 * - Falls back cleanly to Web Notification API / ServiceWorker + localStorage
 *   when running in a standard browser or standalone PWA.
 */

export type RuntimePlatform = 'android' | 'ios' | 'web';

export interface NotificationPermissionResult {
  granted: boolean;
  state: 'granted' | 'denied' | 'prompt';
}

export interface LocalReminderPayload {
  id: number;
  title: string;
  body: string;
  /** Exact trigger timestamp in ms (UTC+7 resolved Date.getTime()) */
  triggerAtMs: number;
  extra?: Record<string, string>;
}

export interface WidgetSnapshot {
  solarDate: string;
  weekday: string;
  lunarDate: string;
  canChiDay: string;
  canChiYear: string;
  moonPhaseName: string;
  illumination: number;
  solarTerm: string;
  dominantElement: string;
  updatedAt: string;
}

interface CapacitorPluginRegistry {
  LocalNotifications?: {
    requestPermissions?: () => Promise<{ display: 'granted' | 'denied' | 'prompt' }>;
    checkPermissions?: () => Promise<{ display: 'granted' | 'denied' | 'prompt' }>;
    schedule?: (options: {
      notifications: Array<{
        id: number;
        title: string;
        body: string;
        schedule: { at: Date };
        channelId?: string;
        extra?: Record<string, string>;
      }>;
    }) => Promise<unknown>;
    cancel?: (options: { notifications: Array<{ id: number }> }) => Promise<unknown>;
  };
  Preferences?: {
    configure?: (options: { group: string }) => Promise<void>;
    set?: (options: { key: string; value: string }) => Promise<void>;
    get?: (options: { key: string }) => Promise<{ value: string | null }>;
    remove?: (options: { key: string }) => Promise<void>;
  };
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins?: CapacitorPluginRegistry;
}

const WEB_PREF_PREFIX = 'lich-am-shared:';
const WEB_REMINDERS_KEY = 'lich-am-thien-van:web-reminders:v1';
const WIDGET_PREF_GROUP = 'group.licham.thienvan.widget';
const WIDGET_SNAPSHOT_KEY = 'today_widget_snapshot';

function getCapacitor(): CapacitorGlobal | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { Capacitor?: CapacitorGlobal };
  return w.Capacitor ?? null;
}

export function isNativeCapacitor(): boolean {
  const cap = getCapacitor();
  return Boolean(cap?.isNativePlatform?.());
}

export function getRuntimePlatform(): RuntimePlatform {
  const cap = getCapacitor();
  if (cap?.isNativePlatform?.()) {
    const p = cap.getPlatform?.();
    if (p === 'android') return 'android';
    if (p === 'ios') return 'ios';
  }
  return 'web';
}

/* -------------------------------------------------------------------------- */
/* 1. Notification Bridge (Capacitor LocalNotifications / Web Notification)   */
/* -------------------------------------------------------------------------- */

export async function requestNotificationPermission(): Promise<NotificationPermissionResult> {
  const cap = getCapacitor();
  const nativeNotif = cap?.Plugins?.LocalNotifications;

  if (isNativeCapacitor() && nativeNotif?.requestPermissions) {
    const res = await nativeNotif.requestPermissions();
    return {
      granted: res.display === 'granted',
      state: res.display,
    };
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { granted: false, state: 'denied' };
  }

  if (Notification.permission === 'granted') {
    return { granted: true, state: 'granted' };
  }

  const permission = await Notification.requestPermission();
  return {
    granted: permission === 'granted',
    state: permission === 'default' ? 'prompt' : permission,
  };
}

export async function showInstantNotification(title: string, body: string): Promise<boolean> {
  if (isNativeCapacitor()) {
    await scheduleReminder({
      id: Math.floor(Date.now() % 2_000_000_000),
      title,
      body,
      triggerAtMs: Date.now() + 500,
    });
    return true;
  }

  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, {
          body,
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-192.png',
        });
        return true;
      }
    }
    new Notification(title, { body, icon: '/icons/icon-192.png' });
    return true;
  } catch {
    return false;
  }
}

export async function scheduleReminder(payload: LocalReminderPayload): Promise<void> {
  const cap = getCapacitor();
  const nativeNotif = cap?.Plugins?.LocalNotifications;

  if (isNativeCapacitor() && nativeNotif?.schedule) {
    await nativeNotif.schedule({
      notifications: [
        {
          id: payload.id,
          title: payload.title,
          body: payload.body,
          schedule: { at: new Date(payload.triggerAtMs) },
          channelId: 'lunar-events',
          extra: payload.extra,
        },
      ],
    });
    return;
  }

  // Web fallback: store pending reminder for foreground check / SW sync
  try {
    const raw = window.localStorage.getItem(WEB_REMINDERS_KEY);
    const list: LocalReminderPayload[] = raw ? JSON.parse(raw) : [];
    const filtered = list.filter((item) => item.id !== payload.id);
    filtered.push(payload);
    window.localStorage.setItem(WEB_REMINDERS_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage quota errors
  }
}

export async function cancelReminder(id: number): Promise<void> {
  const cap = getCapacitor();
  const nativeNotif = cap?.Plugins?.LocalNotifications;

  if (isNativeCapacitor() && nativeNotif?.cancel) {
    await nativeNotif.cancel({ notifications: [{ id }] });
    return;
  }

  try {
    const raw = window.localStorage.getItem(WEB_REMINDERS_KEY);
    if (!raw) return;
    const list: LocalReminderPayload[] = JSON.parse(raw);
    const next = list.filter((item) => item.id !== id);
    window.localStorage.setItem(WEB_REMINDERS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Flush any due web fallback reminders while the PWA is open.
 */
export async function syncDueWebReminders(): Promise<number> {
  if (isNativeCapacitor() || typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(WEB_REMINDERS_KEY);
    if (!raw) return 0;
    const list: LocalReminderPayload[] = JSON.parse(raw);
    const now = Date.now();
    const due = list.filter((item) => item.triggerAtMs <= now);
    const upcoming = list.filter((item) => item.triggerAtMs > now);

    let dispatched = 0;
    for (const item of due) {
      const ok = await showInstantNotification(item.title, item.body);
      if (ok) dispatched += 1;
    }

    if (due.length > 0) {
      window.localStorage.setItem(WEB_REMINDERS_KEY, JSON.stringify(upcoming));
    }
    return dispatched;
  } catch {
    return 0;
  }
}

/* -------------------------------------------------------------------------- */
/* 2. Shared Preferences Bridge (Android Widget / Capacitor Preferences)      */
/* -------------------------------------------------------------------------- */

async function ensureNativePrefGroup(): Promise<CapacitorPluginRegistry['Preferences'] | null> {
  const cap = getCapacitor();
  const prefs = cap?.Plugins?.Preferences;
  if (!isNativeCapacitor() || !prefs) return null;
  if (prefs.configure) {
    await prefs.configure({ group: WIDGET_PREF_GROUP });
  }
  return prefs;
}

export async function setSharedPreference(key: string, value: string): Promise<void> {
  const prefs = await ensureNativePrefGroup();
  if (prefs?.set) {
    await prefs.set({ key, value });
    return;
  }
  try {
    window.localStorage.setItem(`${WEB_PREF_PREFIX}${key}`, value);
  } catch {
    // Ignore storage errors
  }
}

export async function getSharedPreference(key: string): Promise<string | null> {
  const prefs = await ensureNativePrefGroup();
  if (prefs?.get) {
    const res = await prefs.get({ key });
    return res.value ?? null;
  }
  try {
    return window.localStorage.getItem(`${WEB_PREF_PREFIX}${key}`);
  } catch {
    return null;
  }
}

export async function removeSharedPreference(key: string): Promise<void> {
  const prefs = await ensureNativePrefGroup();
  if (prefs?.remove) {
    await prefs.remove({ key });
    return;
  }
  try {
    window.localStorage.removeItem(`${WEB_PREF_PREFIX}${key}`);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Persist today's summarized astronomical & lunar snapshot so an Android Home Screen Widget
 * (reading SharedPreferences `group.licham.thienvan.widget`) can render offline.
 */
export async function syncWidgetSnapshot(snapshot: WidgetSnapshot): Promise<void> {
  await setSharedPreference(WIDGET_SNAPSHOT_KEY, JSON.stringify(snapshot));
}

export async function readWidgetSnapshot(): Promise<WidgetSnapshot | null> {
  const raw = await getSharedPreference(WIDGET_SNAPSHOT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WidgetSnapshot;
  } catch {
    return null;
  }
}
