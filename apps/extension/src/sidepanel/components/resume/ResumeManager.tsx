import type { ResumeRecord } from '@applywise/shared';
import { CheckCircle2, FileText, Star, Trash2, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { resumeService } from '../../../services/resume.service';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ErrorBanner } from '../ui/ErrorBanner';

interface ResumeManagerProps {
  resumes: ResumeRecord[];
  selectedResumeId: string | null;
  onSelect: (id: string) => void;
  onReload: () => Promise<void>;
}

export function ResumeManager({
  resumes,
  selectedResumeId,
  onSelect,
  onReload,
}: ResumeManagerProps) {
  const [uploadMode, setUploadMode] = useState<'file' | 'text'>('file');
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFileUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError('Please choose a PDF or DOCX resume file.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const created = await resumeService.uploadFile(file, title.trim() || undefined);
      setTitle('');
      setFile(null);
      await onReload();
      onSelect(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload resume');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const created = await resumeService.createFromText({
        title: title.trim() || 'Pasted Resume',
        rawText,
        isDefault: resumes.length === 0,
      });
      setTitle('');
      setRawText('');
      await onReload();
      onSelect(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save resume');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSetDefault(resumeId: string) {
    setBusyId(resumeId);
    setError(null);
    try {
      await resumeService.update(resumeId, { isDefault: true });
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update default resume');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(resumeId: string) {
    setBusyId(resumeId);
    setError(null);
    try {
      await resumeService.remove(resumeId);
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete resume');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3">
      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Add Master Resume</h2>
          <div className="flex rounded-md bg-slate-100 p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setUploadMode('file')}
              className={`rounded px-2 py-0.5 ${
                uploadMode === 'file' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              PDF / DOCX
            </button>
            <button
              type="button"
              onClick={() => setUploadMode('text')}
              className={`rounded px-2 py-0.5 ${
                uploadMode === 'text' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Paste Text
            </button>
          </div>
        </div>

        <ErrorBanner message={error} onDismiss={() => setError(null)} />

        {uploadMode === 'file' ? (
          <form onSubmit={handleFileUpload} className="mt-2 space-y-2.5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Label (e.g. Full-Stack Resume)"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
            />
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center hover:border-brand-500">
              <Upload className="mb-1 h-4 w-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-700">
                {file ? file.name : 'Choose PDF or DOCX (max 5 MB)'}
              </span>
              <input
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <Button type="submit" loading={submitting} className="w-full" size="sm">
              Upload & Analyze Resume
            </Button>
          </form>
        ) : (
          <form onSubmit={handleTextSubmit} className="mt-2 space-y-2.5">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Label (e.g. Backend Intern Resume)"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
            />
            <textarea
              required
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your full resume text here..."
              className="w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-brand-500 focus:outline-none"
            />
            <Button type="submit" loading={submitting} className="w-full" size="sm">
              Save & Analyze Resume
            </Button>
          </form>
        )}
      </Card>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Saved Resumes ({resumes.length})
        </h3>
        {resumes.length === 0 ? (
          <Card className="text-center text-xs text-slate-500">
            No resumes saved yet. Upload a PDF/DOCX or paste your resume above to unlock AI matching.
          </Card>
        ) : (
          resumes.map((resume) => {
            const isSelected = resume.id === selectedResumeId;
            return (
              <Card
                key={resume.id}
                className={isSelected ? 'border-brand-500 ring-1 ring-brand-500/30' : ''}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelect(resume.id)}
                    className="flex flex-1 items-start gap-2 text-left"
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-slate-900">
                          {resume.title}
                        </span>
                        {resume.isDefault && <Badge tone="brand">Default</Badge>}
                        {isSelected && (
                          <Badge tone="green">
                            <CheckCircle2 className="mr-0.5 h-3 w-3" /> Active
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {resume.structuredData.skills.length} skills ·{' '}
                        {resume.structuredData.totalYearsExperience} yrs exp
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1">
                    {!resume.isDefault && (
                      <button
                        type="button"
                        disabled={busyId === resume.id}
                        onClick={() => handleSetDefault(resume.id)}
                        title="Set as default"
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-amber-500"
                      >
                        <Star className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === resume.id}
                      onClick={() => handleDelete(resume.id)}
                      title="Delete resume & stored file"
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {resume.structuredData.skills.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {resume.structuredData.skills.slice(0, 8).map((skill) => (
                      <Badge key={skill} tone="slate">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
