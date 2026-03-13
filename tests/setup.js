// Test setup file
// Clears localStorage before each test to ensure test isolation

import { beforeEach } from 'vitest';

beforeEach(() => {
  // Clear localStorage before each test
  localStorage.clear();
});
