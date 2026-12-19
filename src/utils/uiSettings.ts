import { useEffect, useState } from 'react';

export type VfxQuality = 'LOW' | 'MEDIUM' | 'HIGH';
export type TouchControlsMode = 'AUTO' | 'ON' | 'OFF';

export interface TouchOffset {
  x: number;
  y: number;
}

export interface UiSettings {
  vfxQuality: VfxQuality;
  reduceScreenShake: boolean;
  showCombatHud: boolean;
  touchControlsMode: TouchControlsMode;
  touchControlScale: number;
  touchOffsets: Record<string, TouchOffset>;
  completedTutorial: boolean;
}

const UI_SETTINGS_STORAGE_KEY = 'tu_tien_ui_settings_v1';
const UI_SETTINGS_EVENT = 'tu_tien_ui_settings_changed';

export const DEFAULT_UI_SETTINGS: UiSettings = {
  vfxQuality: 'HIGH',
  reduceScreenShake: false,
  showCombatHud: true,
  touchControlsMode: 'AUTO',
  touchControlScale: 1,
  touchOffsets: {},
  completedTutorial: false,
};

export function clampTouchScale(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(0.75, Math.min(1.35, Math.round(value * 20) / 20));
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isTouchCapableDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const hasTouchPoints = typeof navigator !== 'undefined' && (navigator.maxTouchPoints ?? 0) > 0;
  const hasCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return hasTouchPoints || hasCoarsePointer || 'ontouchstart' in window;
}

export function shouldShowTouchControls(settings: UiSettings): boolean {
  if (settings.touchControlsMode === 'ON') return true;
  if (settings.touchControlsMode === 'OFF') return false;
  return isTouchCapableDevice();
}

export function getEffectiveVfxScale(settings: UiSettings): number {
  if (prefersReducedMotion()) return 0.3;
  if (settings.vfxQuality === 'LOW') return 0.35;
  if (settings.vfxQuality === 'MEDIUM') return 0.7;
  return 1;
}

export function getEffectiveShakeMultiplier(settings: UiSettings): number {
  if (prefersReducedMotion() || settings.reduceScreenShake) return 0;
  if (settings.vfxQuality === 'LOW') return 0.4;
  if (settings.vfxQuality === 'MEDIUM') return 0.75;
  return 1;
}

function getStorage(): Storage | undefined {
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  if (typeof globalThis !== 'undefined' && (globalThis as any).localStorage) {
    return (globalThis as any).localStorage as Storage;
  }
  return undefined;
}

export function loadUiSettings(): UiSettings {
  const storage = getStorage();
  if (!storage) {
    return { ...DEFAULT_UI_SETTINGS };
  }
  try {
    const raw = storage.getItem(UI_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_UI_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<UiSettings>;
    const vfxQuality: VfxQuality =
      parsed.vfxQuality === 'LOW' || parsed.vfxQuality === 'MEDIUM' || parsed.vfxQuality === 'HIGH'
        ? parsed.vfxQuality
        : DEFAULT_UI_SETTINGS.vfxQuality;
    const touchControlsMode: TouchControlsMode =
      parsed.touchControlsMode === 'AUTO' ||
      parsed.touchControlsMode === 'ON' ||
      parsed.touchControlsMode === 'OFF'
        ? parsed.touchControlsMode
        : DEFAULT_UI_SETTINGS.touchControlsMode;

    const sanitizedOffsets: Record<string, TouchOffset> = {};
    if (parsed.touchOffsets && typeof parsed.touchOffsets === 'object') {
      for (const [k, v] of Object.entries(parsed.touchOffsets)) {
        if (v && typeof v.x === 'number' && typeof v.y === 'number') {
          sanitizedOffsets[k] = {
            x: Math.max(-180, Math.min(180, v.x)),
            y: Math.max(-180, Math.min(180, v.y)),
          };
        }
      }
    }

    return {
      vfxQuality,
      reduceScreenShake: Boolean(parsed.reduceScreenShake),
      showCombatHud: parsed.showCombatHud !== undefined ? Boolean(parsed.showCombatHud) : true,
      touchControlsMode,
      touchControlScale: clampTouchScale(parsed.touchControlScale ?? 1),
      touchOffsets: sanitizedOffsets,
      completedTutorial: Boolean(parsed.completedTutorial),
    };
  } catch {
    return { ...DEFAULT_UI_SETTINGS };
  }
}

export function applyDocumentUiAttributes(settings: UiSettings): void {
  if (typeof document === 'undefined') return;
  const reduce = settings.reduceScreenShake || prefersReducedMotion();
  document.documentElement.dataset.reduceMotion = reduce ? 'true' : 'false';
  document.documentElement.dataset.vfxQuality = settings.vfxQuality.toLowerCase();
}

export function saveUiSettings(partial: Partial<UiSettings>): UiSettings {
  const current = loadUiSettings();
  const next: UiSettings = {
    ...current,
    ...partial,
    touchControlScale: clampTouchScale(partial.touchControlScale ?? current.touchControlScale),
    touchOffsets: partial.touchOffsets ?? current.touchOffsets,
  };
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(UI_SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(UI_SETTINGS_EVENT, { detail: next }));
  }
  applyDocumentUiAttributes(next);
  return next;
}

export function useUiSettings(): [UiSettings, (partial: Partial<UiSettings>) => UiSettings] {
  const [settings, setSettings] = useState<UiSettings>(() => {
    const initial = loadUiSettings();
    applyDocumentUiAttributes(initial);
    return initial;
  });

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const detail = (e as CustomEvent<UiSettings>).detail;
      if (detail) {
        setSettings(detail);
      } else {
        setSettings(loadUiSettings());
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === UI_SETTINGS_STORAGE_KEY) {
        const next = loadUiSettings();
        applyDocumentUiAttributes(next);
        setSettings(next);
      }
    };
    window.addEventListener(UI_SETTINGS_EVENT, handleUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(UI_SETTINGS_EVENT, handleUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const updateSettings = (partial: Partial<UiSettings>) => {
    const next = saveUiSettings(partial);
    setSettings(next);
    return next;
  };

  return [settings, updateSettings];
}
