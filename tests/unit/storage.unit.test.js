// Unit Tests for Storage Manager
// Feature: productivity-dashboard
// Tests specific examples and edge cases for Storage Manager functionality

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

// Load the app.js file
const appJsPath = path.resolve(process.cwd(), 'js/app.js');
const appJsCode = fs.readFileSync(appJsPath, 'utf-8');

// Create a fresh DOM and global context for each test
let dom;
let StorageManager;

beforeEach(() => {
  // Create a new JSDOM instance with localStorage
  dom = new JSDOM(`
    <!DOCTYPE html>
    <html>
      <body></body>
    </html>
  `, {
    url: 'http://localhost',
    pretendToBeVisual: true
  });
  
  // Set up global context
  global.window = dom.window;
  global.document = dom.window.document;
  global.localStorage = dom.window.localStorage;
  
  // Clear localStorage before each test
  global.localStorage.clear();
  
  // Execute app.js code in the context to get StorageManager
  const script = new dom.window.Function(appJsCode + '; return { StorageManager };');
  const modules = script();
  StorageManager = modules.StorageManager;
});

// ============================================================================
// Test: Save and load with valid data
// **Validates: Requirements 5.3**
// ============================================================================

describe('Save and load with valid data', () => {
  test('should save and load a simple object', () => {
    const testData = { id: 1, name: 'Test' };
    const key = 'test-key';
    
    const saveResult = StorageManager.save(key, testData);
    expect(saveResult).toBe(true);
    
    const loadedData = StorageManager.load(key);
    expect(loadedData).toEqual(testData);
  });

  test('should save and load an array of objects', () => {
    const testData = [
      { id: 1, text: 'Task 1', completed: false },
      { id: 2, text: 'Task 2', completed: true }
    ];
    const key = StorageManager.KEYS.TASKS;
    
    const saveResult = StorageManager.save(key, testData);
    expect(saveResult).toBe(true);
    
    const loadedData = StorageManager.load(key);
    expect(loadedData).toEqual(testData);
  });

  test('should save and load empty array', () => {
    const testData = [];
    const key = StorageManager.KEYS.LINKS;
    
    const saveResult = StorageManager.save(key, testData);
    expect(saveResult).toBe(true);
    
    const loadedData = StorageManager.load(key);
    expect(loadedData).toEqual([]);
  });

  test('should save and load array with complex objects', () => {
    const testData = [
      { id: 1, name: 'GitHub', url: 'https://github.com', createdAt: 1704067200000 },
      { id: 2, name: 'Google', url: 'https://google.com', createdAt: 1704067300000 }
    ];
    const key = StorageManager.KEYS.LINKS;
    
    const saveResult = StorageManager.save(key, testData);
    expect(saveResult).toBe(true);
    
    const loadedData = StorageManager.load(key);
    expect(loadedData).toEqual(testData);
  });

  test('should preserve data types after round trip', () => {
    const testData = [
      { id: 1, text: 'Task', completed: false, createdAt: 1704067200000 }
    ];
    const key = StorageManager.KEYS.TASKS;
    
    StorageManager.save(key, testData);
    const loadedData = StorageManager.load(key);
    
    expect(typeof loadedData[0].id).toBe('number');
    expect(typeof loadedData[0].text).toBe('string');
    expect(typeof loadedData[0].completed).toBe('boolean');
    expect(typeof loadedData[0].createdAt).toBe('number');
  });

  test('should overwrite existing data when saving to same key', () => {
    const key = 'test-key';
    const firstData = [{ id: 1, name: 'First' }];
    const secondData = [{ id: 2, name: 'Second' }];
    
    StorageManager.save(key, firstData);
    StorageManager.save(key, secondData);
    
    const loadedData = StorageManager.load(key);
    expect(loadedData).toEqual(secondData);
  });
});

// ============================================================================
// Test: Error handling for unavailable storage
// **Validates: Requirements 5.4**
// ============================================================================

describe('Error handling for unavailable storage', () => {
  test('should detect when localStorage is available', () => {
    const isAvailable = StorageManager.isAvailable();
    expect(isAvailable).toBe(true);
  });

  test('should return false when localStorage.setItem throws', () => {
    // Mock localStorage.setItem to throw an error
    const originalSetItem = global.localStorage.setItem;
    global.localStorage.setItem = vi.fn(() => {
      throw new Error('QuotaExceededError');
    });
    
    const result = StorageManager.save('test-key', { data: 'test' });
    expect(result).toBe(false);
    
    // Restore original
    global.localStorage.setItem = originalSetItem;
  });

  test('should return false from isAvailable when localStorage throws', () => {
    // Mock localStorage.setItem to throw an error
    const originalSetItem = global.localStorage.setItem;
    global.localStorage.setItem = vi.fn(() => {
      throw new Error('SecurityError');
    });
    
    const isAvailable = StorageManager.isAvailable();
    expect(isAvailable).toBe(false);
    
    // Restore original
    global.localStorage.setItem = originalSetItem;
  });

  test('should handle save failure gracefully', () => {
    // Mock localStorage.setItem to throw
    const originalSetItem = global.localStorage.setItem;
    global.localStorage.setItem = vi.fn(() => {
      throw new Error('Storage unavailable');
    });
    
    // Should not throw, just return false
    expect(() => {
      const result = StorageManager.save('test-key', { data: 'test' });
      expect(result).toBe(false);
    }).not.toThrow();
    
    // Restore original
    global.localStorage.setItem = originalSetItem;
  });

  test('should handle load failure when getItem throws', () => {
    // Mock localStorage.getItem to throw
    const originalGetItem = global.localStorage.getItem;
    global.localStorage.getItem = vi.fn(() => {
      throw new Error('Storage unavailable');
    });
    
    const result = StorageManager.load('test-key');
    expect(result).toBe(null);
    
    // Restore original
    global.localStorage.getItem = originalGetItem;
  });
});

// ============================================================================
// Test: Corrupted JSON data handling
// **Validates: Requirements 5.3, 5.4**
// ============================================================================

describe('Corrupted JSON data handling', () => {
  test('should return null for corrupted JSON', () => {
    const key = 'test-key';
    
    // Manually set corrupted JSON in localStorage
    global.localStorage.setItem(key, '{invalid json}');
    
    const result = StorageManager.load(key);
    expect(result).toBe(null);
  });

  test('should clear corrupted data from storage', () => {
    const key = 'test-key';
    
    // Manually set corrupted JSON
    global.localStorage.setItem(key, '{invalid json}');
    
    // Attempt to load (should clear the corrupted data)
    StorageManager.load(key);
    
    // Verify the corrupted data was removed
    const rawData = global.localStorage.getItem(key);
    expect(rawData).toBe(null);
  });

  test('should return null for non-array data', () => {
    const key = StorageManager.KEYS.TASKS;
    
    // Save non-array data (should be rejected by load)
    global.localStorage.setItem(key, JSON.stringify({ not: 'an array' }));
    
    const result = StorageManager.load(key);
    expect(result).toBe(null);
  });

  test('should return null for string data', () => {
    const key = StorageManager.KEYS.LINKS;
    
    // Save string data
    global.localStorage.setItem(key, JSON.stringify('just a string'));
    
    const result = StorageManager.load(key);
    expect(result).toBe(null);
  });

  test('should return null for number data', () => {
    const key = 'test-key';
    
    // Save number data
    global.localStorage.setItem(key, JSON.stringify(12345));
    
    const result = StorageManager.load(key);
    expect(result).toBe(null);
  });

  test('should handle incomplete JSON gracefully', () => {
    const key = 'test-key';
    
    // Set incomplete JSON
    global.localStorage.setItem(key, '[{"id":1,"name":"Test"');
    
    const result = StorageManager.load(key);
    expect(result).toBe(null);
  });

  test('should handle empty string as corrupted data', () => {
    const key = 'test-key';
    
    // Set empty string (not valid JSON)
    global.localStorage.setItem(key, '');
    
    const result = StorageManager.load(key);
    expect(result).toBe(null);
  });

  test('should handle malformed array JSON', () => {
    const key = 'test-key';
    
    // Set malformed array
    global.localStorage.setItem(key, '[1, 2, 3,]');
    
    const result = StorageManager.load(key);
    expect(result).toBe(null);
  });
});

// ============================================================================
// Test: Loading non-existent keys
// **Validates: Requirements 5.3**
// ============================================================================

describe('Loading non-existent keys', () => {
  test('should return null for non-existent key', () => {
    const result = StorageManager.load('non-existent-key');
    expect(result).toBe(null);
  });

  test('should return null for empty key', () => {
    const result = StorageManager.load('');
    expect(result).toBe(null);
  });

  test('should return null for undefined key', () => {
    const result = StorageManager.load(undefined);
    expect(result).toBe(null);
  });

  test('should not throw error when loading non-existent key', () => {
    expect(() => {
      StorageManager.load('does-not-exist');
    }).not.toThrow();
  });

  test('should return null after clearing storage', () => {
    const key = 'test-key';
    
    // Save data
    StorageManager.save(key, [{ id: 1 }]);
    
    // Clear storage
    global.localStorage.clear();
    
    // Try to load
    const result = StorageManager.load(key);
    expect(result).toBe(null);
  });

  test('should handle multiple non-existent keys', () => {
    const result1 = StorageManager.load('key1');
    const result2 = StorageManager.load('key2');
    const result3 = StorageManager.load('key3');
    
    expect(result1).toBe(null);
    expect(result2).toBe(null);
    expect(result3).toBe(null);
  });

  test('should distinguish between null and non-existent', () => {
    const key = 'test-key';
    
    // Non-existent key returns null
    const beforeSave = StorageManager.load(key);
    expect(beforeSave).toBe(null);
    
    // After saving empty array, should return empty array
    StorageManager.save(key, []);
    const afterSave = StorageManager.load(key);
    expect(afterSave).toEqual([]);
  });
});
