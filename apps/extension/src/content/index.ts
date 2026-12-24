import type { ExtractedJob } from '@applywise/shared';
import { sendRuntimeMessage } from '../messaging/client';
import { registerMessageListener } from '../messaging/handlers';
import { resolveAdapterForUrl } from './adapters/registry';

let lastSignature = '';
let debounceTimer: number | null = null;

function runExtraction(): ExtractedJob | null {
  const url = new URL(window.location.href);
  const adapter = resolveAdapterForUrl(url);

  if (!adapter) {
    void sendRuntimeMessage({
      type: 'PAGE_NOT_JOB',
      payload: { url: url.href, platform: null },
    });
    return null;
  }

  const extracted = adapter.extract(document, url);
  if (!extracted) {
    void sendRuntimeMessage({
      type: 'PAGE_NOT_JOB',
      payload: { url: url.href, platform: adapter.platform },
    });
    return null;
  }

  const signature = `${extracted.url}::${extracted.title}::${extracted.company}::${extracted.location}::${extracted.description}`;
  if (signature !== lastSignature) {
    lastSignature = signature;
    void sendRuntimeMessage({
      type: 'JOB_EXTRACTED',
      payload: extracted,
    });
  }

  return extracted;
}

function scheduleExtraction(delayMs = 450): void {
  if (debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
  }
  debounceTimer = window.setTimeout(() => {
    runExtraction();
  }, delayMs);
}

// Listen for explicit extraction triggers from the Background Coordinator
registerMessageListener(async (message) => {
  if (message.type === 'TRIGGER_EXTRACT_ON_TAB') {
    lastSignature = '';
    const job = runExtraction();
    return { ok: true, data: job };
  }
  return undefined;
});

// Initial extraction on page load
scheduleExtraction(500);

// Watch SPA DOM & URL changes (LinkedIn/Indeed split-pane navigation)
let observedHref = window.location.href;
const observer = new MutationObserver(() => {
  if (window.location.href !== observedHref) {
    observedHref = window.location.href;
    lastSignature = '';
  }
  scheduleExtraction(600);
});

if (document.body) {
  observer.observe(document.body, { childList: true, subtree: true });
}
