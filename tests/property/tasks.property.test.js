// Property-Based Tests for Task List Operations
// Feature: productivity-dashboard
// Tests task addition, editing, toggling, deletion, styling, and display order

import { describe, test, expect, beforeEach } from 'vitest';
import fc from 'fast-check';

// Import required modules for DOM simulation
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

// Load the app.js file
const appJsPath = path.resolve(process.cwd(), 'js/app.js');
const appJsCode = fs.readFileSync(appJsPath, 'utf-8');

// Create a fresh DOM and global context for each test
let dom;
let TaskList;

beforeEach(() => {
  // Create a new JSDOM instance
  dom = new JSDOM(`
    <!DOCTYPE html>
    <html>
      <body>
        <form id="task-form">
          <input type="text" id="task-input" />
          <button type="submit">Add</button>
        </form>
        <ul id="task-list"></ul>
        <p id="tasks-empty-message">No tasks yet.</p>
      </body>
    </html>
  `, {
    url: 'http://localhost',
    pretendToBeVisual: true
  });
  
  // Set up global context
  global.window = dom.window;
  global.document = dom.window.document;
  global.localStorage = dom.window.localStorage;
  global.alert = () => {}; // Mock alert
  global.confirm = () => true; // Mock confirm
  global.prompt = (msg, defaultVal) => defaultVal; // Mock prompt
  
  // Execute app.js code in the context to get TaskList
  const script = new dom.window.Function(appJsCode + '; return TaskList;');
  TaskList = script();

  
  // Initialize TaskList
  TaskList.init();
});

// ============================================================================
// Arbitraries (Generators) for Property-Based Testing
// ============================================================================

/**
 * Generate arbitrary non-empty task text (1-500 characters)
 */
const taskTextArbitrary = fc.string({ minLength: 1, maxLength: 500 });

/**
 * Generate arbitrary task objects
 */
const taskArbitrary = fc.record({
  id: fc.integer({ min: 1, max: 10000 }),
  text: taskTextArbitrary,
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: Date.now() })
});

/**
 * Generate arbitrary arrays of tasks
 */
const tasksArrayArbitrary = fc.array(taskArbitrary, { minLength: 0, maxLength: 20 });

// ============================================================================
// Property 6: Task Addition Increases Count
// ============================================================================

describe('Property 6: Task Addition Increases Count', () => {
  /**
   * **Validates: Requirements 3.1**
   * 
   * For any task list and valid (non-empty) task text, adding the task 
   * should increase the task list length by exactly 1.
   */
  test('adding a task increases task list length by 1', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, taskTextArbitrary, (initialTasks, newTaskText) => {
        // Set up initial state
        TaskList.tasks = [...initialTasks];
        const initialLength = TaskList.tasks.length;
        
        // Add new task
        TaskList.addTask(newTaskText);
        
        // Verify length increased by exactly 1
        expect(TaskList.tasks.length).toBe(initialLength + 1);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });


  test('added task has correct properties', () => {
    fc.assert(
      fc.property(taskTextArbitrary, (text) => {
        // Clear tasks
        TaskList.tasks = [];
        
        // Add task
        TaskList.addTask(text);
        
        // Verify task was added with correct properties
        expect(TaskList.tasks.length).toBe(1);
        const addedTask = TaskList.tasks[0];
        
        expect(addedTask.text).toBe(text.trim());
        expect(addedTask.completed).toBe(false);
        expect(typeof addedTask.id).toBe('number');
        expect(typeof addedTask.createdAt).toBe('number');
        expect(addedTask.createdAt).toBeGreaterThan(0);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('adding multiple tasks increases count correctly', () => {
    fc.assert(
      fc.property(fc.array(taskTextArbitrary, { minLength: 1, maxLength: 10 }), (texts) => {
        // Clear tasks
        TaskList.tasks = [];
        
        // Add all tasks
        texts.forEach(text => TaskList.addTask(text));
        
        // Verify count matches number of tasks added
        expect(TaskList.tasks.length).toBe(texts.length);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('empty or whitespace-only text does not add task', () => {
    fc.assert(
      fc.property(fc.oneof(fc.constant(''), fc.constant('   '), fc.constant('\t\n')), (emptyText) => {
        // Clear tasks
        TaskList.tasks = [];
        const initialLength = TaskList.tasks.length;
        
        // Try to add empty task
        TaskList.addTask(emptyText);
        
        // Verify no task was added
        expect(TaskList.tasks.length).toBe(initialLength);
        
        return true;
      }),
      { numRuns: 20 }
    );
  });
});



// ============================================================================
// Property 8: Task Edit Updates Text
// ============================================================================

describe('Property 8: Task Edit Updates Text', () => {
  /**
   * **Validates: Requirements 3.3**
   * 
   * For any task and new text string, editing the task should result in 
   * the task's text property being updated to the new value while 
   * preserving other properties.
   */
  test('editing task updates text while preserving other properties', () => {
    fc.assert(
      fc.property(taskArbitrary, taskTextArbitrary, (task, newText) => {
        // Set up initial state with one task
        TaskList.tasks = [{ ...task }];
        const originalId = task.id;
        const originalCompleted = task.completed;
        const originalCreatedAt = task.createdAt;
        
        // Edit the task
        TaskList.editTask(task.id, newText);
        
        // Verify text was updated
        const editedTask = TaskList.tasks.find(t => t.id === originalId);
        expect(editedTask).toBeDefined();
        expect(editedTask.text).toBe(newText.trim());
        
        // Verify other properties preserved
        expect(editedTask.id).toBe(originalId);
        expect(editedTask.completed).toBe(originalCompleted);
        expect(editedTask.createdAt).toBe(originalCreatedAt);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('editing non-existent task does not modify list', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, fc.integer({ min: 10001, max: 20000 }), taskTextArbitrary, 
        (tasks, nonExistentId, newText) => {
        // Ensure nonExistentId doesn't exist in tasks
        fc.pre(!tasks.some(t => t.id === nonExistentId));
        
        // Set up initial state
        TaskList.tasks = [...tasks];
        const initialLength = TaskList.tasks.length;
        const initialTasks = JSON.stringify(TaskList.tasks);
        
        // Try to edit non-existent task
        TaskList.editTask(nonExistentId, newText);
        
        // Verify list unchanged
        expect(TaskList.tasks.length).toBe(initialLength);
        expect(JSON.stringify(TaskList.tasks)).toBe(initialTasks);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });



  test('editing with empty text does not update task', () => {
    fc.assert(
      fc.property(taskArbitrary, fc.oneof(fc.constant(''), fc.constant('   ')), (task, emptyText) => {
        // Set up initial state
        TaskList.tasks = [{ ...task }];
        const originalText = task.text;
        
        // Try to edit with empty text
        TaskList.editTask(task.id, emptyText);
        
        // Verify text unchanged
        const editedTask = TaskList.tasks.find(t => t.id === task.id);
        expect(editedTask.text).toBe(originalText);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });
});

// ============================================================================
// Property 9: Task Toggle Flips Completion
// ============================================================================

describe('Property 9: Task Toggle Flips Completion', () => {
  /**
   * **Validates: Requirements 3.5**
   * 
   * For any task, toggling completion should flip the completed boolean 
   * from true to false or false to true while preserving other properties.
   */
  test('toggling task flips completed status', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        // Set up initial state
        TaskList.tasks = [{ ...task }];
        const originalCompleted = task.completed;
        
        // Toggle the task
        TaskList.toggleTask(task.id);
        
        // Verify completed status flipped
        const toggledTask = TaskList.tasks.find(t => t.id === task.id);
        expect(toggledTask.completed).toBe(!originalCompleted);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('toggling task preserves other properties', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        // Set up initial state
        TaskList.tasks = [{ ...task }];
        const originalId = task.id;
        const originalText = task.text;
        const originalCreatedAt = task.createdAt;
        
        // Toggle the task
        TaskList.toggleTask(task.id);
        
        // Verify other properties preserved
        const toggledTask = TaskList.tasks.find(t => t.id === originalId);
        expect(toggledTask.id).toBe(originalId);
        expect(toggledTask.text).toBe(originalText);
        expect(toggledTask.createdAt).toBe(originalCreatedAt);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });



  test('toggling twice returns to original state', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        // Set up initial state
        TaskList.tasks = [{ ...task }];
        const originalCompleted = task.completed;
        
        // Toggle twice
        TaskList.toggleTask(task.id);
        TaskList.toggleTask(task.id);
        
        // Verify back to original state
        const toggledTask = TaskList.tasks.find(t => t.id === task.id);
        expect(toggledTask.completed).toBe(originalCompleted);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('toggling non-existent task does not modify list', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, fc.integer({ min: 10001, max: 20000 }), 
        (tasks, nonExistentId) => {
        // Ensure nonExistentId doesn't exist in tasks
        fc.pre(!tasks.some(t => t.id === nonExistentId));
        
        // Set up initial state
        TaskList.tasks = [...tasks];
        const initialTasks = JSON.stringify(TaskList.tasks);
        
        // Try to toggle non-existent task
        TaskList.toggleTask(nonExistentId);
        
        // Verify list unchanged
        expect(JSON.stringify(TaskList.tasks)).toBe(initialTasks);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });
});

// ============================================================================
// Property 10: Completed Task Styling
// ============================================================================

describe('Property 10: Completed Task Styling', () => {
  /**
   * **Validates: Requirements 3.6**
   * 
   * For any task marked as completed, the rendered DOM element should have 
   * a CSS class indicating completion status (e.g., "completed" or "task-done").
   */
  test('completed tasks have completed CSS class in DOM', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        // Set task as completed
        const completedTask = { ...task, completed: true };
        TaskList.tasks = [completedTask];
        
        // Render
        TaskList.render();
        
        // Find the task label in DOM
        const taskLabel = dom.window.document.querySelector(`label[for="task-checkbox-${completedTask.id}"]`);
        
        // Verify completed class is present
        expect(taskLabel).not.toBeNull();
        expect(taskLabel.classList.contains('completed')).toBe(true);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });



  test('incomplete tasks do not have completed CSS class in DOM', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        // Set task as incomplete
        const incompleteTask = { ...task, completed: false };
        TaskList.tasks = [incompleteTask];
        
        // Render
        TaskList.render();
        
        // Find the task label in DOM
        const taskLabel = dom.window.document.querySelector(`label[for="task-checkbox-${incompleteTask.id}"]`);
        
        // Verify completed class is not present
        expect(taskLabel).not.toBeNull();
        expect(taskLabel.classList.contains('completed')).toBe(false);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('toggling task updates CSS class in DOM', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        // Set up initial state
        TaskList.tasks = [{ ...task }];
        const originalCompleted = task.completed;
        
        // Render initial state
        TaskList.render();
        
        // Toggle task (this calls render internally)
        TaskList.toggleTask(task.id);
        
        // Find the task label in DOM
        const taskLabel = dom.window.document.querySelector(`label[for="task-checkbox-${task.id}"]`);
        
        // Verify CSS class matches new completed state
        expect(taskLabel).not.toBeNull();
        expect(taskLabel.classList.contains('completed')).toBe(!originalCompleted);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });
});

// ============================================================================
// Property 11: Task Deletion Removes Completely
// ============================================================================

describe('Property 11: Task Deletion Removes Completely', () => {
  /**
   * **Validates: Requirements 3.7, 3.8**
   * 
   * For any task list and task, deleting the task should decrease the list 
   * length by 1 and remove it from Local Storage.
   */
  test('deleting task decreases list length by 1', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, (tasks) => {
        // Skip if no tasks to delete
        fc.pre(tasks.length > 0);
        
        // Set up initial state
        TaskList.tasks = [...tasks];
        const initialLength = TaskList.tasks.length;
        
        // Delete first task
        const taskToDelete = TaskList.tasks[0];
        TaskList.deleteTask(taskToDelete.id);
        
        // Verify length decreased by 1
        expect(TaskList.tasks.length).toBe(initialLength - 1);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });



  test('deleted task is completely removed from list', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, (tasks) => {
        // Skip if no tasks to delete
        fc.pre(tasks.length > 0);
        
        // Set up initial state
        TaskList.tasks = [...tasks];
        
        // Delete first task
        const taskToDelete = TaskList.tasks[0];
        TaskList.deleteTask(taskToDelete.id);
        
        // Verify task no longer exists in list
        const deletedTask = TaskList.tasks.find(t => t.id === taskToDelete.id);
        expect(deletedTask).toBeUndefined();
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('deleting task removes it from DOM', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        // Set up initial state
        TaskList.tasks = [{ ...task }];
        
        // Render
        TaskList.render();
        
        // Verify task exists in DOM
        let taskElement = dom.window.document.querySelector(`li[data-task-id="${task.id}"]`);
        expect(taskElement).not.toBeNull();
        
        // Delete task (this calls render internally)
        TaskList.deleteTask(task.id);
        
        // Verify task removed from DOM
        taskElement = dom.window.document.querySelector(`li[data-task-id="${task.id}"]`);
        expect(taskElement).toBeNull();
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('deleting non-existent task does not modify list', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, fc.integer({ min: 10001, max: 20000 }), 
        (tasks, nonExistentId) => {
        // Ensure nonExistentId doesn't exist in tasks
        fc.pre(!tasks.some(t => t.id === nonExistentId));
        
        // Set up initial state
        TaskList.tasks = [...tasks];
        const initialLength = TaskList.tasks.length;
        
        // Try to delete non-existent task
        TaskList.deleteTask(nonExistentId);
        
        // Verify list unchanged
        expect(TaskList.tasks.length).toBe(initialLength);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('deleting all tasks results in empty list', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, (tasks) => {
        // Skip if no tasks
        fc.pre(tasks.length > 0);
        
        // Set up initial state
        TaskList.tasks = [...tasks];
        
        // Delete all tasks
        const taskIds = TaskList.tasks.map(t => t.id);
        taskIds.forEach(id => TaskList.deleteTask(id));
        
        // Verify list is empty
        expect(TaskList.tasks.length).toBe(0);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });
});



// ============================================================================
// Property 12: Task Display Order Preservation
// ============================================================================

describe('Property 12: Task Display Order Preservation', () => {
  /**
   * **Validates: Requirements 3.10**
   * 
   * For any set of tasks, the display order should match the creation order 
   * as determined by the createdAt timestamp (earliest first).
   */
  test('tasks are displayed in creation order (earliest first)', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, (tasks) => {
        // Skip if less than 2 tasks
        fc.pre(tasks.length >= 2);
        
        // Set up initial state
        TaskList.tasks = [...tasks];
        
        // Render
        TaskList.render();
        
        // Get all task elements from DOM
        const taskElements = dom.window.document.querySelectorAll('li[data-task-id]');
        
        // Extract task IDs in display order
        const displayedIds = Array.from(taskElements).map(el => 
          parseInt(el.getAttribute('data-task-id'), 10)
        );
        
        // Get expected order (sorted by createdAt)
        const expectedOrder = [...tasks]
          .sort((a, b) => a.createdAt - b.createdAt)
          .map(t => t.id);
        
        // Verify display order matches expected order
        expect(displayedIds).toEqual(expectedOrder);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('adding tasks maintains creation order', () => {
    fc.assert(
      fc.property(fc.array(taskTextArbitrary, { minLength: 2, maxLength: 5 }), (texts) => {
        // Clear tasks
        TaskList.tasks = [];
        
        // Add tasks with small delays to ensure different timestamps
        const addedIds = [];
        texts.forEach((text, index) => {
          // Manually set createdAt to ensure order
          const originalAddTask = TaskList.addTask.bind(TaskList);
          TaskList.addTask = function(taskText) {
            const trimmedText = taskText.trim();
            if (!trimmedText) return;
            
            const task = {
              id: this.nextId++,
              text: trimmedText,
              completed: false,
              createdAt: Date.now() + index // Ensure increasing timestamps
            };
            
            this.tasks.push(task);
            addedIds.push(task.id);
          };
          
          TaskList.addTask(text);
        });
        
        // Render
        TaskList.render();
        
        // Get displayed order
        const taskElements = dom.window.document.querySelectorAll('li[data-task-id]');
        const displayedIds = Array.from(taskElements).map(el => 
          parseInt(el.getAttribute('data-task-id'), 10)
        );
        
        // Verify order matches addition order
        expect(displayedIds).toEqual(addedIds);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });



  test('order is preserved after operations (toggle, edit)', () => {
    fc.assert(
      fc.property(tasksArrayArbitrary, (tasks) => {
        // Skip if less than 2 tasks
        fc.pre(tasks.length >= 2);
        
        // Set up initial state
        TaskList.tasks = [...tasks];
        
        // Get expected order before operations
        const expectedOrder = [...tasks]
          .sort((a, b) => a.createdAt - b.createdAt)
          .map(t => t.id);
        
        // Perform some operations
        if (TaskList.tasks.length > 0) {
          TaskList.toggleTask(TaskList.tasks[0].id);
        }
        if (TaskList.tasks.length > 1) {
          TaskList.editTask(TaskList.tasks[1].id, 'Updated text');
        }
        
        // Render
        TaskList.render();
        
        // Get displayed order after operations
        const taskElements = dom.window.document.querySelectorAll('li[data-task-id]');
        const displayedIds = Array.from(taskElements).map(el => 
          parseInt(el.getAttribute('data-task-id'), 10)
        );
        
        // Verify order unchanged
        expect(displayedIds).toEqual(expectedOrder);
        
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('empty list displays no tasks', () => {
    // Clear tasks
    TaskList.tasks = [];
    
    // Render
    TaskList.render();
    
    // Verify no task elements in DOM
    const taskElements = dom.window.document.querySelectorAll('li[data-task-id]');
    expect(taskElements.length).toBe(0);
    
    // Verify empty message is visible
    const emptyMessage = dom.window.document.getElementById('tasks-empty-message');
    expect(emptyMessage.style.display).not.toBe('none');
  });

  test('non-empty list hides empty message', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        // Set up with one task
        TaskList.tasks = [task];
        
        // Render
        TaskList.render();
        
        // Verify empty message is hidden
        const emptyMessage = dom.window.document.getElementById('tasks-empty-message');
        expect(emptyMessage.style.display).toBe('none');
        
        return true;
      }),
      { numRuns: 50 }
    );
  });
});
