/**
 * Performance Tests for Productivity Dashboard
 * Verifies that performance requirements are met
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

describe('Performance Requirements', () => {
  let dom;
  let window;
  let document;
  let localStorage;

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
  });

  it('should verify total file size is under 100KB', () => {
    const htmlSize = fs.statSync(path.resolve(__dirname, '../../index.html')).size;
    const cssSize = fs.statSync(path.resolve(__dirname, '../../css/styles.css')).size;
    const jsSize = fs.statSync(path.resolve(__dirname, '../../js/app.js')).size;
    
    const totalSize = htmlSize + cssSize + jsSize;
    const totalSizeKB = totalSize / 1024;
    
    console.log(`Total file size: ${totalSizeKB.toFixed(2)} KB`);
    console.log(`  - HTML: ${(htmlSize / 1024).toFixed(2)} KB`);
    console.log(`  - CSS: ${(cssSize / 1024).toFixed(2)} KB`);
    console.log(`  - JS: ${(jsSize / 1024).toFixed(2)} KB`);
    
    expect(totalSizeKB).toBeLessThan(100);
  });

  it('should initialize and render within 500ms', () => {
    const startTime = performance.now();
    
    // Trigger DOMContentLoaded
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    console.log(`Initial render time: ${renderTime.toFixed(2)}ms`);
    
    // Should complete within 500ms
    expect(renderTime).toBeLessThan(500);
  });

  it('should add task within 100ms', () => {
    // Initialize the app
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    const taskInput = document.getElementById('task-input');
    const taskForm = document.getElementById('task-form');
    
    taskInput.value = 'Test task';
    
    const startTime = performance.now();
    taskForm.dispatchEvent(new window.Event('submit'));
    const endTime = performance.now();
    
    const actionTime = endTime - startTime;
    console.log(`Add task action time: ${actionTime.toFixed(2)}ms`);
    
    expect(actionTime).toBeLessThan(100);
  });

  it('should add link within 100ms', () => {
    // Initialize the app
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    const linkNameInput = document.getElementById('link-name-input');
    const linkUrlInput = document.getElementById('link-url-input');
    const linkForm = document.getElementById('link-form');
    
    linkNameInput.value = 'GitHub';
    linkUrlInput.value = 'github.com';
    
    const startTime = performance.now();
    linkForm.dispatchEvent(new window.Event('submit'));
    const endTime = performance.now();
    
    const actionTime = endTime - startTime;
    console.log(`Add link action time: ${actionTime.toFixed(2)}ms`);
    
    expect(actionTime).toBeLessThan(100);
  });

  it('should toggle task completion within 100ms', () => {
    // Initialize the app
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    // Add a task first
    const taskInput = document.getElementById('task-input');
    const taskForm = document.getElementById('task-form');
    taskInput.value = 'Test task';
    taskForm.dispatchEvent(new window.Event('submit'));
    
    // Find the checkbox
    const taskList = document.getElementById('task-list');
    const checkbox = taskList.querySelector('.task-checkbox');
    
    const startTime = performance.now();
    checkbox.click();
    const endTime = performance.now();
    
    const actionTime = endTime - startTime;
    console.log(`Toggle task action time: ${actionTime.toFixed(2)}ms`);
    
    expect(actionTime).toBeLessThan(100);
  });

  it('should delete task within 100ms', () => {
    // Initialize the app
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    // Add a task first
    const taskInput = document.getElementById('task-input');
    const taskForm = document.getElementById('task-form');
    taskInput.value = 'Test task';
    taskForm.dispatchEvent(new window.Event('submit'));
    
    // Find the delete button
    const taskList = document.getElementById('task-list');
    const deleteBtn = taskList.querySelector('.btn-delete');
    
    const startTime = performance.now();
    deleteBtn.click();
    const endTime = performance.now();
    
    const actionTime = endTime - startTime;
    console.log(`Delete task action time: ${actionTime.toFixed(2)}ms`);
    
    expect(actionTime).toBeLessThan(100);
  });

  it('should save to localStorage within 100ms', () => {
    // Initialize the app
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    const taskInput = document.getElementById('task-input');
    const taskForm = document.getElementById('task-form');
    
    // Measure storage operation time
    taskInput.value = 'Test task';
    
    const startTime = performance.now();
    taskForm.dispatchEvent(new window.Event('submit'));
    const endTime = performance.now();
    
    const storageTime = endTime - startTime;
    console.log(`Storage operation time: ${storageTime.toFixed(2)}ms`);
    
    // Storage operation should complete within 100ms
    expect(storageTime).toBeLessThan(100);
  });

  it('should load from localStorage within 100ms', () => {
    // Pre-populate localStorage with 50 tasks
    const tasks = Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      text: `Task ${i + 1}`,
      completed: false,
      createdAt: Date.now() + i
    }));
    localStorage.setItem('productivity-dashboard-tasks', JSON.stringify(tasks));
    
    const startTime = performance.now();
    
    // Trigger DOMContentLoaded to load tasks
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    const endTime = performance.now();
    const loadTime = endTime - startTime;
    
    console.log(`Load 50 tasks time: ${loadTime.toFixed(2)}ms`);
    
    expect(loadTime).toBeLessThan(100);
  });

  it('should start timer within 100ms', () => {
    // Initialize the app
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    const startBtn = document.getElementById('timer-start-btn');
    
    const startTime = performance.now();
    startBtn.click();
    const endTime = performance.now();
    
    const actionTime = endTime - startTime;
    console.log(`Start timer action time: ${actionTime.toFixed(2)}ms`);
    
    expect(actionTime).toBeLessThan(100);
  });

  it('should reset timer within 100ms', () => {
    // Initialize the app
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    const resetBtn = document.getElementById('timer-reset-btn');
    
    const startTime = performance.now();
    resetBtn.click();
    const endTime = performance.now();
    
    const actionTime = endTime - startTime;
    console.log(`Reset timer action time: ${actionTime.toFixed(2)}ms`);
    
    expect(actionTime).toBeLessThan(100);
  });

  it('should handle large number of tasks efficiently', () => {
    // Initialize the app
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    const taskInput = document.getElementById('task-input');
    const taskForm = document.getElementById('task-form');
    
    // Add 100 tasks
    const startTime = performance.now();
    
    for (let i = 0; i < 100; i++) {
      taskInput.value = `Task ${i + 1}`;
      taskForm.dispatchEvent(new window.Event('submit'));
    }
    
    const endTime = performance.now();
    const totalTime = endTime - startTime;
    const avgTime = totalTime / 100;
    
    console.log(`Add 100 tasks total time: ${totalTime.toFixed(2)}ms`);
    console.log(`Average time per task: ${avgTime.toFixed(2)}ms`);
    
    // Each task should still be added within 100ms on average
    expect(avgTime).toBeLessThan(100);
  });

  it('should handle large number of links efficiently', () => {
    // Initialize the app
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    const linkNameInput = document.getElementById('link-name-input');
    const linkUrlInput = document.getElementById('link-url-input');
    const linkForm = document.getElementById('link-form');
    
    // Add 50 links
    const startTime = performance.now();
    
    for (let i = 0; i < 50; i++) {
      linkNameInput.value = `Link ${i + 1}`;
      linkUrlInput.value = `example${i + 1}.com`;
      linkForm.dispatchEvent(new window.Event('submit'));
    }
    
    const endTime = performance.now();
    const totalTime = endTime - startTime;
    const avgTime = totalTime / 50;
    
    console.log(`Add 50 links total time: ${totalTime.toFixed(2)}ms`);
    console.log(`Average time per link: ${avgTime.toFixed(2)}ms`);
    
    // Each link should still be added within 100ms on average
    expect(avgTime).toBeLessThan(100);
  });
});
