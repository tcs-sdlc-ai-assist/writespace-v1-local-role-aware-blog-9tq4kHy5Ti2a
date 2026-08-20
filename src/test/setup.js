import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

let uuidSequence = 0;

function deterministicRandomUUID() {
  uuidSequence += 1;

  return `00000000-0000-4000-8000-${uuidSequence
    .toString(16)
    .padStart(12, '0')}`;
}

if (typeof globalThis.crypto === 'undefined') {
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: {},
  });
}

if (typeof globalThis.crypto.randomUUID !== 'function') {
  Object.defineProperty(globalThis.crypto, 'randomUUID', {
    configurable: true,
    value: deterministicRandomUUID,
    writable: true,
  });
}

beforeEach(() => {
  uuidSequence = 0;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();

  try {
    window.localStorage.clear();
  } catch {
    // Storage availability is tested separately.
  }
});