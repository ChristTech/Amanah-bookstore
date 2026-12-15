export interface PodcastScriptCue {
  id: string;
  timeSec: number | null;
  timeLabel?: string;
  text: string;
}

function parseTimestampToken(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.');
  const parts = cleaned.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;

  if (parts.length === 2) {
    const [mins, secs] = parts;
    return mins * 60 + secs;
  }
  if (parts.length === 3) {
    const [hours, mins, secs] = parts;
    return hours * 3600 + mins * 60 + secs;
  }
  return null;
}

function formatCueLabel(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const paddedSecs = String(secs).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${paddedSecs}`;
  }
  return `${mins}:${paddedSecs}`;
}

/**
 * Parses uploaded or pasted podcast scripts in:
 * - SRT / WebVTT subtitle format (`00:00:12,000 --> 00:00:18,000`)
 * - Bracketed or prefixed timestamp format (`[00:15] Welcome...`, `01:20 - ...`)
 * - Plain-text multi-paragraph scripts (auto-synced proportionally across audio duration)
 */
export function parsePodcastScript(raw: string): PodcastScriptCue[] {
  const normalized = (raw || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return [];

  // 1. Detect SRT / WebVTT cue blocks (contains `-->`)
  if (normalized.includes('-->')) {
    const withoutHeader = normalized.replace(/^WEBVTT[^\n]*\n+/i, '');
    const blocks = withoutHeader.split(/\n{2,}/);
    const cues: PodcastScriptCue[] = [];

    for (const block of blocks) {
      const lines = block
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      if (lines.length === 0) continue;

      const timeLineIdx = lines.findIndex((line) => line.includes('-->'));
      if (timeLineIdx === -1) continue;

      const startToken = lines[timeLineIdx].split('-->')[0]?.trim() || '';
      const timeSec = parseTimestampToken(startToken);
      const text = lines
        .slice(timeLineIdx + 1)
        .join(' ')
        .replace(/<[^>]+>/g, '')
        .trim();

      if (text) {
        cues.push({
          id: `cue-${cues.length}`,
          timeSec,
          timeLabel: timeSec !== null ? formatCueLabel(timeSec) : undefined,
          text,
        });
      }
    }

    if (cues.length > 0) return cues;
  }

  // 2. Detect line-level inline timestamps like `[00:15] ...` or `01:20 - ...`
  const rawLines = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const inlinePattern = /^\[?(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d+)?)\]?\s*(?:[-–—:]\s*)?(.*)$/;
  const timestampedLineCount = rawLines.filter((line) => {
    const match = line.match(inlinePattern);
    return Boolean(match && match[2].trim().length > 0);
  }).length;

  if (timestampedLineCount >= 2 || (rawLines.length === 1 && timestampedLineCount === 1)) {
    const cues: PodcastScriptCue[] = [];
    for (const line of rawLines) {
      const match = line.match(inlinePattern);
      if (match && match[2].trim()) {
        const timeSec = parseTimestampToken(match[1]);
        cues.push({
          id: `cue-${cues.length}`,
          timeSec,
          timeLabel: timeSec !== null ? formatCueLabel(timeSec) : undefined,
          text: match[2].trim(),
        });
      } else if (cues.length > 0) {
        cues[cues.length - 1] = {
          ...cues[cues.length - 1],
          text: `${cues[cues.length - 1].text} ${line}`.trim(),
        };
      } else {
        cues.push({
          id: `cue-${cues.length}`,
          timeSec: null,
          text: line,
        });
      }
    }
    if (cues.length > 0) return cues;
  }

  // 3. Plain-text script: split by blank lines into paragraphs (or lines if single-spaced)
  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((para) => para.replace(/\n+/g, ' ').trim())
    .filter(Boolean);

  const segments = paragraphs.length >= 2 ? paragraphs : rawLines;
  return segments.map((text, idx) => ({
    id: `cue-${idx}`,
    timeSec: null,
    text,
  }));
}

/**
 * Returns the index of the script cue that corresponds to `currentTime`.
 * Uses exact cue timestamps when available, or character-weighted proportional progress
 * across `duration` for plain-text scripts.
 */
export function getActiveScriptCueIndex(
  cues: PodcastScriptCue[],
  currentTime: number,
  duration: number
): number {
  if (cues.length === 0) return -1;

  const safeTime = Number.isFinite(currentTime) && currentTime > 0 ? currentTime : 0;
  const hasTimestamps = cues.some((cue) => cue.timeSec !== null);

  if (hasTimestamps) {
    let activeIdx = 0;
    for (let i = 0; i < cues.length; i += 1) {
      const t = cues[i].timeSec;
      if (t !== null && t <= safeTime + 0.15) {
        activeIdx = i;
      }
    }
    return activeIdx;
  }

  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }

  const ratio = Math.min(0.999999, Math.max(0, safeTime / duration));
  const weights = cues.map((cue) => Math.max(12, cue.text.length));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const targetWeight = ratio * totalWeight;

  let cumulative = 0;
  for (let i = 0; i < cues.length; i += 1) {
    cumulative += weights[i];
    if (targetWeight <= cumulative) {
      return i;
    }
  }
  return cues.length - 1;
}

/**
 * Computes the audio timestamp (seconds) to seek to when a listener clicks a specific cue.
 */
export function getScriptCueSeekTime(
  cues: PodcastScriptCue[],
  index: number,
  duration: number
): number | null {
  if (index < 0 || index >= cues.length) return null;
  const target = cues[index];
  if (target.timeSec !== null) {
    return target.timeSec;
  }
  if (!Number.isFinite(duration) || duration <= 0) return null;

  const weights = cues.map((cue) => Math.max(12, cue.text.length));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let beforeWeight = 0;
  for (let i = 0; i < index; i += 1) {
    beforeWeight += weights[i];
  }
  return (beforeWeight / totalWeight) * duration;
}

export function countScriptWords(raw: string): number {
  const cleaned = (raw || '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}
