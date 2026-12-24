import type { ExtractedJob } from '@applywise/shared';
import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface ManualJobModalProps {
  initialUrl?: string;
  onSubmit: (job: ExtractedJob) => void;
  onCancel: () => void;
}

export function ManualJobModal({ initialUrl = '', onSubmit, onCancel }: ManualJobModalProps) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [url, setUrl] = useState(initialUrl || 'https://example.com/jobs/manual');
  const [description, setDescription] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({
      title: title.trim(),
      company: company.trim(),
      location: location.trim() || 'Not specified',
      url: url.trim(),
      description: description.trim(),
      platform: 'manual',
      extractedAt: new Date().toISOString(),
    });
  }

  return (
    <Card>
      <h3 className="mb-2 text-xs font-semibold text-slate-900">Manual Job Entry</h3>
      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Job Title (e.g. Software Engineer Intern)"
          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company"
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
          />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (optional)"
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
          />
        </div>
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Job URL"
          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
        />
        <textarea
          required
          minLength={30}
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Paste the full job description here..."
          className="w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-brand-500 focus:outline-none"
        />
        <div className="flex gap-2">
          <Button type="submit" size="sm" className="flex-1">
            Use Job
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
