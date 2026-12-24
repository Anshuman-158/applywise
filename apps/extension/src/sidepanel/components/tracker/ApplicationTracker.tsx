import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  type ApplicationRecord,
  type ApplicationStatus,
} from '@applywise/shared';
import { Calendar, ExternalLink, FolderOpen, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { applicationService } from '../../../services/application.service';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ErrorBanner } from '../ui/ErrorBanner';
import { Spinner } from '../ui/Spinner';

interface ApplicationTrackerProps {
  onOpenApplication: (app: ApplicationRecord) => void;
  refreshTrigger: number;
}

const STATUS_BADGE_TONE: Record<ApplicationStatus, 'slate' | 'brand' | 'amber' | 'green' | 'red'> = {
  saved: 'slate',
  applied: 'brand',
  interview: 'amber',
  offer: 'green',
  rejected: 'red',
};

export function ApplicationTracker({
  onOpenApplication,
  refreshTrigger,
}: ApplicationTrackerProps) {
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const loadRequestId = useRef(0);

  useEffect(() => {
    const requestId = ++loadRequestId.current;
    let active = true;
    setLoading(true);
    setError(null);

    applicationService
      .list(filter === 'all' ? undefined : filter)
      .then((data) => {
        if (active && requestId === loadRequestId.current) setApplications(data);
      })
      .catch((err: unknown) => {
        if (active && requestId === loadRequestId.current) {
          setError(err instanceof Error ? err.message : 'Failed to load applications');
        }
      })
      .finally(() => {
        if (active && requestId === loadRequestId.current) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filter, refreshTrigger]);

  async function handleStatusChange(appId: string, status: ApplicationStatus) {
    try {
      const updated = await applicationService.update(appId, { status });
      setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  }

  async function handleSaveNotes(appId: string) {
    try {
      const updated = await applicationService.update(appId, { notes: notesDraft });
      setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      setEditingNotesId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save notes');
    }
  }

  async function handleDelete(appId: string) {
    try {
      await applicationService.remove(appId);
      setApplications((prev) => prev.filter((a) => a.id !== appId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete application');
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
            filter === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          All
        </button>
        {APPLICATION_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
              filter === status
                ? 'bg-brand-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {APPLICATION_STATUS_LABELS[status]}
          </button>
        ))}
      </div>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      {loading ? (
        <Spinner label="Loading saved applications..." />
      ) : applications.length === 0 ? (
        <Card className="text-center text-xs text-slate-500">
          No applications in this view yet. Analyze a job and click <strong>Save Job</strong>.
        </Card>
      ) : (
        <div className="space-y-2.5">
          {applications.map((app) => (
            <Card key={app.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">{app.title}</h3>
                  <p className="text-[11px] text-slate-500">
                    {app.company} · {app.location}
                  </p>
                </div>
                {app.matchScore !== null && (
                  <Badge tone={app.matchScore >= 75 ? 'green' : 'amber'}>
                    {app.matchScore}% Match
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Badge tone={STATUS_BADGE_TONE[app.status]}>
                    {APPLICATION_STATUS_LABELS[app.status]}
                  </Badge>
                  <select
                    value={app.status}
                    onChange={(e) =>
                      handleStatusChange(app.id, e.target.value as ApplicationStatus)
                    }
                    className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-700"
                  >
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {APPLICATION_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onOpenApplication(app)}
                    title="Open in workspace"
                    className="rounded p-1 text-slate-500 hover:bg-brand-50 hover:text-brand-600"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={app.jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    title="Open job posting"
                    className="rounded p-1 text-slate-500 hover:bg-slate-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(app.id)}
                    title="Delete application"
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {app.deadline && (
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Calendar className="h-3 w-3" /> Deadline:{' '}
                  {new Date(app.deadline).toLocaleDateString()}
                </p>
              )}

              {editingNotesId === app.id ? (
                <div className="space-y-1.5">
                  <textarea
                    rows={2}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Add referral contact, interview dates, or prep notes..."
                    className="w-full rounded border border-slate-200 p-1.5 text-xs focus:border-brand-500 focus:outline-none"
                  />
                  <div className="flex gap-1.5">
                    <Button size="sm" onClick={() => handleSaveNotes(app.id)}>
                      Save Note
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingNotesId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNotesId(app.id);
                    setNotesDraft(app.notes);
                  }}
                  className="w-full rounded bg-slate-50 px-2 py-1 text-left text-[11px] text-slate-600 hover:bg-slate-100"
                >
                  {app.notes ? app.notes : '+ Add application notes...'}
                </button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
