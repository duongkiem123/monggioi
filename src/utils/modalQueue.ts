export type QueuedModalKind =
  | 'OFFLINE_REWARDS'
  | 'DAILY_LOGIN'
  | 'ENCOUNTER'
  | 'BREAKTHROUGH';

const MODAL_PRIORITY: Record<QueuedModalKind, number> = {
  OFFLINE_REWARDS: 0,
  DAILY_LOGIN: 1,
  ENCOUNTER: 2,
  BREAKTHROUGH: 3,
};

export function enqueueModalInOrder(
  current: QueuedModalKind[],
  next: QueuedModalKind,
  front: boolean = false
): QueuedModalKind[] {
  const withoutNext = current.filter((item) => item !== next);
  if (front) {
    return [next, ...withoutNext];
  }
  const inserted = [...withoutNext, next];
  inserted.sort((a, b) => MODAL_PRIORITY[a] - MODAL_PRIORITY[b]);
  return inserted;
}

export function dequeueModal(
  current: QueuedModalKind[],
  kind?: QueuedModalKind
): QueuedModalKind[] {
  if (current.length === 0) return current;
  if (!kind) return current.slice(1);
  return current.filter((item) => item !== kind);
}
