// Property-Based Tests for Persistence Round Trip
// Feature: productivity-dashboard
// Tests that data saved to Local Storage can be loaded back with all properties preserved

import { describe, test, expect, beforeEach } from 'vitest';
import fc from 'fast-check';

// Import the StorageManager from app.js
// Since app.js uses global objects, we need to load it in the test environment
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

// Load the app.js file
const appJsPath = path.resolve(process.cwd(), 'js/app.js');
const appJsCode = fs.readFileSync(appJsPath, 'utf-8');

// Create a fresh DOM and global context for each test
let dom;
let StorageManager;
let localStorage;

beforeEach(() => {
  // Create a new JSDOM instance with localStorage
  dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
    url: 'http://localhost',
    pretendToBeVisual: true
  });
  
  // Set up global context
  global.window = dom.window;
  global.document = dom.window.document;
  global.localStorage = dom.window.localStorage;
  localStorage = dom.window.localStorage;
  
  // Execute app.js code in the context to get StorageManager
  const script = new dom.window.Function(appJsCode + '; return StorageManager;');
  StorageManager = script();
});

// ============================================================================
// Arbitraries (Generators) for Property-Based Testing
// ============================================================================

/**
 * Generate arbitrary task objects
 * Tasks have: id (number), text (string 1-500 chars), completed (boolean), createdAt (timestamp)
 */
const taskArbitrary = fc.record({
  id: fc.integer({ min: 1, max: 10000 }),
  text: fc.string({ minLength: 1, maxLength: 500 }),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: Date.now() })
});

/**
 * Generate arbitrary arrays of tasks
 */
const tasksArrayArbitrary = fc.array(taskArbitrary, { minLength: 0, maxLength: 50 });

/**
 * Generate arbitrary link objects
 * Links have: id (number), name (string 1-100 chars), url (string), createdAt (timestamp)
 */
const linkArbitrary = fc.record({
  id: fc.integer({ min: 1, max: 10000 }),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  url: fc.webUrl(),
  createdAt: fc.integer({ min: 0, max: Date.now() })
});

/**
 * Generate arbitrary arrays of links
 */
const linksArrayArbitrary = fc.array(linkArbitrary, { minLength: 0, maxLength: 50 });

// ============================================================================
// Property 7: Task Persistence Round Trip
// ============================================================================

describe('Property 7: Task Persistence Round Trip', () => {
  /**
   * **Validates: Requirements 3.2, 3.4, 3.9, 5.1, 5.3**
   * 
   * For any set of tasks, saving to Local Storage then loading should produce 
   * an equivalent set of tasks with all properties preserved (id, text, completed, createdAt).
   */
  test('tasks saved and loaded preserve all properties', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, (tasks) => {
        // Save tasks to Local Storage
        const saveResult = StorageManager.save(StorageManager.KEYS.TASKS, tasks);
        
        // Verify save succeeded
        expect(saveResult).toBe(true);
        
        // Load tasks from Local Storage
        const loadedTasks = StorageManager.load(StorageManager.KEYS.TASKS);
        
        // Verify loaded tasks are not null
        expect(loadedTasks).not.toBeNull();
        
        // Verify loaded tasks is an array
        expect(Array.isArray(loadedTasks)).toBe(true);
        
        // Verify same length
        expect(loadedTasks.length).toBe(tasks.length);
        
        // Verify each task's properties are preserved
        for (let i = 0; i < tasks.length; i++) {
          expect(loadedTasks[i].id).toBe(tasks[i].id);
          expect(loadedTasks[i].text).toBe(tasks[i].text);
          expect(loadedTasks[i].completed).toBe(tasks[i].completed);
          expect(loadedTasks[i].createdAt).toBe(tasks[i].createdAt);
        }
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('empty task array round trip', () => {
    fc.assert(
      fc.property(fc.constant([]), (tasks) => {
        // Save empty array
        const saveResult = StorageManager.save(StorageManager.KEYS.TASKS, tasks);
        expect(saveResult).toBe(true);
        
        // Load and verify
        const loadedTasks = StorageManager.load(StorageManager.KEYS.TASKS);
        expect(loadedTasks).not.toBeNull();
        expect(Array.isArray(loadedTasks)).toBe(true);
        expect(loadedTasks.length).toBe(0);
        
        return true;
      }),
      { numRuns: 10 }
    );
  });

  test('single task round trip', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        const tasks = [task];
        
        // Save and load
        StorageManager.save(StorageManager.KEYS.TASKS, tasks);
        const loadedTasks = StorageManager.load(StorageManager.KEYS.TASKS);
        
        // Verify
        expect(loadedTasks).not.toBeNull();
        expect(loadedTasks.length).toBe(1);
        expect(loadedTasks[0]).toEqual(task);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });
});

// ============================================================================
// Property 14: Link Persistence Round Trip
// ============================================================================

describe('Property 14: Link Persistence Round Trip', () => {
  /**
   * **Validates: Requirements 4.2, 4.6, 5.2, 5.3**
   * 
   * For any set of links, saving to Local Storage then loading should produce 
   * an equivalent set of links with all properties preserved (id, name, url, createdAt).
   */
  test('links saved and loaded preserve all properties', () => {
    fc.assert(
      fc.property(linksArrayArbitrary, (links) => {
        // Save links to Local Storage
        const saveResult = StorageManager.save(StorageManager.KEYS.LINKS, links);
        
        // Verify save succeeded
        expect(saveResult).toBe(true);
        
        // Load links from Local Storage
        const loadedLinks = StorageManager.load(StorageManager.KEYS.LINKS);
        
        // Verify loaded links are not null
        expect(loadedLinks).not.toBeNull();
        
        // Verify loaded links is an array
        expect(Array.isArray(loadedLinks)).toBe(true);
        
        // Verify same length
        expect(loadedLinks.length).toBe(links.length);
        
        // Verify each link's properties are preserved
        for (let i = 0; i < links.length; i++) {
          expect(loadedLinks[i].id).toBe(links[i].id);
          expect(loadedLinks[i].name).toBe(links[i].name);
          expect(loadedLinks[i].url).toBe(links[i].url);
          expect(loadedLinks[i].createdAt).toBe(links[i].createdAt);
        }
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('empty link array round trip', () => {
    fc.assert(
      fc.property(fc.constant([]), (links) => {
        // Save empty array
        const saveResult = StorageManager.save(StorageManager.KEYS.LINKS, links);
        expect(saveResult).toBe(true);
        
        // Load and verify
        const loadedLinks = StorageManager.load(StorageManager.KEYS.LINKS);
        expect(loadedLinks).not.toBeNull();
        expect(Array.isArray(loadedLinks)).toBe(true);
        expect(loadedLinks.length).toBe(0);
        
        return true;
      }),
      { numRuns: 10 }
    );
  });

  test('single link round trip', () => {
    fc.assert(
      fc.property(linkArbitrary, (link) => {
        const links = [link];
        
        // Save and load
        StorageManager.save(StorageManager.KEYS.LINKS, links);
        const loadedLinks = StorageManager.load(StorageManager.KEYS.LINKS);
        
        // Verify
        expect(loadedLinks).not.toBeNull();
        expect(loadedLinks.length).toBe(1);
        expect(loadedLinks[0]).toEqual(link);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });
});
