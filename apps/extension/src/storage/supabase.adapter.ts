import type { SupportedStorage } from '@supabase/supabase-js';

/**
 * Persists Supabase auth sessions in chrome.storage.local so login state
 * survives side-panel closes and MV3 service worker restarts.
 */
export const chromeSupabaseStorageAdapter: SupportedStorage = {
  async getItem(key: string): Promise<string | null> {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const data = await chrome.storage.local.get(key);
      return (data[key] as string | undefined) ?? null;
    }
    return window.localStorage.getItem(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.set({ [key]: value });
      return;
    }
    window.localStorage.setItem(key, value);
  },
  async removeItem(key: string): Promise<void> {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.remove(key);
      return;
    }
    window.localStorage.removeItem(key);
  },
};
