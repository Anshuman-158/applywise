import type { TabJobState } from '@applywise/shared';
import { getTabJobState, removeTabJobState } from '../storage/session.storage';

export async function updateBadgeForTab(tabId: number, hasJob: boolean): Promise<void> {
  try {
    await chrome.action.setBadgeText({
      tabId,
      text: hasJob ? 'JD' : '',
    });
    if (hasJob) {
      await chrome.action.setBadgeBackgroundColor({
        tabId,
        color: '#4f46e5',
      });
    }
  } catch {
    // Tab may have closed mid-update
  }
}

export async function notifySidePanelActiveJob(state: TabJobState | null): Promise<void> {
  try {
    await chrome.runtime.sendMessage({
      type: 'ACTIVE_JOB_UPDATED',
      payload: state,
    });
  } catch {
    // Side panel is closed; safely ignore
  }
}

export function registerTabLifecycleListeners(): void {
  chrome.tabs.onActivated.addListener(async ({ tabId }) => {
    const state = await getTabJobState(tabId);
    await updateBadgeForTab(tabId, Boolean(state?.job));
    await notifySidePanelActiveJob(state);
  });

  chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.active) {
      const state = await getTabJobState(tabId);
      await notifySidePanelActiveJob(state);
    }
  });

  chrome.tabs.onRemoved.addListener(async (tabId) => {
    await removeTabJobState(tabId);
  });
}
