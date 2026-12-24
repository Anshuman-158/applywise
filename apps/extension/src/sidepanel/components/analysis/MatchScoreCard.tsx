import type { MatchAnalysisResult } from '@applywise/shared';
import { BookmarkCheck, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface MatchScoreCardProps {
  analysis: MatchAnalysisResult;
  onSaveToTracker: () => Promise<void>;
  savingApplication: boolean;
  saved: boolean;
}

function getScoreTone(score: number): 'green' | 'amber' | 'red' {
  if (score >= 75) return 'green';
  if (score >= 50) return 'amber';
  return 'red';
}

export function MatchScoreCard({
  analysis,
  onSaveToTracker,
  savingApplication,
  saved,
}: MatchScoreCardProps) {
  const { totalScore, breakdown, skillGaps } = analysis;
  const tone = getScoreTone(totalScore);

  const breakdownRows = [
    { label: 'Required Skills', item: breakdown.requiredSkills },
    { label: 'Preferred Skills', item: breakdown.preferredSkills },
    { label: 'Experience Alignment', item: breakdown.experience },
    { label: 'Qualifications & ATS', item: breakdown.qualificationsAndKeywords },
  ];

  return (
    <div className="space-y-3">
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Deterministic Match Score
            </span>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{totalScore}%</span>
              <Badge tone={tone}>
                {totalScore >= 75 ? 'Strong Match' : totalScore >= 50 ? 'Moderate Match' : 'Needs Tailoring'}
              </Badge>
            </div>
          </div>

          <Button
            size="sm"
            variant={saved ? 'secondary' : 'primary'}
            loading={savingApplication}
            onClick={onSaveToTracker}
          >
            <BookmarkCheck className="h-3.5 w-3.5" />
            {saved ? 'Saved' : 'Save Job'}
          </Button>
        </div>

        <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
          {breakdownRows.map(({ label, item }) => (
            <div key={label}>
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">{label}</span>
                <span className="font-semibold text-slate-900">
                  {item.score} / {item.maxScore}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">{item.reason}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          Matched Skills ({skillGaps.matchedRequiredSkills.length + skillGaps.matchedPreferredSkills.length})
        </h3>
        <div className="mt-2 flex flex-wrap gap-1">
          {skillGaps.matchedRequiredSkills.map((skill) => (
            <Badge key={`req-${skill}`} tone="green">
              {skill}
            </Badge>
          ))}
          {skillGaps.matchedPreferredSkills.map((skill) => (
            <Badge key={`pref-${skill}`} tone="brand">
              {skill}
            </Badge>
          ))}
          {skillGaps.matchedRequiredSkills.length === 0 &&
            skillGaps.matchedPreferredSkills.length === 0 && (
              <span className="text-xs text-slate-500">No direct skill overlaps detected.</span>
            )}
        </div>
      </Card>

      <Card>
        <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
          Skill & Keyword Gaps (
          {skillGaps.missingRequiredSkills.length +
            skillGaps.missingPreferredSkills.length +
            skillGaps.missingAtsKeywords.length}
          )
        </h3>

        {skillGaps.summary && (
          <p className="mt-1.5 text-xs text-slate-600">{skillGaps.summary}</p>
        )}

        {skillGaps.missingRequiredSkills.length > 0 && (
          <div className="mt-2">
            <span className="text-[11px] font-medium text-rose-700">Missing Required</span>
            <div className="mt-1 flex flex-wrap gap-1">
              {skillGaps.missingRequiredSkills.map((s) => (
                <Badge key={s} tone="red">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {skillGaps.missingPreferredSkills.length > 0 && (
          <div className="mt-2">
            <span className="text-[11px] font-medium text-amber-700">Missing Preferred</span>
            <div className="mt-1 flex flex-wrap gap-1">
              {skillGaps.missingPreferredSkills.map((s) => (
                <Badge key={s} tone="amber">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {skillGaps.missingAtsKeywords.length > 0 && (
          <div className="mt-2">
            <span className="text-[11px] font-medium text-slate-600">Missing ATS Keywords</span>
            <div className="mt-1 flex flex-wrap gap-1">
              {skillGaps.missingAtsKeywords.map((s) => (
                <Badge key={s} tone="slate">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {skillGaps.gaps.length > 0 && (
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
            {skillGaps.gaps.map((gap) => (
              <div key={`${gap.category}-${gap.skill}`} className="rounded-lg bg-slate-50 p-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">{gap.skill}</span>
                  <Badge tone={gap.importance === 'high' ? 'red' : 'amber'}>
                    {gap.importance}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">{gap.recommendation}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
