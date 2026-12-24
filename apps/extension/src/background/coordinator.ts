import type { TabJobState } from '@applywise/shared';
import { sendTabMessage } from '../messaging/client';
import { registerMessageListener } from '../messaging/handlers';
import { getTabJobState, setTabJobState } from '../storage/session.storage';
import { notifySidePanelActiveJob, updateBadgeForTab } from './tab-manager';

async function getActiveTab(): Promise<chrome.tabs.Tab | null> {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  return tab ?? null;
}

export function registerBackgroundCoordinator(): void {
  registerMessageListener(async (message, sender) => {
    switch (message.type) {
      case 'JOB_EXTRACTED': {
        const tabId = sender.tab?.id;
        if (tabId === undefined) return { ok: false, error: 'Missing sender tab id' };

        const state: TabJobState = {
          tabId,
          url: message.payload.url,
          isSupportedPage: true,
          platform: message.payload.platform,
          job: message.payload,
          updatedAt: new Date().toISOString(),
        };

        await setTabJobState(state);
        await updateBadgeForTab(tabId, true);
        await notifySidePanelActiveJob(state);
        return { ok: true, data: state };
      }

      case 'PAGE_NOT_JOB': {
        const tabId = sender.tab?.id;
        if (tabId === undefined) return { ok: false, error: 'Missing sender tab id' };

        const state: TabJobState = {
          tabId,
          url: message.payload.url,
          isSupportedPage: Boolean(message.payload.platform),
          platform: message.payload.platform,
          job: null,
          updatedAt: new Date().toISOString(),
        };

        await setTabJobState(state);
        await updateBadgeForTab(tabId, false);
        await notifySidePanelActiveJob(state);
        return { ok: true, data: state };
      }

      case 'GET_ACTIVE_JOB': {
        const activeTab = await getActiveTab();
        if (!activeTab?.id) return { ok: true, data: null };
        const state = await getTabJobState(activeTab.id);
        return { ok: true, data: state };
      }

      case 'EXTRACT_ACTIVE_JOB': {
        const activeTab = await getActiveTab();
        if (!activeTab?.id) {
          return { ok: false, error: 'No active browser tab found' };
        }
        const res = await sendTabMessage(activeTab.id, { type: 'TRIGGER_EXTRACT_ON_TAB' });
        if (!res.ok) {
          return res;
        }
        const updatedState = await getTabJobState(activeTab.id);
        return { ok: true, data: updatedState };
      }

      default:
        return undefined;
    }
  });
}
