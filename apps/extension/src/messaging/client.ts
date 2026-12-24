import type {
  ExtensionActionResponse,
  ExtensionMessage,
} from '@applywise/shared';

export async function sendRuntimeMessage<T = unknown>(
  message: ExtensionMessage,
): Promise<ExtensionActionResponse<T>> {
  try {
    const response = (await chrome.runtime.sendMessage(message)) as
      | ExtensionActionResponse<T>
      | undefined;
    if (!response) {
      return { ok: false, error: 'No response from background coordinator' };
    }
    return response;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to send extension message',
    };
  }
}

export async function sendTabMessage<T = unknown>(
  tabId: number,
  message: ExtensionMessage,
): Promise<ExtensionActionResponse<T>> {
  try {
    const response = (await chrome.tabs.sendMessage(tabId, message)) as
      | ExtensionActionResponse<T>
      | undefined;
    if (!response) {
      return { ok: false, error: 'No response from job page content script' };
    }
    return response;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Content script unavailable on this tab',
    };
  }
}
