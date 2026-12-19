export type ToastCategory = 'info' | 'success' | 'warning' | 'danger' | 'loot';

export interface ToastItem {
  id: string;
  message: string;
  category: ToastCategory;
  count: number;
  createdAt: number;
}

export interface ToastLogEntry {
  id: string;
  message: string;
  category: ToastCategory;
  createdAt: number;
}

export const MAX_VISIBLE_TOASTS = 3;

export function inferToastCategory(message: string): ToastCategory {
  if (
    message.includes('⚠️') ||
    message.includes('❌') ||
    message.includes('Thất bại') ||
    message.includes('Không đủ')
  ) {
    return 'warning';
  }
  if (
    message.includes('🏆') ||
    message.includes('✨') ||
    message.includes('Rơi') ||
    message.includes('Nhặt')
  ) {
    return 'loot';
  }
  if (
    message.includes('✅') ||
    message.includes('Thành công') ||
    message.includes('Đột phá') ||
    message.includes('Hoàn thành')
  ) {
    return 'success';
  }
  return 'info';
}

export function enqueueToast(
  current: ToastItem[],
  message: string,
  now: number = Date.now(),
  explicitCategory?: ToastCategory
): { visible: ToastItem[]; id: string } {
  const category = explicitCategory ?? inferToastCategory(message);
  const existingIdx = current.findIndex(
    (t) =>
      t.message === message ||
      (t.category === 'loot' && category === 'loot' && now - t.createdAt < 1800 && t.message === message)
  );

  if (existingIdx !== -1) {
    const existing = current[existingIdx];
    const updated: ToastItem = {
      ...existing,
      count: existing.count + 1,
      createdAt: now,
    };
    const next = [...current];
    next.splice(existingIdx, 1);
    next.push(updated);
    return { visible: next.slice(-MAX_VISIBLE_TOASTS), id: updated.id };
  }

  const id = `toast_${now}_${Math.random().toString(36).slice(2, 7)}`;
  const next = [...current, { id, message, category, count: 1, createdAt: now }].slice(
    -MAX_VISIBLE_TOASTS
  );
  return { visible: next, id };
}
