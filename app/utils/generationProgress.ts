export function generationPercent(createdAt: string, projectId: string, now = Date.now()) {
  const started = new Date(createdAt).getTime();
  const elapsed = Math.max(0, now - started);
  const duration = 40_000;
  const target = 95 + (Math.abs(hashProjectId(projectId)) % 4);
  const next = Math.min(target, (elapsed / duration) * target);
  return Math.max(1, Math.round(next));
}

function hashProjectId(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return hash;
}
