# Design Document: Productivity Dashboard

## Overview

The Productivity Dashboard is a client-side web application built with vanilla HTML, CSS, and JavaScript. It provides four core productivity widgets in a single interface: a time-based greeting display, a 25-minute focus timer, a to-do list manager, and a quick links organizer. All data persists locally using the browser's Local Storage API, requiring no backend infrastructure.

The application follows a component-based architecture where each widget operates independently with its own state management and DOM manipulation logic. A central storage module handles all Local Storage interactions, providing a consistent interface for data persistence across components.

Key design principles:
- Zero external dependencies - pure vanilla JavaScript
- Component isolation - each widget is self-contained
- Immediate persistence - all changes save automatically
- Progressive enhancement - graceful degradation if features unavailable
- Performance-first - sub-100ms interaction response times

## Architecture

### System Architecture

The application uses a modular architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                     index.html                          │
│                   (Structure Layer)                     │
└─────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  styles.css  │  │   app.js     │  │ Local Storage│
│ (Presentation│  │  (Behavior)  │  │   (Browser)  │
│    Layer)    │  │              │  │              │
└──────────────┘  └──────────────┘  └──────────────┘
                          │
        ┌─────────────────┼─────────────────┬─────────────┐
        │                 │                 │             │
        ▼                 ▼                 ▼             ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Greeting   │  │ Focus Timer  │  │  Task List   │  │ Quick Links  │
│   Widget     │  │   Widget     │  │   Widget     │  │   Widget     │
└──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
        │                 │                 │             │
        └─────────────────┴─────────────────┴─────────────┘
                          │
                          ▼
                ┌──────────────────┐
                │ Storage Manager  │
                │   (Persistence)  │
                └──────────────────┘
```

### Component Architecture

Each widget follows a consistent pattern:

1. **Initialization**: DOM element selection and event listener attachment
2. **State Management**: Internal state tracking for widget-specific data
3. **Rendering**: DOM updates based on state changes
4. **Persistence**: Automatic saving through the Storage Manager

The Storage Manager provides a unified interface for all Local Storage operations, handling serialization, error handling, and storage availability checks.

### File Structure

```
productivity-dashboard/
├── index.html              # Main HTML structure
├── css/
│   └── styles.css         # All styling rules
└── js/
    └── app.js             # All JavaScript logic
```

## HTML Structure

### Document Structure

The application uses a single `index.html` file with semantic HTML5 elements organized in a clear hierarchy. All four widgets (greeting, focus timer, to-do list, and quick links) are contained within a main dashboard container.

### Complete HTML Layout

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Productivity Dashboard</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <!-- Main Dashboard Container -->
  <main class="dashboard" id="dashboard">
    
    <!-- Header Section: Greeting Widget -->
    <header class="greeting-section" id="greeting-section">
      <div class="greeting-container">
        <h1 class="greeting-message" id="greeting-message">Good Morning</h1>
        <p class="current-time" id="current-time">12:00 PM</p>
        <p class="current-date" id="current-date">Monday, January 1, 2024</p>
      </div>
    </header>

    <!-- Widgets Grid Container -->
    <div class="widgets-grid">
      
      <!-- Focus Timer Widget -->
      <section class="widget timer-widget" id="timer-widget">
        <h2 class="widget-title">Focus Timer</h2>
        <div class="timer-container">
          <div class="timer-display" id="timer-display">25:00</div>
          <div class="timer-controls">
            <button 
              class="btn btn-primary" 
              id="timer-start-btn" 
              aria-label="Start timer">
              Start
            </button>
            <button 
              class="btn btn-secondary" 
              id="timer-stop-btn" 
              aria-label="Stop timer" 
              disabled>
              Stop
            </button>
            <button 
              class="btn btn-secondary" 
              id="timer-reset-btn" 
              aria-label="Reset timer">
              Reset
            </button>
          </div>
        </div>
      </section>

      <!-- To-Do List Widget -->
      <section class="widget tasks-widget" id="tasks-widget">
        <h2 class="widget-title">To-Do List</h2>
        <div class="tasks-container">
          <!-- Task Input Form -->
          <form class="task-form" id="task-form">
            <div class="input-group">
              <input 
                type="text" 
                class="task-input" 
                id="task-input" 
                placeholder="Add a new task..." 
                maxlength="500"
                aria-label="New task description"
                autocomplete="off">
              <button 
                type="submit" 
                class="btn btn-add" 
                aria-label="Add task">
                Add
              </button>
            </div>
          </form>
          
          <!-- Task List -->
          <ul class="task-list" id="task-list" role="list">
            <!-- Tasks will be dynamically inserted here -->
            <!-- Example task structure:
            <li class="task-item" data-task-id="1">
              <div class="task-content">
                <input 
                  type="checkbox" 
                  class="task-checkbox" 
                  id="task-checkbox-1"
                  aria-label="Mark task as complete">
                <label class="task-text" for="task-checkbox-1">
                  Example task text
                </label>
              </div>
              <div class="task-actions">
                <button 
                  class="btn-icon btn-edit" 
                  aria-label="Edit task">
                  ✏️
                </button>
                <button 
                  class="btn-icon btn-delete" 
                  aria-label="Delete task">
                  🗑️
                </button>
              </div>
            </li>
            -->
          </ul>
          
          <!-- Empty State Message -->
          <p class="empty-message" id="tasks-empty-message">
            No tasks yet. Add one to get started!
          </p>
        </div>
      </section>

      <!-- Quick Links Widget -->
      <section class="widget links-widget" id="links-widget">
        <h2 class="widget-title">Quick Links</h2>
        <div class="links-container">
          <!-- Link Input Form -->
          <form class="link-form" id="link-form">
            <div class="input-group-vertical">
              <input 
                type="text" 
                class="link-name-input" 
                id="link-name-input" 
                placeholder="Link name..." 
                maxlength="100"
                aria-label="Link name"
                autocomplete="off">
              <input 
                type="text" 
                class="link-url-input" 
                id="link-url-input" 
                placeholder="URL (e.g., github.com)..." 
                aria-label="Link URL"
                autocomplete="off">
              <button 
                type="submit" 
                class="btn btn-add" 
                aria-label="Add link">
                Add Link
              </button>
            </div>
          </form>
          
          <!-- Links List -->
          <ul class="links-list" id="links-list" role="list">
            <!-- Links will be dynamically inserted here -->
            <!-- Example link structure:
            <li class="link-item" data-link-id="1">
              <a 
                href="https://github.com" 
                class="link-anchor" 
                target="_blank" 
                rel="noopener noreferrer">
                <span class="link-name">GitHub</span>
                <span class="link-url">github.com</span>
              </a>
              <button 
                class="btn-icon btn-delete" 
                aria-label="Delete link">
                🗑️
              </button>
            </li>
            -->
          </ul>
          
          <!-- Empty State Message -->
          <p class="empty-message" id="links-empty-message">
            No links yet. Add your favorites!
          </p>
        </div>
      </section>

    </div> <!-- End widgets-grid -->

  </main> <!-- End dashboard -->

  <!-- JavaScript -->
  <script src="js/app.js"></script>
</body>
</html>
```

### Layout Strategy

The HTML structure uses a two-level layout system:

1. **Header Level**: The greeting widget spans the full width at the top
2. **Grid Level**: The three remaining widgets (timer, tasks, links) are arranged in a responsive grid

**CSS Grid Implementation:**
```css
.widgets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  padding: 1.5rem;
}
```

This creates a responsive layout that:
- Shows 3 columns on large screens (≥1024px)
- Shows 2 columns on medium screens (768px-1023px)
- Shows 1 column on small screens (<768px)

### Semantic HTML Elements

The structure follows HTML5 semantic best practices:

- `<main>`: Primary content container for the entire dashboard
- `<header>`: Greeting section at the top of the page
- `<section>`: Each widget is a distinct section with its own purpose
- `<form>`: Input forms for tasks and links with proper submission handling
- `<ul>` and `<li>`: Unordered lists for tasks and links (semantic list structure)
- `<button>`: All interactive controls use button elements
- `<label>`: Form labels associated with inputs via `for` attribute

### Element IDs and Classes Reference

**IDs** (unique elements for JavaScript selection):

| ID | Element | Purpose |
|---|---|---|
| `greeting-message` | `<h1>` | Displays time-based greeting text |
| `current-time` | `<p>` | Displays formatted current time |
| `current-date` | `<p>` | Displays formatted current date |
| `timer-display` | `<div>` | Shows countdown time (MM:SS) |
| `timer-start-btn` | `<button>` | Starts the focus timer |
| `timer-stop-btn` | `<button>` | Stops the focus timer |
| `timer-reset-btn` | `<button>` | Resets timer to 25:00 |
| `task-form` | `<form>` | Task input form |
| `task-input` | `<input>` | Text input for new tasks |
| `task-list` | `<ul>` | Container for task items |
| `tasks-empty-message` | `<p>` | Empty state message for tasks |
| `link-form` | `<form>` | Link input form |
| `link-name-input` | `<input>` | Text input for link name |
| `link-url-input` | `<input>` | Text input for link URL |
| `links-list` | `<ul>` | Container for link items |
| `links-empty-message` | `<p>` | Empty state message for links |

**Classes** (reusable styling and behavior):

| Class | Purpose |
|---|---|
| `dashboard` | Main container styling |
| `greeting-section` | Greeting widget container |
| `greeting-container` | Inner wrapper for greeting content |
| `greeting-message` | Greeting text styling |
| `current-time` | Time display styling |
| `current-date` | Date display styling |
| `widgets-grid` | CSS Grid container for widgets |
| `widget` | Base styling for all widgets |
| `timer-widget` | Specific styling for timer widget |
| `tasks-widget` | Specific styling for tasks widget |
| `links-widget` | Specific styling for links widget |
| `widget-title` | Widget heading styling |
| `timer-container` | Timer content wrapper |
| `timer-display` | Timer countdown display styling |
| `timer-controls` | Timer buttons container |
| `btn` | Base button styling |
| `btn-primary` | Primary action button (start timer) |
| `btn-secondary` | Secondary action buttons (stop, reset) |
| `btn-add` | Add button for forms |
| `btn-icon` | Icon-only buttons (edit, delete) |
| `btn-edit` | Edit button styling |
| `btn-delete` | Delete button styling |
| `task-form` | Task form styling |
| `link-form` | Link form styling |
| `input-group` | Horizontal input group (task input + button) |
| `input-group-vertical` | Vertical input group (link form) |
| `task-input` | Task input field styling |
| `link-name-input` | Link name input styling |
| `link-url-input` | Link URL input styling |
| `task-list` | Task list container styling |
| `task-item` | Individual task item styling |
| `task-content` | Task text and checkbox wrapper |
| `task-checkbox` | Task completion checkbox |
| `task-text` | Task description text |
| `task-actions` | Task action buttons container |
| `links-list` | Links list container styling |
| `link-item` | Individual link item styling |
| `link-anchor` | Link anchor element styling |
| `link-name` | Link display name styling |
| `link-url` | Link URL display styling |
| `empty-message` | Empty state message styling |

### Dynamic Content Structure

**Task Item Template** (generated by JavaScript):
```html
<li class="task-item" data-task-id="{id}">
  <div class="task-content">
    <input 
      type="checkbox" 
      class="task-checkbox" 
      id="task-checkbox-{id}"
      aria-label="Mark task as complete"
      {checked}>
    <label class="task-text" for="task-checkbox-{id}">
      {task.text}
    </label>
  </div>
  <div class="task-actions">
    <button 
      class="btn-icon btn-edit" 
      data-task-id="{id}"
      aria-label="Edit task">
      ✏️
    </button>
    <button 
      class="btn-icon btn-delete" 
      data-task-id="{id}"
      aria-label="Delete task">
      🗑️
    </button>
  </div>
</li>
```

**Link Item Template** (generated by JavaScript):
```html
<li class="link-item" data-link-id="{id}">
  <a 
    href="{link.url}" 
    class="link-anchor" 
    target="_blank" 
    rel="noopener noreferrer">
    <span class="link-name">{link.name}</span>
    <span class="link-url">{displayUrl}</span>
  </a>
  <button 
    class="btn-icon btn-delete" 
    data-link-id="{id}"
    aria-label="Delete link">
    🗑️
  </button>
</li>
```

### Form Handling

**Task Form Submission:**
```javascript
document.getElementById('task-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('task-input');
  const text = input.value.trim();
  if (text) {
    TaskList.addTask(text);
    input.value = '';
    input.focus();
  }
});
```

**Link Form Submission:**
```javascript
document.getElementById('link-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const nameInput = document.getElementById('link-name-input');
  const urlInput = document.getElementById('link-url-input');
  const name = nameInput.value.trim();
  const url = urlInput.value.trim();
  if (name && url) {
    QuickLinks.addLink(name, url);
    nameInput.value = '';
    urlInput.value = '';
    nameInput.focus();
  }
});
```

### Accessibility Features

The HTML structure includes comprehensive accessibility support:

1. **ARIA Labels**: All interactive elements have descriptive `aria-label` attributes
2. **Semantic HTML**: Proper use of headings, lists, forms, and buttons
3. **Form Labels**: Inputs associated with labels via `for` attribute
4. **Keyboard Navigation**: All interactive elements are keyboard accessible
5. **Focus Management**: Forms return focus to input after submission
6. **Role Attributes**: Lists use `role="list"` for screen reader compatibility
7. **Link Security**: External links use `rel="noopener noreferrer"`

### Button States

**Timer Buttons:**
- Start button: Enabled when timer is stopped, disabled when running
- Stop button: Disabled when timer is stopped, enabled when running
- Reset button: Always enabled

**Form Buttons:**
- Add buttons: Always enabled (validation happens on submit)

**Action Buttons:**
- Edit/Delete buttons: Always enabled when items exist

### Data Attributes

Dynamic elements use `data-*` attributes for JavaScript interaction:

- `data-task-id="{id}"`: Identifies specific task for edit/delete operations
- `data-link-id="{id}"`: Identifies specific link for delete operations

These attributes allow event delegation and efficient DOM querying without relying on element position or structure.

## Components and Interfaces

### 1. Storage Manager Module

The Storage Manager encapsulates all Local Storage interactions and provides a consistent API for data persistence.

**Interface:**
```javascript
StorageManager = {
  // Save data to Local Storage
  save(key, data) -> boolean
  
  // Load data from Local Storage
  load(key) -> object | null
  
  // Check if Local Storage is available
  isAvailable() -> boolean
  
  // Get storage keys
  KEYS: {
    TASKS: 'productivity-dashboard-tasks',
    LINKS: 'productivity-dashboard-links'
  }
}
```

**Responsibilities:**
- Serialize JavaScript objects to JSON strings
- Deserialize JSON strings to JavaScript objects
- Handle storage quota exceeded errors
- Detect Local Storage availability
- Provide consistent error handling

### 2. Greeting Widget

Displays current time, date, and time-based greeting message.

**Interface:**
```javascript
GreetingWidget = {
  // Initialize the widget
  init(containerElement) -> void
  
  // Update time and greeting display
  update() -> void
  
  // Start the update interval
  start() -> void
  
  // Stop the update interval
  stop() -> void
  
  // Get greeting based on hour
  getGreeting(hour) -> string
}
```

**State:**
- `updateInterval`: Timer ID for the 1-second update interval
- `containerElement`: Reference to DOM element

**Behavior:**
- Updates every 1000ms (1 second)
- Calculates greeting based on current hour
- Formats time in 12-hour format with AM/PM
- Formats date in readable format (e.g., "Monday, January 15, 2024")

### 3. Focus Timer Widget

Provides a 25-minute countdown timer for focused work sessions.

**Interface:**
```javascript
FocusTimer = {
  // Initialize the widget
  init(containerElement) -> void
  
  // Start the countdown
  start() -> void
  
  // Pause the countdown
  stop() -> void
  
  // Reset to 25 minutes
  reset() -> void
  
  // Update display
  updateDisplay() -> void
  
  // Handle timer completion
  onComplete() -> void
}
```

**State:**
- `duration`: Total duration in seconds (1500 for 25 minutes)
- `remaining`: Seconds remaining in current session
- `isRunning`: Boolean indicating if timer is active
- `intervalId`: Timer ID for the countdown interval
- `elements`: References to DOM elements (display, buttons)

**Behavior:**
- Counts down from 1500 seconds (25 minutes)
- Updates display every 1000ms when running
- Formats time as MM:SS
- Shows notification when countdown reaches zero
- Provides start, stop, and reset controls

### 4. Task List Widget

Manages a list of to-do items with create, edit, complete, and delete operations.

**Interface:**
```javascript
TaskList = {
  // Initialize the widget
  init(containerElement) -> void
  
  // Add a new task
  addTask(text) -> void
  
  // Edit existing task
  editTask(id, newText) -> void
  
  // Toggle task completion
  toggleTask(id) -> void
  
  // Delete a task
  deleteTask(id) -> void
  
  // Render all tasks
  render() -> void
  
  // Load tasks from storage
  loadTasks() -> void
  
  // Save tasks to storage
  saveTasks() -> void
}
```

**State:**
- `tasks`: Array of task objects
- `nextId`: Counter for generating unique task IDs
- `elements`: References to DOM elements (input, list container)

**Task Object Structure:**
```javascript
{
  id: number,           // Unique identifier
  text: string,         // Task description
  completed: boolean,   // Completion status
  createdAt: timestamp  // Creation timestamp
}
```

**Behavior:**
- Creates tasks from user input
- Persists tasks to Local Storage on every change
- Loads tasks on initialization
- Renders tasks in creation order
- Provides inline editing capability
- Applies visual styling to completed tasks

### 5. Quick Links Widget

Manages a collection of website shortcuts with add and delete operations.

**Interface:**
```javascript
QuickLinks = {
  // Initialize the widget
  init(containerElement) -> void
  
  // Add a new link
  addLink(name, url) -> void
  
  // Delete a link
  deleteLink(id) -> void
  
  // Normalize URL (add https:// if missing)
  normalizeUrl(url) -> string
  
  // Render all links
  render() -> void
  
  // Load links from storage
  loadLinks() -> void
  
  // Save links to storage
  saveLinks() -> void
}
```

**State:**
- `links`: Array of link objects
- `nextId`: Counter for generating unique link IDs
- `elements`: References to DOM elements (name input, URL input, list container)

**Link Object Structure:**
```javascript
{
  id: number,      // Unique identifier
  name: string,    // Display name
  url: string,     // Full URL with protocol
  createdAt: timestamp  // Creation timestamp
}
```

**Behavior:**
- Creates links from user input
- Normalizes URLs by prepending "https://" if no protocol present
- Opens links in new tabs (target="_blank")
- Persists links to Local Storage on every change
- Loads links on initialization
- Renders links in creation order

### 6. Application Controller

Coordinates widget initialization and handles global application concerns.

**Interface:**
```javascript
App = {
  // Initialize all widgets
  init() -> void
  
  // Check browser compatibility
  checkCompatibility() -> boolean
  
  // Display error messages
  showError(message) -> void
}
```

**Responsibilities:**
- Initialize all widgets on DOM ready
- Check for Local Storage availability
- Check for required browser features
- Display compatibility warnings if needed
- Handle global error conditions

## Data Models

### Task Data Model

```javascript
{
  id: number,           // Unique identifier (auto-increment)
  text: string,         // Task description (1-500 characters)
  completed: boolean,   // Completion status (default: false)
  createdAt: number     // Unix timestamp in milliseconds
}
```

**Storage Format:**
- Key: `"productivity-dashboard-tasks"`
- Value: JSON array of task objects
- Example: `[{"id":1,"text":"Review code","completed":false,"createdAt":1704067200000}]`

**Validation Rules:**
- `text` must be non-empty after trimming whitespace
- `text` maximum length: 500 characters
- `id` must be unique within the task list
- `completed` defaults to false for new tasks

### Link Data Model

```javascript
{
  id: number,        // Unique identifier (auto-increment)
  name: string,      // Display name (1-100 characters)
  url: string,       // Full URL with protocol
  createdAt: number  // Unix timestamp in milliseconds
}
```

**Storage Format:**
- Key: `"productivity-dashboard-links"`
- Value: JSON array of link objects
- Example: `[{"id":1,"name":"GitHub","url":"https://github.com","createdAt":1704067200000}]`

**Validation Rules:**
- `name` must be non-empty after trimming whitespace
- `name` maximum length: 100 characters
- `url` must be non-empty after trimming whitespace
- `url` automatically prepended with "https://" if no protocol present
- `id` must be unique within the link list

### Timer State Model

```javascript
{
  duration: 1500,      // Total duration in seconds (25 minutes)
  remaining: number,   // Seconds remaining (0-1500)
  isRunning: boolean   // Timer active status
}
```

**Note:** Timer state is not persisted to Local Storage. Each session starts fresh at 25 minutes.

### Greeting State Model

```javascript
{
  currentTime: Date,   // Current date/time object
  greeting: string     // Greeting message based on hour
}
```

**Note:** Greeting state is ephemeral and recalculated every second. No persistence required.


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Time Format Correctness

For any Date object, the time formatting function should produce a valid 12-hour format string with AM/PM indicator (e.g., "3:45 PM", "11:30 AM").

**Validates: Requirements 1.1**

### Property 2: Date Format Correctness

For any Date object, the date formatting function should produce a readable format string containing day of week, month, day, and year.

**Validates: Requirements 1.2**

### Property 3: Greeting Time Range Correctness

For any hour (0-23), the greeting function should return the correct greeting: "Good Morning" for 5-11, "Good Afternoon" for 12-16, "Good Evening" for 17-20, and "Good Night" for 21-4.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

### Property 4: Timer Format Correctness

For any number of seconds (0-1500), the timer formatting function should produce a valid MM:SS format string where MM is 00-25 and SS is 00-59.

**Validates: Requirements 2.7**

### Property 5: Timer State Transitions

For any timer state, applying start, stop, or reset operations should result in the correct state: start sets isRunning to true, stop sets isRunning to false, and reset returns remaining to 1500.

**Validates: Requirements 2.2, 2.3, 2.4**

### Property 6: Task Addition Increases Count

For any task list and valid (non-empty) task text, adding the task should increase the task list length by exactly 1.

**Validates: Requirements 3.1**

### Property 7: Task Persistence Round Trip

For any set of tasks, saving to Local Storage then loading should produce an equivalent set of tasks with all properties preserved (id, text, completed, createdAt).

**Validates: Requirements 3.2, 3.4, 3.9, 5.1, 5.3**

### Property 8: Task Edit Updates Text

For any task and new text string, editing the task should result in the task's text property being updated to the new value while preserving other properties.

**Validates: Requirements 3.3**

### Property 9: Task Toggle Flips Completion

For any task, toggling completion should flip the completed boolean from true to false or false to true while preserving other properties.

**Validates: Requirements 3.5**

### Property 10: Completed Task Styling

For any task marked as completed, the rendered DOM element should have a CSS class indicating completion status (e.g., "completed" or "task-done").

**Validates: Requirements 3.6**

### Property 11: Task Deletion Removes Completely

For any task list and task, deleting the task should decrease the list length by 1 and remove it from Local Storage.

**Validates: Requirements 3.7, 3.8**

### Property 12: Task Display Order Preservation

For any set of tasks, the display order should match the creation order as determined by the createdAt timestamp (earliest first).

**Validates: Requirements 3.10**

### Property 13: Link Addition Increases Count

For any link list and valid name and URL, adding the link should increase the link list length by exactly 1.

**Validates: Requirements 4.1**

### Property 14: Link Persistence Round Trip

For any set of links, saving to Local Storage then loading should produce an equivalent set of links with all properties preserved (id, name, url, createdAt).

**Validates: Requirements 4.2, 4.6, 5.2, 5.3**

### Property 15: Link Deletion Removes Completely

For any link list and link, deleting the link should decrease the list length by 1 and remove it from Local Storage.

**Validates: Requirements 4.4, 4.5**

### Property 16: Link Display Order Preservation

For any set of links, the display order should match the creation order as determined by the createdAt timestamp (earliest first).

**Validates: Requirements 4.7**

### Property 17: URL Normalization

For any URL string without a protocol (not starting with "http://" or "https://"), the normalized URL should start with "https://".

**Validates: Requirements 4.8**

### Property 18: Responsive Layout Integrity

For any screen width between 320 and 1920 pixels, all dashboard components should remain visible and functional without horizontal scrolling or overlapping elements.

**Validates: Requirements 9.7**

## Error Handling

### Local Storage Unavailability

**Scenario:** Local Storage is disabled, unavailable, or quota exceeded.

**Detection:**
- Check `window.localStorage` existence on initialization
- Wrap all storage operations in try-catch blocks
- Catch `QuotaExceededError` exceptions

**Response:**
- Display a prominent warning message to the user
- Allow the application to function with in-memory state only
- Warn that data will not persist across sessions
- Provide instructions for enabling Local Storage

**Implementation:**
```javascript
StorageManager.isAvailable = function() {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
};
```

### Browser Compatibility Issues

**Scenario:** Required browser features are unavailable.

**Detection:**
- Check for required APIs on initialization:
  - `window.localStorage`
  - `Date` object
  - `JSON.parse` and `JSON.stringify`
  - `querySelector` and `querySelectorAll`
  - `addEventListener`

**Response:**
- Display error message indicating browser incompatibility
- List minimum browser versions required
- Suggest upgrading to a modern browser
- Prevent application initialization if critical features missing

### Invalid Data in Local Storage

**Scenario:** Corrupted or invalid JSON data in Local Storage.

**Detection:**
- Wrap `JSON.parse()` calls in try-catch blocks
- Validate data structure after parsing
- Check for required properties on loaded objects

**Response:**
- Log error to console for debugging
- Clear corrupted data from Local Storage
- Initialize with empty arrays
- Continue normal operation with fresh state

**Implementation:**
```javascript
StorageManager.load = function(key) {
  try {
    const data = localStorage.getItem(key);
    if (!data) return null;
    const parsed = JSON.parse(data);
    // Validate structure
    if (!Array.isArray(parsed)) return null;
    return parsed;
  } catch (e) {
    console.error('Failed to load data:', e);
    localStorage.removeItem(key); // Clear corrupted data
    return null;
  }
};
```

### Empty or Invalid User Input

**Scenario:** User attempts to add empty tasks or links.

**Detection:**
- Validate input on form submission
- Trim whitespace and check for empty strings
- Check minimum/maximum length constraints

**Response:**
- Prevent submission of invalid data
- Provide visual feedback (e.g., red border on input)
- Display inline error message
- Keep focus on the input field

**Validation Rules:**
- Task text: 1-500 characters after trimming
- Link name: 1-100 characters after trimming
- Link URL: 1+ characters after trimming

### Timer Completion

**Scenario:** Focus timer countdown reaches zero.

**Detection:**
- Check if `remaining === 0` during countdown

**Response:**
- Stop the countdown interval
- Display completion notification (browser notification or modal)
- Play completion sound (optional, if user preference allows)
- Reset timer to ready state
- Update button states appropriately

## Testing Strategy

### Dual Testing Approach

The application will use both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests** focus on:
- Specific examples demonstrating correct behavior
- Edge cases (empty inputs, boundary values, timer at zero)
- Error conditions (storage unavailable, invalid data)
- Integration points between components
- DOM manipulation and event handling

**Property-Based Tests** focus on:
- Universal properties that hold for all inputs
- Data transformation correctness (formatting, normalization)
- State transition correctness (timer operations, task toggles)
- Persistence round-trip properties
- Ordering and sorting properties

This dual approach ensures both concrete correctness (unit tests) and general correctness across all possible inputs (property tests).

### Property-Based Testing Configuration

**Library Selection:**
- **JavaScript**: Use `fast-check` library for property-based testing
- Installation: `npm install --save-dev fast-check`
- Documentation: https://github.com/dubzzz/fast-check

**Test Configuration:**
- Minimum 100 iterations per property test
- Each property test must reference its design document property
- Tag format: `// Feature: productivity-dashboard, Property {number}: {property_text}`

**Example Property Test Structure:**
```javascript
// Feature: productivity-dashboard, Property 3: Greeting Time Range Correctness
test('greeting matches time range for any hour', () => {
  fc.assert(
    fc.property(fc.integer({min: 0, max: 23}), (hour) => {
      const greeting = getGreeting(hour);
      if (hour >= 5 && hour <= 11) {
        return greeting === 'Good Morning';
      } else if (hour >= 12 && hour <= 16) {
        return greeting === 'Good Afternoon';
      } else if (hour >= 17 && hour <= 20) {
        return greeting === 'Good Evening';
      } else {
        return greeting === 'Good Night';
      }
    }),
    { numRuns: 100 }
  );
});
```

### Unit Testing Strategy

**Test Framework:**
- Use a lightweight testing framework like Jest or Vitest
- Run tests in Node.js environment with jsdom for DOM simulation

**Coverage Areas:**

1. **Storage Manager**
   - Test save and load operations
   - Test error handling for unavailable storage
   - Test JSON serialization edge cases
   - Example: saving empty arrays, loading non-existent keys

2. **Greeting Widget**
   - Test time formatting with specific times
   - Test date formatting with specific dates
   - Test greeting logic at boundary hours (4 AM, 5 AM, 11 AM, 12 PM, etc.)
   - Example: hour 11 should return "Good Morning", hour 12 should return "Good Afternoon"

3. **Focus Timer**
   - Test initialization to 25 minutes (1500 seconds)
   - Test start, stop, reset operations
   - Test countdown reaching zero
   - Test time formatting at boundaries (0:00, 25:00, 0:59, 1:00)
   - Example: reset should always return to 1500 seconds

4. **Task List**
   - Test adding tasks with various text inputs
   - Test editing tasks
   - Test toggling completion
   - Test deleting tasks
   - Test empty input rejection
   - Test task ordering by creation time
   - Example: adding empty string should be rejected

5. **Quick Links**
   - Test adding links with various URLs
   - Test URL normalization (with and without protocol)
   - Test deleting links
   - Test empty input rejection
   - Test link ordering by creation time
   - Example: "google.com" should become "https://google.com"

6. **Integration Tests**
   - Test full workflow: add task → save → reload → verify task exists
   - Test full workflow: add link → save → reload → verify link exists
   - Test multiple operations in sequence
   - Test state consistency across operations

### Test Organization

```
tests/
├── unit/
│   ├── storage.test.js
│   ├── greeting.test.js
│   ├── timer.test.js
│   ├── tasks.test.js
│   └── links.test.js
├── property/
│   ├── formatting.property.test.js
│   ├── persistence.property.test.js
│   ├── state.property.test.js
│   └── ordering.property.test.js
└── integration/
    └── workflows.test.js
```

### Testing Best Practices

1. **Isolation**: Each test should be independent and not rely on other tests
2. **Setup/Teardown**: Clear Local Storage before each test
3. **Mocking**: Mock `localStorage` for consistent test behavior
4. **Assertions**: Use clear, descriptive assertion messages
5. **Coverage**: Aim for 90%+ code coverage
6. **Performance**: Keep test suite execution under 10 seconds

### Manual Testing Checklist

Some requirements require manual verification:

- [ ] Visual design consistency across components (Req 9.1)
- [ ] Whitespace and visual separation (Req 9.4)
- [ ] Consistent spacing and alignment (Req 9.6)
- [ ] Browser compatibility in Chrome 90+, Firefox 88+, Edge 90+, Safari 14+ (Req 8.1-8.4)
- [ ] UI responsiveness and performance (Req 6.1-6.4)
- [ ] Accessibility with screen readers
- [ ] Keyboard navigation
- [ ] Touch interactions on mobile devices

