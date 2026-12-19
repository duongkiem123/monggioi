/**
 * Lightweight in-memory localStorage mock for Node-based test execution.
 * Imported first in runTests.ts so module singletons initialize safely.
 */

const memoryStore = new Map<string, string>();

export const mockLocalStorage: Storage = {
  get length() {
    return memoryStore.size;
  },
  clear() {
    memoryStore.clear();
  },
  getItem(key: string) {
    return memoryStore.has(key) ? memoryStore.get(key)! : null;
  },
  key(index: number) {
    return Array.from(memoryStore.keys())[index] ?? null;
  },
  removeItem(key: string) {
    memoryStore.delete(key);
  },
  setItem(key: string, value: string) {
    memoryStore.set(key, String(value));
  },
};

if (typeof (globalThis as any).localStorage === "undefined") {
  (globalThis as any).localStorage = mockLocalStorage;
}
