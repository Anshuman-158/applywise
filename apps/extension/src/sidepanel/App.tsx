import {
  PLATFORM_LABELS,
  type ApplicationRecord,
  type CoverLetterTone,
  type MatchAnalysisResult,
  type OptimizationSuggestions,
} from '@applywise/shared';
import {
  Bookmark,
  Briefcase,
  FileText,
  LogOut,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { analysisService } from '../services/analysis.service';
import { applicationService } from '../services/application.service';
import { authService } from '../services/auth.service';
import { ManualJobModal } from './components/analysis/ManualJobModal';
import { MatchScoreCard } from './components/analysis/MatchScoreCard';
import { OptimizerView } from './components/analysis/OptimizerView';
import { AuthView } from './components/auth/AuthView';
import { CareerChatPanel } from './components/chat/CareerChatPanel';
import { CoverLetterGenerator } from './components/cover-letter/CoverLetterGenerator';
import { ResumeManager } from './components/resume/ResumeManager';
import { TrackerBoardWrapper } from './components/tracker/TrackerBoardWrapper';
import { Badge } from './components/ui/Badge';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { ErrorBanner } from './components/ui/ErrorBanner';
import { Spinner } from './components/ui/Spinner';
import { useActiveJob } from './hooks/useActiveJob';
import { useAuth } from './hooks/useAuth';
import { useResumes } from './hooks/useResumes';

type TabKey = 'match' | 'optimize' | 'cover-letter' | 'tracker' | 'chat' | 'resumes';

export function App() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const { resumes, selectedResumeId, selectResume, reload: reloadResumes } = useResumes(Boolean(user));
  const { tabState, activeJob, setManualJob, refreshFromTab, extracting, error: jobError } =
    useActiveJob();

  const [activeTab, setActiveTab] = useState<TabKey>('match');
  const [showManualForm, setShowManualForm] = useState(false);

  const [analysis, setAnalysis] = useState<MatchAnalysisResult | null>(null);
  const [analysisContextKey, setAnalysisContextKey] = useState<string | null>(null);
  const [optimizations, setOptimizations] = useState<OptimizationSuggestions | null>(null);
  const [coverLetter, setCoverLetter] = useState('');

  const [analyzingMatch, setAnalyzingMatch] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [generatingCover, setGeneratingCover] = useState(false);
  const [savingApp, setSavingApp] = useState(false);
  const [savedAppJobId, setSavedAppJobId] = useState<string | null>(null);
  const [trackerRefresh, setTrackerRefresh] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);

  // Preserve a restored tracker result only when its job and resume still match.
  useEffect(() => {
    const currentContextKey = activeJob
      ? `${activeJob.url}::${activeJob.description}::${selectedResumeId ?? ''}`
      : null;
    if (analysisContextKey && analysisContextKey === currentContextKey) return;

    setAnalysis(null);
    setOptimizations(null);
    setCoverLetter('');
    setSavedAppJobId(null);
  }, [activeJob?.url, activeJob?.description, selectedResumeId, analysisContextKey]);

  if (authLoading) {
    return <Spinner label="Checking session..." />;
  }

  if (!user) {
    return (
      <div className="space-y-2 p-3">
        <ErrorBanner message={authError} onDismiss={() => {}} />
        <AuthView />
      </div>
    );
  }

  async function handleRunMatch() {
    if (!activeJob || !selectedResumeId) return;
    setAnalyzingMatch(true);
    setActionError(null);
    try {
      const result = await analysisService.analyzeMatch({
        resumeId: selectedResumeId,
        job: activeJob,
      });
      setAnalysis(result);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Match analysis failed');
    } finally {
      setAnalyzingMatch(false);
    }
  }

  async function handleOptimize() {
    if (!analysis || !selectedResumeId) return;
    setOptimizing(true);
    setActionError(null);
    try {
      const result = await analysisService.optimizeResume({
        resumeId: selectedResumeId,
        jobId: analysis.jobId,
      });
      setOptimizations(result);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Optimization failed');
    } finally {
      setOptimizing(false);
    }
  }

  async function handleGenerateCoverLetter(tone: CoverLetterTone, customNotes?: string) {
    if (!analysis || !selectedResumeId) return;
    setGeneratingCover(true);
    setActionError(null);
    try {
      const res = await analysisService.generateCoverLetter({
        resumeId: selectedResumeId,
        jobId: analysis.jobId,
        tone,
        customNotes,
      });
      setCoverLetter(res.coverLetter);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Cover letter generation failed');
    } finally {
      setGeneratingCover(false);
    }
  }

  async function handleSaveToTracker() {
    if (!analysis) return;
    setSavingApp(true);
    setActionError(null);
    try {
      await applicationService.save({
        jobId: analysis.jobId,
        resumeId: selectedResumeId,
        status: 'saved',
        matchScore: analysis.totalScore,
        scoreBreakdown: analysis.breakdown,
        skillGaps: analysis.skillGaps,
        optimizations: optimizations ?? null,
        coverLetter: coverLetter || null,
      });
      setSavedAppJobId(analysis.jobId);
      setTrackerRefresh((n) => n + 1);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save application');
    } finally {
      setSavingApp(false);
    }
  }

  function handleOpenSavedApplication(app: ApplicationRecord) {
    const restoredResumeId = app.resumeId ?? selectedResumeId;
    if (restoredResumeId && restoredResumeId !== selectedResumeId) {
      void selectResume(restoredResumeId);
    }
    setManualJob({
      title: app.title,
      company: app.company,
      location: app.location,
      description: app.jdText,
      url: app.jobUrl,
      platform: app.platform,
      extractedAt: app.updatedAt,
    });

    if (
      app.matchScore !== null &&
      app.scoreBreakdown &&
      app.skillGaps &&
      app.structuredJob
    ) {
      setAnalysis({
        jobId: app.jobId,
        resumeId: app.resumeId ?? selectedResumeId ?? '',
        totalScore: app.matchScore,
        breakdown: app.scoreBreakdown,
        structuredJob: app.structuredJob,
        skillGaps: app.skillGaps,
      });
    }
    setOptimizations(app.optimizations);
    setCoverLetter(app.coverLetter ?? '');
    setSavedAppJobId(app.jobId);
    setAnalysisContextKey(`${app.jobUrl}::${app.jdText}::${restoredResumeId ?? ''}`);
    setActiveTab('match');
  }

  const navItems: Array<{ key: TabKey; label: string; icon: typeof Target }> = [
    { key: 'match', label: 'Match', icon: Target },
    { key: 'optimize', label: 'Optimize', icon: Wand2 },
    { key: 'cover-letter', label: 'Letter', icon: FileText },
    { key: 'tracker', label: 'Tracker', icon: Bookmark },
    { key: 'chat', label: 'Coach', icon: MessageSquare },
    { key: 'resumes', label: 'Resumes', icon: Briefcase },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold leading-none text-slate-900">ApplyWise</h1>
              <span className="text-[10px] text-slate-500">{user.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {resumes.length > 0 && (
              <select
                value={selectedResumeId ?? ''}
                onChange={(e) => void selectResume(e.target.value)}
                aria-label="Active resume"
                className="max-w-[130px] truncate rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => void authService.signOut()}
              title="Sign out"
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="mt-2.5 grid grid-cols-6 gap-1">
          {navItems.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium transition ${
                  active
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 space-y-3 p-3">
        <ErrorBanner message={actionError ?? jobError} onDismiss={() => setActionError(null)} />

        {/* Active Job Card (shown on job-centric tabs) */}
        {activeTab !== 'resumes' && activeTab !== 'tracker' && (
          <>
            {showManualForm ? (
              <ManualJobModal
                initialUrl={tabState?.url}
                onSubmit={(job) => {
                  setManualJob(job);
                  setShowManualForm(false);
                }}
                onCancel={() => setShowManualForm(false)}
              />
            ) : (
              <Card>
                {activeJob ? (
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Badge tone="brand">{PLATFORM_LABELS[activeJob.platform]}</Badge>
                          <span className="text-[11px] text-slate-500">{activeJob.location}</span>
                        </div>
                        <h2 className="mt-1 text-xs font-semibold text-slate-900">
                          {activeJob.title}
                        </h2>
                        <p className="text-[11px] text-slate-600">{activeJob.company}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void refreshFromTab()}
                        disabled={extracting}
                        title="Re-extract from active tab"
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${extracting ? 'animate-spin' : ''}`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        loading={analyzingMatch}
                        disabled={!selectedResumeId}
                        onClick={() => void handleRunMatch()}
                      >
                        <Target className="h-3.5 w-3.5" />
                        {selectedResumeId
                          ? analysis
                            ? 'Re-Analyze Match'
                            : 'Analyze Match'
                          : 'Upload Resume First'}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setShowManualForm(true)}
                      >
                        Edit / Paste
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-center">
                    <p className="text-xs text-slate-600">
                      Open a job listing on LinkedIn, Indeed, Greenhouse, or Lever—or paste a job
                      description manually.
                    </p>
                    <div className="flex justify-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={extracting}
                        onClick={() => void refreshFromTab()}
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Detect Tab Job
                      </Button>
                      <Button size="sm" onClick={() => setShowManualForm(true)}>
                        Paste JD
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            )}
          </>
        )}

        {/* Tab Views */}
        {activeTab === 'match' && (
          <>
            {!selectedResumeId && (
              <Card className="flex items-center justify-between gap-2 bg-amber-50/70 border-amber-200">
                <span className="text-xs text-amber-800">
                  Add a master resume to run AI matching.
                </span>
                <Button size="sm" onClick={() => setActiveTab('resumes')}>
                  Add Resume
                </Button>
              </Card>
            )}
            {analysis && (
              <MatchScoreCard
                analysis={analysis}
                onSaveToTracker={handleSaveToTracker}
                savingApplication={savingApp}
                saved={savedAppJobId === analysis.jobId}
              />
            )}
          </>
        )}

        {activeTab === 'optimize' && (
          <OptimizerView
            optimizations={optimizations}
            loading={optimizing}
            onGenerate={handleOptimize}
            disabled={!analysis || !selectedResumeId}
          />
        )}

        {activeTab === 'cover-letter' && (
          <CoverLetterGenerator
            coverLetter={coverLetter}
            onChangeCoverLetter={setCoverLetter}
            onGenerate={handleGenerateCoverLetter}
            loading={generatingCover}
            disabled={!analysis || !selectedResumeId}
          />
        )}

        {activeTab === 'tracker' && (
          <TrackerBoardWrapper
            onOpenApplication={handleOpenSavedApplication}
            refreshTrigger={trackerRefresh}
          />
        )}

        {activeTab === 'chat' && (
          <CareerChatPanel
            jobId={analysis?.jobId ?? null}
            resumeId={selectedResumeId}
            jobTitle={activeJob?.title}
          />
        )}

        {activeTab === 'resumes' && (
          <ResumeManager
            resumes={resumes}
            selectedResumeId={selectedResumeId}
            onSelect={(id) => void selectResume(id)}
            onReload={reloadResumes}
          />
        )}
      </main>
    </div>
  );
}
