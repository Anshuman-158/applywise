import type { ChatMessage } from '@applywise/shared';
import { MessageSquare, Send, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { chatService } from '../../../services/chat.service';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ErrorBanner } from '../ui/ErrorBanner';

interface CareerChatPanelProps {
  jobId: string | null;
  resumeId: string | null;
  jobTitle?: string;
}

const QUICK_PROMPTS = [
  'What interview questions should I expect for this role?',
  'How can I address my missing skills honestly?',
  'Which 2 projects on my resume should I highlight most?',
];

export function CareerChatPanel({ jobId, resumeId, jobTitle }: CareerChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setMessages([]);
    if (!jobId) {
      setLoading(false);
      return () => {
        active = false;
      };
    }
    setLoading(true);
    setError(null);
    chatService
      .getHistory(jobId)
      .then((history) => {
        if (active) setMessages(history);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load chat');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [jobId]);

  async function sendQuestion(text: string) {
    if (!jobId || !resumeId || !text.trim()) return;
    setSending(true);
    setError(null);
    try {
      const res = await chatService.sendMessage({
        jobId,
        resumeId,
        message: text.trim(),
      });
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      setInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    if (!jobId) return;
    try {
      await chatService.clearHistory(jobId);
      setMessages([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear chat');
    }
  }

  if (!jobId || !resumeId) {
    return (
      <Card className="text-center text-xs text-slate-500">
        Run <strong>Analyze Match</strong> on a job first to start a job-specific career coaching chat.
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      <Card className="flex items-center justify-between py-2">
        <div className="flex items-center gap-1.5">
          <MessageSquare className="h-3.5 w-3.5 text-brand-600" />
          <span className="truncate text-xs font-semibold text-slate-900">
            {jobTitle ? `Coach: ${jobTitle}` : 'Career Assistant'}
          </span>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600"
          >
            <Trash2 className="h-3 w-3" /> Clear
          </button>
        )}
      </Card>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      {messages.length === 0 && !loading && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-slate-500">Suggested questions:</p>
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendQuestion(prompt)}
              className="block w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left text-xs text-slate-700 hover:border-brand-400 hover:bg-brand-50/40"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
              msg.role === 'user'
                ? 'ml-6 bg-brand-600 text-white'
                : 'mr-4 border border-slate-200 bg-white text-slate-800'
            }`}
          >
            {msg.content}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(input);
        }}
        className="flex gap-1.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about interview prep, skill gaps, or role fit..."
          className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-brand-500 focus:outline-none"
        />
        <Button type="submit" size="sm" loading={sending} disabled={!input.trim()}>
          <Send className="h-3.5 w-3.5" />
        </Button>
      </form>
    </div>
  );
}
