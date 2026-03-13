import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

// Load the app.js file
const appJsPath = path.resolve(process.cwd(), 'js/app.js');
const appJsCode = fs.readFileSync(appJsPath, 'utf-8');

describe('TaskList Sort Preference Persistence', () => {
  let TaskList;
  let StorageManager;
  let dom;

  beforeEach(() => {
    // Setup DOM
    dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
        <body>
          <form id="task-form">
            <input id="task-input" type="text" />
          </form>
          <ul id="task-list"></ul>
          <div id="tasks-empty-message"></div>
        </body>
      </html>
    `, {
      url: 'http://localhost',
      pretendToBeVisual: true
    });

    global.document = dom.window.document;
    global.window = dom.window;
    global.localStorage = dom.window.localStorage;
    global.alert = vi.fn();
    global.confirm = vi.fn(() => true);
    global.prompt = vi.fn();

    // Clear localStorage
    dom.window.localStorage.clear();

    // Evaluate app.js in the context
    const scriptEl = dom.window.document.createElement('script');
    scriptEl.textContent = appJsCode;
    dom.window.document.body.appendChild(scriptEl);

    // Get references to the objects
    TaskList = dom.window.TaskList;
    StorageManager = dom.window.StorageManager;

    // Reset TaskList state
    TaskList.tasks = [];
    TaskList.nextId = 1;
    TaskList.sortCriteria = 'createdAt';
    TaskList.sortOrder = 'asc';
  });

  describe('saveSortPreference()', () => {
    it('should save valid sort preference to Local Storage', () => {
      TaskList.sortCriteria = 'status';
      TaskList.sortOrder = 'desc';

      const result = TaskList.saveSortPreference();

      expect(result).toBe(true);
      const saved = JSON.parse(dom.window.localStorage.getItem('productivity-dashboard-sort-preference'));
      expect(saved).toEqual({
        criteria: 'status',
        order: 'desc'
      });
    });

    it('should return true on successful save', () => {
      TaskList.sortCriteria = 'alphabetical';
      TaskList.sortOrder = 'asc';

      const result = TaskList.saveSortPreference();

      expect(result).toBe(true);
    });

    it('should save createdAt preference', () => {
      TaskList.sortCriteria = 'createdAt';
      TaskList.sortOrder = 'asc';

      TaskList.saveSortPreference();

      const saved = JSON.parse(dom.window.localStorage.getItem('productivity-dashboard-sort-preference'));
      expect(saved.criteria).toBe('createdAt');
      expect(saved.order).toBe('asc');
    });
  });

  describe('loadSortPreference()', () => {
    it('should return default preference when no saved data exists', () => {
      const result = TaskList.loadSortPreference();

      expect(result).toEqual({
        criteria: 'createdAt',
        order: 'asc'
      });
    });

    it('should load valid saved preference', () => {
      const preference = { criteria: 'status', order: 'desc' };
      dom.window.localStorage.setItem('productivity-dashboard-sort-preference', JSON.stringify(preference));

      const result = TaskList.loadSortPreference();

      expect(result).toEqual(preference);
      expect(TaskList.sortCriteria).toBe('status');
      expect(TaskList.sortOrder).toBe('desc');
    });

    it('should update internal state with loaded preference', () => {
      const preference = { criteria: 'alphabetical', order: 'asc' };
      dom.window.localStorage.setItem('productivity-dashboard-sort-preference', JSON.stringify(preference));

      TaskList.loadSortPreference();

      expect(TaskList.sortCriteria).toBe('alphabetical');
      expect(TaskList.sortOrder).toBe('asc');
    });

    it('should return default for invalid criteria', () => {
      const invalidPreference = { criteria: 'invalid', order: 'asc' };
      dom.window.localStorage.setItem('productivity-dashboard-sort-preference', JSON.stringify(invalidPreference));

      const result = TaskList.loadSortPreference();

      expect(result).toEqual({
        criteria: 'createdAt',
        order: 'asc'
      });
    });

    it('should return default for invalid order', () => {
      const invalidPreference = { criteria: 'status', order: 'invalid' };
      dom.window.localStorage.setItem('productivity-dashboard-sort-preference', JSON.stringify(invalidPreference));

      const result = TaskList.loadSortPreference();

      expect(result).toEqual({
        criteria: 'createdAt',
        order: 'asc'
      });
    });

    it('should handle corrupted JSON data', () => {
      dom.window.localStorage.setItem('productivity-dashboard-sort-preference', 'invalid json');

      const result = TaskList.loadSortPreference();

      expect(result).toEqual({
        criteria: 'createdAt',
        order: 'asc'
      });
    });
  });

  describe('Round-trip persistence', () => {
    it('should save and load preference correctly', () => {
      TaskList.sortCriteria = 'alphabetical';
      TaskList.sortOrder = 'desc';

      TaskList.saveSortPreference();

      // Reset state
      TaskList.sortCriteria = 'createdAt';
      TaskList.sortOrder = 'asc';

      const loaded = TaskList.loadSortPreference();

      expect(loaded).toEqual({
        criteria: 'alphabetical',
        order: 'desc'
      });
      expect(TaskList.sortCriteria).toBe('alphabetical');
      expect(TaskList.sortOrder).toBe('desc');
    });
  });
});
