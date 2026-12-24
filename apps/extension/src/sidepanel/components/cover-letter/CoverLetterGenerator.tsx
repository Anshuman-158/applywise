import { COVER_LETTER_TONES, type CoverLetterTone } from '@applywise/shared';
import { Check, Copy, FileSignature } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface CoverLetterGeneratorProps {
  coverLetter: string;
  onChangeCoverLetter: (value: string) => void;
  onGenerate: (tone: CoverLetterTone, customNotes?: string) => Promise<void>;
  loading: boolean;
  disabled: boolean;
}

export function CoverLetterGenerator({
  coverLetter,
  onChangeCoverLetter,
  onGenerate,
  loading,
  disabled,
}: CoverLetterGeneratorProps) {
  const [tone, setTone] = useState<CoverLetterTone>('professional');
  const [customNotes, setCustomNotes] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!coverLetter) return;
    await navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-3">
      <Card className="space-y-2.5">
        <div>
          <h2 className="text-xs font-semibold text-slate-900">Cover Letter Generator</h2>
          <p className="text-[11px] text-slate-500">
            Grounded strictly in your resume and the target role.
          </p>
        </div>

        <div className="flex gap-1.5">
          {COVER_LETTER_TONES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTone(t)}
              className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium capitalize transition ${
                tone === t
                  ? 'border-brand-600 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={customNotes}
          onChange={(e) => setCustomNotes(e.target.value)}
          placeholder="Optional note (e.g. highlight my distributed systems project)"
          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
        />

        <Button
          size="sm"
          loading={loading}
          disabled={disabled}
          onClick={() => onGenerate(tone, customNotes.trim() || undefined)}
          className="w-full"
        >
          <FileSignature className="h-3.5 w-3.5" />
          {coverLetter ? 'Regenerate Cover Letter' : 'Generate Cover Letter'}
        </Button>
      </Card>

      {coverLetter && (
        <Card className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">Editable Draft</span>
            <Button size="sm" variant="secondary" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy
                </>
              )}
            </Button>
          </div>
          <textarea
            rows={12}
            value={coverLetter}
            onChange={(e) => onChangeCoverLetter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 p-2.5 text-xs leading-relaxed text-slate-800 focus:border-brand-500 focus:outline-none"
          />
        </Card>
      )}
    </div>
  );
}
