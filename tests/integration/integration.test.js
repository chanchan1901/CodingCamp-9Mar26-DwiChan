/**
 * Integration Tests for Productivity Dashboard
 * Verifies that all components work together correctly
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

describe('Productivity Dashboard Integration', () => {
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
    
    // Trigger DOMContentLoaded
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
  });

  it('should initialize all widgets on page load', () => {
    // Check that all main elements exist
    expect(document.getElementById('greeting-message')).toBeTruthy();
    expect(document.getElementById('current-time')).toBeTruthy();
    expect(document.getElementById('current-date')).toBeTruthy();
    expect(document.getElementById('timer-display')).toBeTruthy();
    expect(document.getElementById('task-list')).toBeTruthy();
    expect(document.getElementById('links-list')).toBeTruthy();
  });

  it('should display greeting widget with current time and date', () => {
    const greetingMessage = document.getElementById('greeting-message');
    const currentTime = document.getElementById('current-time');
    const currentDate = document.getElementById('current-date');
    
    // Check that greeting is one of the valid options
    const validGreetings = ['Good Morning', 'Good Afternoon', 'Good Evening', 'Good Night'];
    expect(validGreetings).toContain(greetingMessage.textContent);
    
    // Check that time is in 12-hour format with AM/PM
    expect(currentTime.textContent).toMatch(/^\d{1,2}:\d{2} (AM|PM)$/);
    
    // Check that date is formatted correctly
    expect(currentDate.textContent).toMatch(/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), (January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}$/);
  });

  it('should initialize timer to 25:00', () => {
    const timerDisplay = document.getElementById('timer-display');
    expect(timerDisplay.textContent).toBe('25:00');
  });

  it('should have proper button states on timer initialization', () => {
    const startBtn = document.getElementById('timer-start-btn');
    const stopBtn = document.getElementById('timer-stop-btn');
    const resetBtn = document.getElementById('timer-reset-btn');
    
    expect(startBtn.disabled).toBe(false);
    expect(stopBtn.disabled).toBe(true);
    expect(resetBtn.disabled).toBe(false);
  });

  it('should show empty state messages when no tasks or links exist', () => {
    const tasksEmptyMessage = document.getElementById('tasks-empty-message');
    const linksEmptyMessage = document.getElementById('links-empty-message');
    
    expect(tasksEmptyMessage.style.display).not.toBe('none');
    expect(linksEmptyMessage.style.display).not.toBe('none');
  });

  it('should add task and persist to localStorage', () => {
    const taskInput = document.getElementById('task-input');
    const taskForm = document.getElementById('task-form');
    const taskList = document.getElementById('task-list');
    
    // Add a task
    taskInput.value = 'Test task';
    taskForm.dispatchEvent(new window.Event('submit'));
    
    // Check that task appears in DOM
    expect(taskList.children.length).toBe(1);
    expect(taskList.children[0].textContent).toContain('Test task');
    
    // Check that task is saved to localStorage
    const savedTasks = JSON.parse(localStorage.getItem('productivity-dashboard-tasks'));
    expect(savedTasks).toBeTruthy();
    expect(savedTasks.length).toBe(1);
    expect(savedTasks[0].text).toBe('Test task');
  });

  it('should add link and persist to localStorage', () => {
    const linkNameInput = document.getElementById('link-name-input');
    const linkUrlInput = document.getElementById('link-url-input');
    const linkForm = document.getElementById('link-form');
    const linksList = document.getElementById('links-list');
    
    // Add a link
    linkNameInput.value = 'GitHub';
    linkUrlInput.value = 'github.com';
    linkForm.dispatchEvent(new window.Event('submit'));
    
    // Check that link appears in DOM
    expect(linksList.children.length).toBe(1);
    expect(linksList.children[0].textContent).toContain('GitHub');
    
    // Check that link is saved to localStorage
    const savedLinks = JSON.parse(localStorage.getItem('productivity-dashboard-links'));
    expect(savedLinks).toBeTruthy();
    expect(savedLinks.length).toBe(1);
    expect(savedLinks[0].name).toBe('GitHub');
    expect(savedLinks[0].url).toBe('https://github.com');
  });

  it('should normalize URLs without protocol', () => {
    const linkNameInput = document.getElementById('link-name-input');
    const linkUrlInput = document.getElementById('link-url-input');
    const linkForm = document.getElementById('link-form');
    
    // Add a link without protocol
    linkNameInput.value = 'Example';
    linkUrlInput.value = 'example.com';
    linkForm.dispatchEvent(new window.Event('submit'));
    
    // Check that URL is normalized
    const savedLinks = JSON.parse(localStorage.getItem('productivity-dashboard-links'));
    expect(savedLinks[0].url).toBe('https://example.com');
  });

  it('should toggle task completion', () => {
    const taskInput = document.getElementById('task-input');
    const taskForm = document.getElementById('task-form');
    const taskList = document.getElementById('task-list');
    
    // Add a task
    taskInput.value = 'Test task';
    taskForm.dispatchEvent(new window.Event('submit'));
    
    // Find the checkbox
    const checkbox = taskList.querySelector('.task-checkbox');
    expect(checkbox.checked).toBe(false);
    
    // Toggle completion
    checkbox.click();
    
    // Check that task is marked as completed
    const savedTasks = JSON.parse(localStorage.getItem('productivity-dashboard-tasks'));
    expect(savedTasks[0].completed).toBe(true);
    
    // Check that label has completed class
    const label = taskList.querySelector('.task-text');
    expect(label.classList.contains('completed')).toBe(true);
  });

  it('should clear input fields after adding task', () => {
    const taskInput = document.getElementById('task-input');
    const taskForm = document.getElementById('task-form');
    
    taskInput.value = 'Test task';
    taskForm.dispatchEvent(new window.Event('submit'));
    
    expect(taskInput.value).toBe('');
  });

  it('should clear input fields after adding link', () => {
    const linkNameInput = document.getElementById('link-name-input');
    const linkUrlInput = document.getElementById('link-url-input');
    const linkForm = document.getElementById('link-form');
    
    linkNameInput.value = 'GitHub';
    linkUrlInput.value = 'github.com';
    linkForm.dispatchEvent(new window.Event('submit'));
    
    expect(linkNameInput.value).toBe('');
    expect(linkUrlInput.value).toBe('');
  });

  it('should hide empty state message when tasks exist', () => {
    const taskInput = document.getElementById('task-input');
    const taskForm = document.getElementById('task-form');
    const tasksEmptyMessage = document.getElementById('tasks-empty-message');
    
    // Add a task
    taskInput.value = 'Test task';
    taskForm.dispatchEvent(new window.Event('submit'));
    
    // Check that empty message is hidden
    expect(tasksEmptyMessage.style.display).toBe('none');
  });

  it('should hide empty state message when links exist', () => {
    const linkNameInput = document.getElementById('link-name-input');
    const linkUrlInput = document.getElementById('link-url-input');
    const linkForm = document.getElementById('link-form');
    const linksEmptyMessage = document.getElementById('links-empty-message');
    
    // Add a link
    linkNameInput.value = 'GitHub';
    linkUrlInput.value = 'github.com';
    linkForm.dispatchEvent(new window.Event('submit'));
    
    // Check that empty message is hidden
    expect(linksEmptyMessage.style.display).toBe('none');
  });

  it('should load tasks from localStorage on initialization', () => {
    // Pre-populate localStorage
    const tasks = [
      { id: 1, text: 'Task 1', completed: false, createdAt: Date.now() },
      { id: 2, text: 'Task 2', completed: true, createdAt: Date.now() + 1000 }
    ];
    localStorage.setItem('productivity-dashboard-tasks', JSON.stringify(tasks));
    
    // Reload the page
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    // Check that tasks are loaded
    const taskList = document.getElementById('task-list');
    expect(taskList.children.length).toBe(2);
  });

  it('should load links from localStorage on initialization', () => {
    // Pre-populate localStorage
    const links = [
      { id: 1, name: 'GitHub', url: 'https://github.com', createdAt: Date.now() },
      { id: 2, name: 'Google', url: 'https://google.com', createdAt: Date.now() + 1000 }
    ];
    localStorage.setItem('productivity-dashboard-links', JSON.stringify(links));
    
    // Reload the page
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    // Check that links are loaded
    const linksList = document.getElementById('links-list');
    expect(linksList.children.length).toBe(2);
  });
});
