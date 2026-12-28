'use client';

import { useState, type ChangeEvent } from 'react';
import type { RegisterFile } from '@/lib/types';

export function FileUploader({ date, onUploaded }: { date: string; onUploaded: (files: RegisterFile[]) => void }) {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = '';
    if (!files.length) return;

    setUploading(true);
    setFailed(false);
    setMessage('Uploading…');
    const form = new FormData();
    form.set('date', date);
    for (const file of files) form.append('files', file);

    try {
      const response = await fetch('/api/attachments', { method: 'POST', body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Upload failed. Please try again.');
      onUploaded(result.files);
      setMessage(`${result.files.length} ${result.files.length === 1 ? 'file' : 'files'} uploaded.`);
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  return <div className="attachment-uploader">
    <div className="attachment-uploader-icon" aria-hidden="true">▧</div>
    <div className="attachment-uploader-content">
      <div className="attachment-uploader-title">तस्बिर थप्नुहोस् (Upload bills and photos)</div>
      <div className="attachment-uploader-hint">JPG, PNG or PDF · Up to 10 MB each · Select multiple files</div>
      <div className="attachment-uploader-actions">
        <label className={`btn btn-green attachment-button${uploading ? ' attachment-button-disabled' : ''}`}>
          Choose files
          <input className="visually-hidden" type="file" multiple accept="image/jpeg,image/png,application/pdf" disabled={uploading} onChange={upload} />
        </label>
        <label className={`btn attachment-button${uploading ? ' attachment-button-disabled' : ''}`}>
          Take a photo
          <input className="visually-hidden" type="file" accept="image/jpeg,image/png" capture="environment" disabled={uploading} onChange={upload} />
        </label>
        <span className={`attachment-status${failed ? ' error' : ''}`} role="status" aria-live="polite">{message}</span>
      </div>
    </div>
  </div>;
}
