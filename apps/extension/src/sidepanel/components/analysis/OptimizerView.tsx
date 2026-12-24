import type { OptimizationSuggestions } from '@applywise/shared';
import { Copy, Check, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface OptimizerViewProps {
  optimizations: OptimizationSuggestions | null;
  loading: boolean;
  onGenerate: () => Promise<void>;
  disabled: boolean;
}

export function OptimizerView({
  optimizations,
  loading,
  onGenerate,
  disabled,
}: OptimizerViewProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  async function copyText(text: string, idx: number) {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1500);
  }

  return (
    <div className="space-y-3">
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold text-slate-900">Resume Optimization</h2>
            <p className="text-[11px] text-slate-500">
              Tailors your real experience without inventing skills or roles.
            </p>
          </div>
          <Button size="sm" loading={loading} disabled={disabled} onClick={onGenerate}>
            <Wand2 className="h-3.5 w-3.5" />
            {optimizations ? 'Regenerate' : 'Optimize'}
          </Button>
        </div>
      </Card>

      {optimizations && (
        <>
          {optimizations.summarySuggestion && (
            <Card>
              <h3 className="text-xs font-semibold text-slate-900">Tailored Summary</h3>
              <p className="mt-1.5 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700">
                {optimizations.summarySuggestion}
              </p>
            </Card>
          )}

          {optimizations.bulletSuggestions.map((item, idx) => (
            <Card key={idx} className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge tone="brand">{item.section}</Badge>
                <button
                  type="button"
                  onClick={() => copyText(item.suggestedText, idx)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-brand-600"
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-md bg-rose-50/70 p-2 text-[11px] text-slate-600">
                <span className="font-semibold text-rose-700">Original: </span>
                {item.originalText}
              </div>

              <div className="rounded-md bg-emerald-50/70 p-2 text-xs text-slate-800">
                <span className="font-semibold text-emerald-700">Suggested: </span>
                {item.suggestedText}
              </div>

              <p className="text-[11px] text-slate-500">{item.rationale}</p>
            </Card>
          ))}

          {optimizations.generalTips.length > 0 && (
            <Card>
              <h3 className="text-xs font-semibold text-slate-900">Additional Tips</h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600">
                {optimizations.generalTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
