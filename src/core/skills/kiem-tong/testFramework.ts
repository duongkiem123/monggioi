/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function describe(name: string, fn: () => void): void {
  fn();
}

export function it(name: string, fn: () => void): void {
  fn();
}

export function expect(actual: any) {
  return {
    toBe(expected: any) {
      if (actual !== expected) {
        throw new Error(`Expected ${expected} but received ${actual}`);
      }
    },
    toBeCloseTo(expected: number, delta: number = 0.001) {
      if (Math.abs(actual - expected) > delta) {
        throw new Error(`Expected ${actual} to be close to ${expected} (delta: ${delta})`);
      }
    },
    toContain(expected: any) {
      if (Array.isArray(actual)) {
        if (!actual.includes(expected)) {
          throw new Error(`Expected array to contain ${expected}`);
        }
      }
    },
  };
}
