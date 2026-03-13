/**
 * Integration Tests for Sort Functionality
 * Verifies that sorting integrates correctly with task operations
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

describe('Sort Integration Tests', () => {
  let dom;
  let window;
  let document;
  let localStorage;
  let TaskList;

  beforeEach(() => {
    // Read the actual HTML file
    const html = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf-8');
    
    // Create a new JSDOM instance
    dom = new JSDOM(html, {
      url: 'http://localhost',
      runScripts: 'dangerously',
      resources: 'usable'
    });
    
    window = dom.window;
    document = window.document;
    localStorage = window.localStorage;
    
    // Clear localStorage
    localStorage.clear();
    
    // Mock alert and confirm
    window.alert = vi.fn();
    window.confirm = vi.fn(() => true);
    
    // Load the app.js script
    const appJs = fs.readFileSync(path.resolve(__dirname, '../../js/app.js'), 'utf-8');
    const scriptEl = document.createElement('script');
    scriptEl.textContent = appJs;
    document.body.appendChild(scriptEl);
    
    // Trigger DOMContentLoaded
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    // Get TaskList reference
    TaskList = window.TaskList;
  });

  describe('7.1 render() method integration', () => {
    it('should call sortTasks() when rendering', () => {
      // Spy on sortTasks method
      const sortTasksSpy = vi.spyOn(TaskList, 'sortTasks');
      
      // Add some tasks
      TaskList.addTask('Task 1');
      TaskList.addTask('Task 2');
      TaskList.addTask('Task 3');
      
      // Verify sortTasks was called during render
      expect(sortTasksSpy).toHaveBeenCalled();
    });

    it('should render tasks in sorted order by creation date (default)', () => {
      // Add tasks with different timestamps
      TaskList.tasks = [
        { id: 1, text: 'Third task', completed: false, createdAt: 1000 },
        { id: 2, text: 'First task', completed: false, createdAt: 100 },
        { id: 3, text: 'Second task', completed: false, createdAt: 500 }
      ];
      TaskList.nextId = 4;
      
      // Set sort to createdAt ascending (default)
      TaskList.sortCriteria = 'createdAt';
      TaskList.sortOrder = 'asc';
      
      // Render
      TaskList.render();
      
      // Check order in DOM
      const taskList = document.getElementById('task-list');
      const taskItems = taskList.querySelectorAll('.task-item');
      
      expect(taskItems[0].textContent).toContain('First task');
      expect(taskItems[1].textContent).toContain('Second task');
      expect(taskItems[2].textContent).toContain('Third task');
    });

    it('should render tasks in sorted order by status', () => {
      // Add tasks with different completion status
      TaskList.tasks = [
        { id: 1, text: 'Completed task', completed: true, createdAt: 100 },
        { id: 2, text: 'Incomplete task 1', completed: false, createdAt: 200 },
        { id: 3, text: 'Incomplete task 2', completed: false, createdAt: 300 }
      ];
      TaskList.nextId = 4;
      
      // Set sort to status ascending (incomplete first)
      TaskList.sortCriteria = 'status';
      TaskList.sortOrder = 'asc';
      
      // Render
      TaskList.render();
      
      // Check order in DOM
      const taskList = document.getElementById('task-list');
      const taskItems = taskList.querySelectorAll('.task-item');
      
      expect(taskItems[0].textContent).toContain('Incomplete task 1');
      expect(taskItems[1].textContent).toContain('Incomplete task 2');
      expect(taskItems[2].textContent).toContain('Completed task');
    });

    it('should render tasks in alphabetical order', () => {
      // Add tasks with different names
      TaskList.tasks = [
        { id: 1, text: 'Zebra task', completed: false, createdAt: 100 },
        { id: 2, text: 'Apple task', completed: false, createdAt: 200 },
        { id: 3, text: 'Mango task', completed: false, createdAt: 300 }
      ];
      TaskList.nextId = 4;
      
      // Set sort to alphabetical ascending
      TaskList.sortCriteria = 'alphabetical';
      TaskList.sortOrder = 'asc';
      
      // Render
      TaskList.render();
      
      // Check order in DOM
      const taskList = document.getElementById('task-list');
      const taskItems = taskList.querySelectorAll('.task-item');
      
      expect(taskItems[0].textContent).toContain('Apple task');
      expect(taskItems[1].textContent).toContain('Mango task');
      expect(taskItems[2].textContent).toContain('Zebra task');
    });

    it('should maintain all existing rendering logic', () => {
      // Add a task
      TaskList.addTask('Test task');
      
      // Check that all expected elements are rendered
      const taskList = document.getElementById('task-list');
      const taskItem = taskList.querySelector('.task-item');
      
      expect(taskItem).toBeTruthy();
      expect(taskItem.querySelector('.task-checkbox')).toBeTruthy();
      expect(taskItem.querySelector('.task-text')).toBeTruthy();
      expect(taskItem.querySelector('.btn-edit')).toBeTruthy();
      expect(taskItem.querySelector('.btn-delete')).toBeTruthy();
    });
  });

  describe('7.2 init() method integration', () => {
    it('should call loadSortPreference() during initialization', () => {
      // Set a sort preference in localStorage
      const preference = { criteria: 'status', order: 'desc' };
      localStorage.setItem('productivity-dashboard-sort-preference', JSON.stringify(preference));
      
      // Re-initialize TaskList
      TaskList.init();
      
      // Verify sort preference was loaded
      expect(TaskList.sortCriteria).toBe('status');
      expect(TaskList.sortOrder).toBe('desc');
    });

    it('should call initSortControls() during initialization', () => {
      // Re-initialize TaskList
      TaskList.init();
      
      // Verify sort control elements are referenced
      expect(TaskList.elements.sortSelect).toBeTruthy();
      expect(TaskList.elements.sortOrderBtn).toBeTruthy();
    });

    it('should load sort preference before first render', () => {
      // Set a sort preference in localStorage
      const preference = { criteria: 'alphabetical', order: 'desc' };
      localStorage.setItem('productivity-dashboard-sort-preference', JSON.stringify(preference));
      
      // Add tasks
      TaskList.tasks = [
        { id: 1, text: 'Apple', completed: false, createdAt: 100 },
        { id: 2, text: 'Zebra', completed: false, createdAt: 200 }
      ];
      TaskList.nextId = 3;
      
      // Re-initialize TaskList
      TaskList.init();
      
      // Check that tasks are rendered in alphabetical descending order
      const taskList = document.getElementById('task-list');
      const taskItems = taskList.querySelectorAll('.task-item');
      
      expect(taskItems[0].textContent).toContain('Zebra');
      expect(taskItems[1].textContent).toContain('Apple');
    });

    it('should initialize sort controls with correct UI state', () => {
      // Set a sort preference
      const preference = { criteria: 'status', order: 'desc' };
      localStorage.setItem('productivity-dashboard-sort-preference', JSON.stringify(preference));
      
      // Re-initialize TaskList
      TaskList.init();
      
      // Check UI state
      const sortSelect = document.getElementById('task-sort-select');
      const sortOrderBtn = document.getElementById('task-sort-order-btn');
      
      expect(sortSelect.value).toBe('status');
      expect(sortOrderBtn.textContent).toBe('↓');
    });
  });

  describe('Sort preservation across task operations', () => {
    it('should maintain sort order when adding a task', () => {
      // Set sort to alphabetical ascending
      TaskList.sortCriteria = 'alphabetical';
      TaskList.sortOrder = 'asc';
      
      // Add initial tasks
      TaskList.addTask('Zebra');
      TaskList.addTask('Apple');
      
      // Add a new task
      TaskList.addTask('Mango');
      
      // Check order in DOM
      const taskList = document.getElementById('task-list');
      const taskItems = taskList.querySelectorAll('.task-item');
      
      expect(taskItems[0].textContent).toContain('Apple');
      expect(taskItems[1].textContent).toContain('Mango');
      expect(taskItems[2].textContent).toContain('Zebra');
    });

    it('should maintain sort order when toggling task completion', () => {
      // Set sort to status ascending (incomplete first)
      TaskList.sortCriteria = 'status';
      TaskList.sortOrder = 'asc';
      
      // Add tasks
      TaskList.tasks = [
        { id: 1, text: 'Task 1', completed: false, createdAt: 100 },
        { id: 2, text: 'Task 2', completed: false, createdAt: 200 }
      ];
      TaskList.nextId = 3;
      TaskList.render();
      
      // Toggle first task to completed
      TaskList.toggleTask(1);
      
      // Check order in DOM (Task 2 should now be first)
      const taskList = document.getElementById('task-list');
      const taskItems = taskList.querySelectorAll('.task-item');
      
      expect(taskItems[0].textContent).toContain('Task 2');
      expect(taskItems[1].textContent).toContain('Task 1');
    });

    it('should maintain sort order when editing a task', () => {
      // Set sort to alphabetical ascending
      TaskList.sortCriteria = 'alphabetical';
      TaskList.sortOrder = 'asc';
      
      // Add tasks
      TaskList.tasks = [
        { id: 1, text: 'Apple', completed: false, createdAt: 100 },
        { id: 2, text: 'Zebra', completed: false, createdAt: 200 }
      ];
      TaskList.nextId = 3;
      TaskList.render();
      
      // Edit first task to change its alphabetical position
      TaskList.editTask(1, 'Mango');
      
      // Check order in DOM
      const taskList = document.getElementById('task-list');
      const taskItems = taskList.querySelectorAll('.task-item');
      
      expect(taskItems[0].textContent).toContain('Mango');
      expect(taskItems[1].textContent).toContain('Zebra');
    });

    it('should maintain sort order when deleting a task', () => {
      // Set sort to alphabetical ascending
      TaskList.sortCriteria = 'alphabetical';
      TaskList.sortOrder = 'asc';
      
      // Add tasks
      TaskList.tasks = [
        { id: 1, text: 'Apple', completed: false, createdAt: 100 },
        { id: 2, text: 'Mango', completed: false, createdAt: 200 },
        { id: 3, text: 'Zebra', completed: false, createdAt: 300 }
      ];
      TaskList.nextId = 4;
      TaskList.render();
      
      // Delete middle task
      TaskList.deleteTask(2);
      
      // Check order in DOM
      const taskList = document.getElementById('task-list');
      const taskItems = taskList.querySelectorAll('.task-item');
      
      expect(taskItems.length).toBe(2);
      expect(taskItems[0].textContent).toContain('Apple');
      expect(taskItems[1].textContent).toContain('Zebra');
    });
  });
});
