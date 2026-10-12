export function fileName(path: string): string {
  const lastSep = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
  return path.slice(lastSep + 1);
}

export function fileExt(path: string): string {
  const dot = path.lastIndexOf(".");
  return dot >= 0 ? path.slice(dot + 1).toUpperCase() : "";
}

export function formatDuration(s: number, fps?: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const prefix = h > 0 ? `${h}:${m.toString().padStart(2, "0")}` : `${m}`;
  if (fps && fps > 0) {
    const frame = Math.round((s % 1) * fps);
    return `${prefix}:${sec.toString().padStart(2, "0")}:${frame.toString().padStart(2, "0")}`;
  }
  return `${prefix}:${sec.toString().padStart(2, "0")}`;
}

export function deriveOutputName(input: string): string {
  const name = fileName(input);
  const dot = name.lastIndexOf(".");
  if (dot < 0) return `${name}_cut.mp4`;
  return `${name.slice(0, dot)}_cut${name.slice(dot)}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

export function formatClock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, "0")}`;
}
