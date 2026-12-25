import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { useCurrency } from '../CurrencyContext.jsx';
import { formatDuration, formatMeetingDate } from '../format.js';
import { RATINGS } from '../ratings.js';
import { buildReceiptSummary, countAttendees } from '../receipt.js';

async function writeClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Some browsers block the clipboard API. Try the older method below.
    }
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand('copy');
  area.remove();
  if (!copied) throw new Error('copy failed');
}

function fileSlug(title) {
  return (
    String(title ?? '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'meeting'
  );
}

// A thermal-style receipt card with Copy Summary and Download as Image.
// The receipt itself uses plain colours only, so html2canvas can draw it.
export default function MeetingReceipt({ meeting }) {
  const { currency, format } = useCurrency();
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const receipt = useRef(null);
  const copyTimer = useRef(null);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  const minutes = meeting.durationMinutes ?? 0;
  const total = meeting.totalCost ?? 0;
  const perMinute = minutes > 0 ? total / minutes : 0;
  const people = countAttendees(meeting.attendees);
  const roles = (meeting.attendees ?? [])
    .map(({ role, count }) => `${count} ${role}${count === 1 ? '' : 's'}`)
    .join(', ');
  const rating = RATINGS[meeting.rating];
  const decisions = meeting.decisions?.length ?? 0;
  const actions = meeting.actionItems?.length ?? 0;

  async function copySummary() {
    setError('');
    try {
      await writeClipboard(buildReceiptSummary(meeting, currency));
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      setError('Could not copy. Please try again.');
    }
  }

  async function downloadImage() {
    if (isSaving || !receipt.current) return;
    setIsSaving(true);
    setError('');
    try {
      // Loaded only when needed, so the main page stays light.
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(receipt.current, {
        backgroundColor: '#fffdf9',
        scale: 2,
        logging: false,
      });
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('No image');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `meetcost-receipt-${fileSlug(meeting.title)}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {
      setError('Could not make the image. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="receipt-section" aria-labelledby="receipt-heading">
      <div className="receipt-head">
        <div>
          <p className="eyebrow">Keep the record</p>
          <h2 id="receipt-heading">Meeting receipt</h2>
        </div>
      </div>

      <figure className="receipt" ref={receipt}>
        <figcaption className="receipt-brand">
          <strong>MeetCost</strong>
          <span>Meeting receipt</span>
        </figcaption>
        <div className="receipt-divider" />
        <p className="receipt-title">{meeting.title}</p>
        <p className="receipt-meta">
          {meeting.department} · {formatMeetingDate(meeting.startedAt)}
        </p>
        <div className="receipt-divider" />

        <div className="receipt-row">
          <span>Duration</span>
          <span>{formatDuration(minutes)}</span>
        </div>
        <div className="receipt-row">
          <span>Attendees</span>
          <span>{people}</span>
        </div>
        {roles && <p className="receipt-small">{roles}</p>}
        <div className="receipt-row">
          <span>Burn rate</span>
          <span>{format(perMinute)} / min</span>
        </div>
        <div className="receipt-row">
          <span>Rating</span>
          <span>{rating?.label ?? '—'}</span>
        </div>
        <div className="receipt-row">
          <span>Decisions &amp; actions</span>
          <span>
            {decisions} &amp; {actions}
          </span>
        </div>

        <div className="receipt-divider" />
        <div className="receipt-total">
          <span>Total cost</span>
          <strong>{format(total)}</strong>
        </div>
        {meeting.potentialSaving > 0 && (
          <p className="receipt-saving">Could have saved {format(meeting.potentialSaving)}</p>
        )}

        <div className="receipt-divider" />
        <p className="receipt-foot">Thanks for keeping it crisp.</p>
      </figure>

      <div className="receipt-actions">
        <button type="button" className="button" onClick={copySummary}>
          {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
          {copied ? 'Copied!' : 'Copy summary'}
        </button>
        <button type="button" className="button" onClick={downloadImage} disabled={isSaving}>
          <Download size={17} aria-hidden="true" />
          {isSaving ? 'Making image…' : 'Download image'}
        </button>
      </div>
      <p className={error ? 'form-error receipt-message' : 'visually-hidden'} role="alert">
        {error}
      </p>
      <p className="visually-hidden" role="status">
        {copied ? 'Summary copied to the clipboard.' : ''}
      </p>
    </section>
  );
}
