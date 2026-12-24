import {
  ExtensionMessageSchema,
  type ExtensionActionResponse,
  type ExtensionMessage,
} from '@applywise/shared';

export type MessageHandler = (
  message: ExtensionMessage,
  sender: chrome.runtime.MessageSender,
) => Promise<ExtensionActionResponse | void>;

export function registerMessageListener(handler: MessageHandler): () => void {
  const listener = (
    rawMessage: unknown,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response?: ExtensionActionResponse) => void,
  ): boolean => {
    const parsed = ExtensionMessageSchema.safeParse(rawMessage);
    if (!parsed.success) {
      return false;
    }

    handler(parsed.data, sender)
      .then((res) => {
        if (res !== undefined) {
          sendResponse(res);
        }
      })
      .catch((err) => {
        sendResponse({
          ok: false,
          error: err instanceof Error ? err.message : 'Unexpected message handler error',
        });
      });

    return true; // Keep message channel open for async response
  };

  chrome.runtime.onMessage.addListener(listener);
  return () => chrome.runtime.onMessage.removeListener(listener);
}
