# Design Document: Sort Tasks

## Overview

The Sort Tasks feature adds sorting capabilities to the existing Task List widget in the Productivity Dashboard. Users will be able to sort their tasks by multiple criteria: creation date (default), completion status, and alphabetically by task text. The feature integrates seamlessly with the existing task management system, maintaining all current functionality while adding a sort control UI and persistent sort preference storage.

The implementation follows the existing architecture patterns: vanilla JavaScript with no external dependencies, Local Storage for persistence, and component-based design. The sort functionality will be non-destructive, preserving the original createdAt timestamps while allowing users to view tasks in different orders. Sort preferences will persist across browser sessions.

Key design principles:
- Maintain existing task functionality (add, edit, delete, toggle completion)
- Provide intuitive sort controls with visual feedback
- Persist sort preference to Local Storage
- Ensure sub-100ms sort operation performance
- Support all existing task properties and behaviors

## Architecture

### System Architecture

The Sort Tasks feature extends the existing TaskList widget with minimal architectural changes:

```mermaid
graph TD
    A[Task List Widget] --> B[Sort Control UI]
    A --> C[Task Array]
    A --> D[Storage Manager]
    B --> E[Sort Dropdown]
    B --> F[Sort Order Toggle]
    C --> G[Sort Algorithm]
    G --> H[Render Engine]
    D --> I[Local Storage]
    I --> J[Sort Preference]
    I --> K[Task Data]
```

### Component Integration

The sort functionality integrates into the existing TaskList module:


```mermaid
sequenceDiagram
    participant User
    participant SortUI as Sort Control UI
    participant TaskList as Task List Widget
    participant Storage as Storage Manager
    participant DOM as DOM Renderer

    User->>SortUI: Select sort option
    SortUI->>TaskList: updateSortCriteria(criteria, order)
    TaskList->>TaskList: sortTasks()
    TaskList->>Storage: saveSortPreference()
    TaskList->>DOM: render()
    DOM-->>User: Display sorted tasks
```

### Data Flow

1. User selects sort criteria from dropdown (creation date, status, alphabetical)
2. User optionally toggles sort order (ascending/descending)
3. TaskList.updateSortCriteria() updates internal state
4. TaskList.sortTasks() applies sorting algorithm to tasks array
5. Sort preference saved to Local Storage
6. TaskList.render() displays sorted tasks
7. Sort preference loaded on initialization

## Components and Interfaces

### Extended TaskList Widget

The existing TaskList widget will be extended with sort functionality:

**New Properties:**
```javascript
TaskList = {
  // Existing properties...
  tasks: [],
  nextId: 1,
  elements: { /* ... */ },
  
  // New sort-related properties
  sortCriteria: 'createdAt',  // 'createdAt' | 'status' | 'alphabetical'
  sortOrder: 'asc',           // 'asc' | 'desc'
}
```

**New Methods:**
```javascript
TaskList = {
  // Existing methods...
  init() -> void
  addTask(text) -> void
  editTask(id, newText) -> void
  toggleTask(id) -> void
  deleteTask(id) -> void
  render() -> void
  loadTasks() -> void
  saveTasks() -> void
  
  // New sort-related methods
  updateSortCriteria(criteria, order) -> void
  sortTasks() -> Array<Task>
  loadSortPreference() -> void
  saveSortPreference() -> void
  initSortControls() -> void
}
```



### Sort Control UI Component

New UI elements will be added to the Task List widget:

**HTML Structure:**
```html
<div class="task-sort-controls">
  <label for="task-sort-select">Sort by:</label>
  <select id="task-sort-select" class="task-sort-select" aria-label="Sort tasks by">
    <option value="createdAt">Date Created</option>
    <option value="status">Status</option>
    <option value="alphabetical">A-Z</option>
  </select>
  <button 
    id="task-sort-order-btn" 
    class="btn-icon btn-sort-order" 
    aria-label="Toggle sort order"
    title="Toggle ascending/descending">
    ↑
  </button>
</div>
```

**DOM Element References:**
```javascript
elements: {
  // Existing elements...
  form: null,
  input: null,
  list: null,
  emptyMessage: null,
  
  // New sort control elements
  sortSelect: null,
  sortOrderBtn: null
}
```

## Data Models

### Extended Task Data Model

The existing task model remains unchanged:

```javascript
{
  id: number,           // Unique identifier (auto-increment)
  text: string,         // Task description (1-500 characters)
  completed: boolean,   // Completion status (default: false)
  createdAt: number     // Unix timestamp in milliseconds
}
```

### Sort Preference Data Model

New data model for persisting sort preferences:

```javascript
{
  criteria: string,     // 'createdAt' | 'status' | 'alphabetical'
  order: string         // 'asc' | 'desc'
}
```

**Storage Format:**
- Key: `"productivity-dashboard-sort-preference"`
- Value: JSON object with criteria and order
- Example: `{"criteria":"status","order":"desc"}`

**Validation Rules:**
- `criteria` must be one of: 'createdAt', 'status', 'alphabetical'
- `order` must be one of: 'asc', 'desc'
- Invalid values default to: `{criteria: 'createdAt', order: 'asc'}`



## Main Algorithm/Workflow

```mermaid
sequenceDiagram
    participant User
    participant UI as Sort Controls
    participant TL as TaskList
    participant Algo as Sort Algorithm
    participant Storage as Local Storage
    participant Render as DOM Renderer

    Note over TL: Initialization
    TL->>Storage: loadSortPreference()
    Storage-->>TL: {criteria, order}
    TL->>UI: Set dropdown & button state
    TL->>Algo: sortTasks()
    Algo-->>TL: Sorted tasks array
    TL->>Render: render()

    Note over User: User Changes Sort
    User->>UI: Select "Status"
    UI->>TL: updateSortCriteria('status', 'asc')
    TL->>Algo: sortTasks()
    Algo-->>TL: Sorted by status
    TL->>Storage: saveSortPreference()
    TL->>Render: render()

    Note over User: User Toggles Order
    User->>UI: Click sort order button
    UI->>TL: updateSortCriteria('status', 'desc')
    TL->>Algo: sortTasks()
    Algo-->>TL: Sorted descending
    TL->>Storage: saveSortPreference()
    TL->>Render: render()
```

## Core Interfaces/Types

### Sort Criteria Type

```javascript
/**
 * Sort criteria enumeration
 * @typedef {'createdAt' | 'status' | 'alphabetical'} SortCriteria
 */

/**
 * Sort order enumeration
 * @typedef {'asc' | 'desc'} SortOrder
 */

/**
 * Sort preference object
 * @typedef {Object} SortPreference
 * @property {SortCriteria} criteria - Sort criteria
 * @property {SortOrder} order - Sort order
 */
```

### Sort Function Interface

```javascript
/**
 * Sort tasks based on current criteria and order
 * @returns {Array<Task>} Sorted copy of tasks array
 */
function sortTasks() -> Array<Task>

/**
 * Update sort criteria and trigger re-sort
 * @param {SortCriteria} criteria - New sort criteria
 * @param {SortOrder} order - New sort order
 */
function updateSortCriteria(criteria, order) -> void

/**
 * Load sort preference from Local Storage
 * @returns {SortPreference} Loaded preference or default
 */
function loadSortPreference() -> SortPreference

/**
 * Save sort preference to Local Storage
 * @returns {boolean} Success status
 */
function saveSortPreference() -> boolean
```



## Key Functions with Formal Specifications

### Function 1: sortTasks()

```javascript
/**
 * Sort tasks based on current criteria and order
 * Creates a sorted copy without mutating original array
 * @returns {Array<Task>} Sorted copy of tasks array
 */
function sortTasks() {
  // Implementation in Algorithmic Pseudocode section
}
```

**Preconditions:**
- `this.tasks` is a valid array (may be empty)
- `this.sortCriteria` is one of: 'createdAt', 'status', 'alphabetical'
- `this.sortOrder` is one of: 'asc', 'desc'
- All tasks have required properties: id, text, completed, createdAt

**Postconditions:**
- Returns a new array (does not mutate original)
- Returned array has same length as `this.tasks`
- Returned array contains same task objects (by reference)
- Tasks are ordered according to `sortCriteria` and `sortOrder`
- For 'createdAt': sorted by timestamp
- For 'status': completed tasks grouped (order depends on sortOrder)
- For 'alphabetical': sorted by text (case-insensitive)
- Stable sort: equal elements maintain relative order

**Loop Invariants:** N/A (uses built-in Array.sort)

### Function 2: updateSortCriteria()

```javascript
/**
 * Update sort criteria and order, then re-render
 * @param {SortCriteria} criteria - New sort criteria
 * @param {SortOrder} order - New sort order
 */
function updateSortCriteria(criteria, order) {
  // Implementation in Algorithmic Pseudocode section
}
```

**Preconditions:**
- `criteria` is one of: 'createdAt', 'status', 'alphabetical'
- `order` is one of: 'asc', 'desc'
- TaskList widget is initialized

**Postconditions:**
- `this.sortCriteria` equals `criteria`
- `this.sortOrder` equals `order`
- Sort preference saved to Local Storage
- UI controls updated to reflect new state
- Tasks re-rendered in new sort order
- Execution completes within 100ms

**Loop Invariants:** N/A (no loops)

### Function 3: loadSortPreference()

```javascript
/**
 * Load sort preference from Local Storage
 * @returns {SortPreference} Loaded preference or default
 */
function loadSortPreference() {
  // Implementation in Algorithmic Pseudocode section
}
```

**Preconditions:**
- StorageManager is available and initialized
- Local Storage may or may not contain saved preference

**Postconditions:**
- Returns valid SortPreference object
- If no saved preference: returns `{criteria: 'createdAt', order: 'asc'}`
- If invalid saved data: returns default and clears corrupted data
- `this.sortCriteria` and `this.sortOrder` updated with loaded values
- No side effects if loading fails

**Loop Invariants:** N/A (no loops)

### Function 4: saveSortPreference()

```javascript
/**
 * Save current sort preference to Local Storage
 * @returns {boolean} True if save succeeded, false otherwise
 */
function saveSortPreference() {
  // Implementation in Algorithmic Pseudocode section
}
```

**Preconditions:**
- `this.sortCriteria` is valid ('createdAt', 'status', or 'alphabetical')
- `this.sortOrder` is valid ('asc' or 'desc')
- StorageManager is available

**Postconditions:**
- If successful: preference saved to Local Storage under key 'productivity-dashboard-sort-preference'
- If successful: returns true
- If failed: logs error to console and returns false
- No state changes on failure

**Loop Invariants:** N/A (no loops)



### Function 5: initSortControls()

```javascript
/**
 * Initialize sort control UI elements and event listeners
 */
function initSortControls() {
  // Implementation in Algorithmic Pseudocode section
}
```

**Preconditions:**
- DOM is fully loaded
- Sort control elements exist in HTML
- TaskList widget is initialized

**Postconditions:**
- `this.elements.sortSelect` references dropdown element
- `this.elements.sortOrderBtn` references order toggle button
- Change event listener attached to dropdown
- Click event listener attached to order button
- UI controls reflect current sort state
- All event handlers properly bound to TaskList context

**Loop Invariants:** N/A (no loops)

## Algorithmic Pseudocode

### Main Sorting Algorithm

```javascript
ALGORITHM sortTasks()
INPUT: this.tasks (array of Task objects)
       this.sortCriteria (string: 'createdAt' | 'status' | 'alphabetical')
       this.sortOrder (string: 'asc' | 'desc')
OUTPUT: sortedTasks (array of Task objects)

BEGIN
  ASSERT this.tasks is array
  ASSERT this.sortCriteria in ['createdAt', 'status', 'alphabetical']
  ASSERT this.sortOrder in ['asc', 'desc']
  
  // Step 1: Create shallow copy to avoid mutation
  sortedTasks ← [...this.tasks]
  
  // Step 2: Apply sorting based on criteria
  IF this.sortCriteria = 'createdAt' THEN
    sortedTasks.sort((a, b) => {
      IF this.sortOrder = 'asc' THEN
        RETURN a.createdAt - b.createdAt
      ELSE
        RETURN b.createdAt - a.createdAt
      END IF
    })
  
  ELSE IF this.sortCriteria = 'status' THEN
    sortedTasks.sort((a, b) => {
      // Convert boolean to number: false=0 (incomplete), true=1 (complete)
      aValue ← a.completed ? 1 : 0
      bValue ← b.completed ? 1 : 0
      
      IF this.sortOrder = 'asc' THEN
        // Incomplete tasks first (0 < 1)
        RETURN aValue - bValue
      ELSE
        // Complete tasks first (1 > 0)
        RETURN bValue - aValue
      END IF
    })
  
  ELSE IF this.sortCriteria = 'alphabetical' THEN
    sortedTasks.sort((a, b) => {
      // Case-insensitive comparison
      aText ← a.text.toLowerCase()
      bText ← b.text.toLowerCase()
      
      IF this.sortOrder = 'asc' THEN
        RETURN aText.localeCompare(bText)
      ELSE
        RETURN bText.localeCompare(aText)
      END IF
    })
  END IF
  
  ASSERT sortedTasks.length = this.tasks.length
  ASSERT all elements in sortedTasks are from this.tasks
  
  RETURN sortedTasks
END
```

**Preconditions:**
- this.tasks is a valid array (may be empty)
- this.sortCriteria is one of: 'createdAt', 'status', 'alphabetical'
- this.sortOrder is one of: 'asc', 'desc'

**Postconditions:**
- Returns new array with same length as input
- Original array not mutated
- Tasks sorted according to criteria and order
- Stable sort maintains relative order for equal elements

**Loop Invariants:**
- Array.sort maintains array integrity throughout sorting
- All task objects remain valid and unchanged



### Update Sort Criteria Algorithm

```javascript
ALGORITHM updateSortCriteria(criteria, order)
INPUT: criteria (string: 'createdAt' | 'status' | 'alphabetical')
       order (string: 'asc' | 'desc')
OUTPUT: void (side effects: updates state, saves preference, re-renders)

BEGIN
  ASSERT criteria in ['createdAt', 'status', 'alphabetical']
  ASSERT order in ['asc', 'desc']
  
  // Step 1: Update internal state
  this.sortCriteria ← criteria
  this.sortOrder ← order
  
  // Step 2: Save preference to Local Storage
  success ← this.saveSortPreference()
  IF NOT success THEN
    console.error('Failed to save sort preference')
  END IF
  
  // Step 3: Update UI controls
  IF this.elements.sortSelect EXISTS THEN
    this.elements.sortSelect.value ← criteria
  END IF
  
  IF this.elements.sortOrderBtn EXISTS THEN
    IF order = 'asc' THEN
      this.elements.sortOrderBtn.textContent ← '↑'
      this.elements.sortOrderBtn.title ← 'Ascending (click for descending)'
    ELSE
      this.elements.sortOrderBtn.textContent ← '↓'
      this.elements.sortOrderBtn.title ← 'Descending (click for ascending)'
    END IF
  END IF
  
  // Step 4: Re-render with new sort order
  this.render()
  
  ASSERT this.sortCriteria = criteria
  ASSERT this.sortOrder = order
END
```

**Preconditions:**
- criteria is valid sort criteria string
- order is valid sort order string
- TaskList is initialized

**Postconditions:**
- Internal state updated
- Preference saved to storage
- UI controls reflect new state
- Tasks re-rendered in new order

**Loop Invariants:** N/A (no loops)

### Load Sort Preference Algorithm

```javascript
ALGORITHM loadSortPreference()
INPUT: none (reads from Local Storage)
OUTPUT: preference (SortPreference object)

BEGIN
  // Step 1: Define default preference
  defaultPreference ← {
    criteria: 'createdAt',
    order: 'asc'
  }
  
  // Step 2: Attempt to load from storage
  TRY
    stored ← StorageManager.load('productivity-dashboard-sort-preference')
    
    IF stored = null THEN
      RETURN defaultPreference
    END IF
    
    // Step 3: Validate loaded data
    IF stored.criteria NOT IN ['createdAt', 'status', 'alphabetical'] THEN
      console.warn('Invalid sort criteria in storage:', stored.criteria)
      RETURN defaultPreference
    END IF
    
    IF stored.order NOT IN ['asc', 'desc'] THEN
      console.warn('Invalid sort order in storage:', stored.order)
      RETURN defaultPreference
    END IF
    
    // Step 4: Update internal state
    this.sortCriteria ← stored.criteria
    this.sortOrder ← stored.order
    
    RETURN stored
    
  CATCH error
    console.error('Error loading sort preference:', error)
    RETURN defaultPreference
  END TRY
  
  ASSERT returned preference has valid criteria and order
END
```

**Preconditions:**
- StorageManager is available
- Local Storage may contain preference data

**Postconditions:**
- Returns valid SortPreference object
- Internal state updated with loaded or default values
- Invalid data handled gracefully

**Loop Invariants:** N/A (no loops)



### Save Sort Preference Algorithm

```javascript
ALGORITHM saveSortPreference()
INPUT: this.sortCriteria, this.sortOrder
OUTPUT: success (boolean)

BEGIN
  ASSERT this.sortCriteria in ['createdAt', 'status', 'alphabetical']
  ASSERT this.sortOrder in ['asc', 'desc']
  
  // Step 1: Create preference object
  preference ← {
    criteria: this.sortCriteria,
    order: this.sortOrder
  }
  
  // Step 2: Attempt to save to storage
  TRY
    success ← StorageManager.save('productivity-dashboard-sort-preference', preference)
    
    IF NOT success THEN
      console.error('StorageManager.save returned false')
      RETURN false
    END IF
    
    RETURN true
    
  CATCH error
    console.error('Error saving sort preference:', error)
    RETURN false
  END TRY
END
```

**Preconditions:**
- this.sortCriteria is valid
- this.sortOrder is valid
- StorageManager is available

**Postconditions:**
- If successful: preference saved to Local Storage
- Returns boolean indicating success
- Errors logged to console

**Loop Invariants:** N/A (no loops)

### Initialize Sort Controls Algorithm

```javascript
ALGORITHM initSortControls()
INPUT: none (accesses DOM and internal state)
OUTPUT: void (side effects: attaches event listeners, updates UI)

BEGIN
  // Step 1: Select DOM elements
  this.elements.sortSelect ← document.getElementById('task-sort-select')
  this.elements.sortOrderBtn ← document.getElementById('task-sort-order-btn')
  
  // Step 2: Attach dropdown change event listener
  IF this.elements.sortSelect EXISTS THEN
    this.elements.sortSelect.addEventListener('change', (event) => {
      newCriteria ← event.target.value
      currentOrder ← this.sortOrder
      this.updateSortCriteria(newCriteria, currentOrder)
    })
  END IF
  
  // Step 3: Attach order toggle button click event listener
  IF this.elements.sortOrderBtn EXISTS THEN
    this.elements.sortOrderBtn.addEventListener('click', () => {
      currentCriteria ← this.sortCriteria
      newOrder ← this.sortOrder = 'asc' ? 'desc' : 'asc'
      this.updateSortCriteria(currentCriteria, newOrder)
    })
  END IF
  
  // Step 4: Set initial UI state
  IF this.elements.sortSelect EXISTS THEN
    this.elements.sortSelect.value ← this.sortCriteria
  END IF
  
  IF this.elements.sortOrderBtn EXISTS THEN
    IF this.sortOrder = 'asc' THEN
      this.elements.sortOrderBtn.textContent ← '↑'
      this.elements.sortOrderBtn.title ← 'Ascending (click for descending)'
    ELSE
      this.elements.sortOrderBtn.textContent ← '↓'
      this.elements.sortOrderBtn.title ← 'Descending (click for ascending)'
    END IF
  END IF
  
  ASSERT event listeners attached
  ASSERT UI reflects current sort state
END
```

**Preconditions:**
- DOM is fully loaded
- Sort control elements exist in HTML
- this.sortCriteria and this.sortOrder are initialized

**Postconditions:**
- DOM element references stored
- Event listeners attached
- UI controls reflect current state

**Loop Invariants:** N/A (no loops)



### Modified Render Algorithm

```javascript
ALGORITHM render()
INPUT: this.tasks (array of Task objects)
OUTPUT: void (side effects: updates DOM)

BEGIN
  IF this.elements.list NOT EXISTS THEN
    RETURN
  END IF
  
  // Step 1: Clear existing content
  this.elements.list.innerHTML ← ''
  
  // Step 2: Sort tasks based on current criteria (NEW)
  sortedTasks ← this.sortTasks()
  
  // Step 3: Render each task (modified to use sortedTasks)
  FOR each task IN sortedTasks DO
    ASSERT task has properties: id, text, completed, createdAt
    
    // Create task item DOM elements
    li ← createElement('li')
    li.className ← 'task-item'
    li.setAttribute('data-task-id', task.id)
    
    // Create task content (checkbox + label)
    taskContent ← createElement('div')
    taskContent.className ← 'task-content'
    
    checkbox ← createElement('input')
    checkbox.type ← 'checkbox'
    checkbox.className ← 'task-checkbox'
    checkbox.id ← 'task-checkbox-' + task.id
    checkbox.checked ← task.completed
    checkbox.addEventListener('change', () => this.toggleTask(task.id))
    
    label ← createElement('label')
    label.className ← 'task-text'
    label.setAttribute('for', 'task-checkbox-' + task.id)
    label.textContent ← task.text
    
    IF task.completed THEN
      label.classList.add('completed')
    END IF
    
    taskContent.appendChild(checkbox)
    taskContent.appendChild(label)
    
    // Create task actions (edit + delete buttons)
    taskActions ← createElement('div')
    taskActions.className ← 'task-actions'
    
    editBtn ← createElement('button')
    editBtn.className ← 'btn-icon btn-edit'
    editBtn.textContent ← '✏️'
    editBtn.addEventListener('click', () => {
      newText ← prompt('Edit task:', task.text)
      IF newText ≠ null THEN
        this.editTask(task.id, newText)
      END IF
    })
    
    deleteBtn ← createElement('button')
    deleteBtn.className ← 'btn-icon btn-delete'
    deleteBtn.textContent ← '🗑️'
    deleteBtn.addEventListener('click', () => {
      IF confirm('Delete this task?') THEN
        this.deleteTask(task.id)
      END IF
    })
    
    taskActions.appendChild(editBtn)
    taskActions.appendChild(deleteBtn)
    
    // Assemble task item
    li.appendChild(taskContent)
    li.appendChild(taskActions)
    
    // Add to list
    this.elements.list.appendChild(li)
  END FOR
  
  // Step 4: Show/hide empty state message
  IF this.elements.emptyMessage EXISTS THEN
    IF this.tasks.length = 0 THEN
      this.elements.emptyMessage.style.display ← 'block'
    ELSE
      this.elements.emptyMessage.style.display ← 'none'
    END IF
  END IF
  
  ASSERT DOM updated with sorted tasks
END
```

**Preconditions:**
- this.tasks is valid array
- this.elements.list exists
- Sort criteria and order are valid

**Postconditions:**
- DOM updated with sorted tasks
- Each task rendered with proper structure
- Event listeners attached to all interactive elements
- Empty state message shown/hidden appropriately

**Loop Invariants:**
- All processed tasks have been correctly rendered
- DOM structure remains valid throughout iteration



## Example Usage

### Example 1: Basic Initialization

```javascript
// On page load, TaskList initializes with sort functionality
document.addEventListener('DOMContentLoaded', () => {
  TaskList.init();
  // Sort preference loaded from Local Storage
  // Default: sortCriteria='createdAt', sortOrder='asc'
  // Tasks rendered in creation order (oldest first)
});
```

### Example 2: User Selects Sort by Status

```javascript
// User selects "Status" from dropdown
const sortSelect = document.getElementById('task-sort-select');
sortSelect.value = 'status';
sortSelect.dispatchEvent(new Event('change'));

// Result:
// - TaskList.updateSortCriteria('status', 'asc') called
// - Incomplete tasks shown first, then completed tasks
// - Preference saved to Local Storage
// - UI updated
```

### Example 3: User Toggles Sort Order

```javascript
// User clicks sort order button (currently ascending)
const sortOrderBtn = document.getElementById('task-sort-order-btn');
sortOrderBtn.click();

// Result:
// - Sort order changes from 'asc' to 'desc'
// - If sorting by status: completed tasks now shown first
// - Button icon changes from ↑ to ↓
// - Preference saved to Local Storage
// - Tasks re-rendered
```

### Example 4: Alphabetical Sort

```javascript
// User selects "A-Z" from dropdown
TaskList.updateSortCriteria('alphabetical', 'asc');

// Result:
// - Tasks sorted alphabetically by text (case-insensitive)
// - "apple" comes before "Banana"
// - "Banana" comes before "cherry"
// - Preference persisted
```

### Example 5: Adding Task Maintains Sort

```javascript
// Current state: sorted by status (incomplete first)
TaskList.addTask('New urgent task');

// Result:
// - New task added with completed=false
// - Task saved to Local Storage
// - render() called
// - sortTasks() applies current sort (status, asc)
// - New task appears with other incomplete tasks
// - Sort order maintained
```

### Example 6: Completing Task Updates Position

```javascript
// Current state: sorted by status (incomplete first)
// User checks off task with id=5
TaskList.toggleTask(5);

// Result:
// - Task 5's completed property set to true
// - Tasks saved to Local Storage
// - render() called
// - sortTasks() applies current sort
// - Task 5 moves to completed section
// - Visual styling updated (strikethrough)
```



## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Sort Stability

For any two tasks with equal sort values, their relative order from the original array is preserved after sorting.

**Formal Statement:** ∀ tasks t1, t2 where sortValue(t1) = sortValue(t2) and originalIndex(t1) < originalIndex(t2), then sortedIndex(t1) < sortedIndex(t2)

**Validates: Requirements 9.1**

### Property 2: Sort Completeness

For any task array, the sorted result contains exactly the same tasks (by reference) as the input array.

**Formal Statement:** ∀ task t ∈ originalArray ⟺ t ∈ sortedArray, and |originalArray| = |sortedArray|

**Validates: Requirements 10.2**

### Property 3: Sort Order Correctness (Ascending)

For any adjacent tasks in an ascending sort, the first task's sort value is less than or equal to the second task's sort value.

**Formal Statement:** ∀ i ∈ [0, n-2], sortValue(sortedArray[i]) ≤ sortValue(sortedArray[i+1]) when sortOrder='asc'

**Validates: Requirements 1.1, 2.1, 3.1**

### Property 4: Sort Order Correctness (Descending)

For any adjacent tasks in a descending sort, the first task's sort value is greater than or equal to the second task's sort value.

**Formal Statement:** ∀ i ∈ [0, n-2], sortValue(sortedArray[i]) ≥ sortValue(sortedArray[i+1]) when sortOrder='desc'

**Validates: Requirements 1.1, 2.1, 3.1**

### Property 5: Preference Persistence Round Trip

For any valid sort preference, saving to Local Storage then loading should produce an equivalent preference object.

**Formal Statement:** ∀ preference p where valid(p), save(p) ⟹ load() = p

**Validates: Requirements 5.1, 5.2**

### Property 6: Invalid Preference Defaults

For any invalid or missing preference data, loading returns the default preference {criteria: 'createdAt', order: 'asc'}.

**Formal Statement:** ∀ stored data d where ¬valid(d), load(d) = {criteria: 'createdAt', order: 'asc'}

**Validates: Requirements 5.3, 5.4**

### Property 7: Sort Criteria Validation

For any sort criteria value, updateSortCriteria only accepts values in the set {'createdAt', 'status', 'alphabetical'}.

**Formal Statement:** ∀ criteria c, updateSortCriteria(c, order) succeeds ⟺ c ∈ {'createdAt', 'status', 'alphabetical'}

**Validates: Requirements 1.1, 2.1, 3.1**

### Property 8: Sort Order Validation

For any sort order value, updateSortCriteria only accepts values in the set {'asc', 'desc'}.

**Formal Statement:** ∀ order o, updateSortCriteria(criteria, o) succeeds ⟺ o ∈ {'asc', 'desc'}

**Validates: Requirements 4.1**

### Property 9: UI State Consistency

For any sort state, the UI controls (dropdown and button) reflect the current sortCriteria and sortOrder values.

**Formal Statement:** ∀ state s, updateSortCriteria(s.criteria, s.order) ⟹ (dropdown.value = s.criteria ∧ button.icon = iconFor(s.order))

**Validates: Requirements 4.2, 7.4**

### Property 10: Sort Performance

For any task array of size n ≤ 1000, sortTasks() completes in O(n log n) time and under 100ms wall-clock time.

**Formal Statement:** ∀ tasks array of size n ≤ 1000, executionTime(sortTasks()) < 100ms

**Validates: Requirements 8.1**

### Property 11: Non-Destructive Sort

For any task array, sortTasks() does not mutate the original array.

**Formal Statement:** ∀ tasks array t, let t' = clone(t), sortTasks() ⟹ t = t' (by deep equality)

**Validates: Requirements 10.1**

### Property 12: Status Sort Grouping

When sorting by status, all incomplete tasks (completed=false) appear before all completed tasks (completed=true) in ascending order, and vice versa in descending order.

**Formal Statement:** 
- When sortOrder='asc': ∀ i, j where i < j, sortedArray[i].completed = false ⟹ sortedArray[j].completed ∈ {false, true}
- When sortOrder='desc': ∀ i, j where i < j, sortedArray[i].completed = true ⟹ sortedArray[j].completed ∈ {false, true}

**Validates: Requirements 2.1**

### Property 13: Alphabetical Case Insensitivity

When sorting alphabetically, tasks are ordered case-insensitively (e.g., "apple" and "Apple" are equivalent).

**Formal Statement:** ∀ tasks t1, t2 where t1.text.toLowerCase() = t2.text.toLowerCase(), sortValue(t1) = sortValue(t2)

**Validates: Requirements 3.2**

### Property 14: Sort Preservation Across Operations

For any task operation (add, edit, delete, toggle), the current sort criteria and order are maintained and re-applied.

**Formal Statement:** ∀ operation op ∈ {add, edit, delete, toggle}, let s = currentSortState, op() ⟹ currentSortState = s

**Validates: Requirements 6.1, 6.2, 6.3, 6.4**



## Error Handling

### Error Scenario 1: Local Storage Unavailable

**Condition:** Local Storage is not available or quota exceeded when saving sort preference

**Response:** 
- Log error to console: "Failed to save sort preference to Local Storage"
- Continue operation without saving preference
- Sort functionality remains operational in current session
- Preference not persisted across sessions

**Recovery:** 
- On next page load, default sort preference used
- User can re-select preferred sort option
- No data loss for tasks themselves

### Error Scenario 2: Corrupted Sort Preference Data

**Condition:** Loaded sort preference contains invalid criteria or order values

**Response:**
- Log warning to console with invalid values
- Return default preference: {criteria: 'createdAt', order: 'asc'}
- Clear corrupted data from Local Storage
- Apply default sort to tasks

**Recovery:**
- User sees tasks in default sort order (creation date, ascending)
- User can select new sort preference
- New preference saves correctly

### Error Scenario 3: Missing Sort Control Elements

**Condition:** Sort control DOM elements not found during initialization

**Response:**
- Log warning to console: "Sort control elements not found"
- Skip event listener attachment for missing elements
- Core task functionality remains operational
- Sort functionality disabled gracefully

**Recovery:**
- Verify HTML includes sort control elements
- Refresh page after fixing HTML
- Sort controls initialize properly

### Error Scenario 4: Invalid Sort Criteria Passed

**Condition:** updateSortCriteria called with invalid criteria value

**Response:**
- Log error to console with invalid value
- Reject update operation (no state change)
- Maintain current sort state
- Do not save to Local Storage

**Recovery:**
- Current sort order maintained
- UI remains consistent
- Valid sort operations continue to work

### Error Scenario 5: Task Array Corruption

**Condition:** Task object missing required properties (id, text, completed, createdAt)

**Response:**
- Log error to console identifying corrupted task
- Skip corrupted task during sort operation
- Render valid tasks only
- Attempt to filter out corrupted tasks

**Recovery:**
- User sees valid tasks in sorted order
- Corrupted tasks not displayed
- User can add new tasks normally
- Consider clearing task storage if corruption persists



## Testing Strategy

### Unit Testing Approach

Unit tests will verify individual functions in isolation using Jest or similar framework.

**Key Test Cases:**

1. **sortTasks() Function**
   - Empty array returns empty array
   - Single task returns single-element array
   - Sort by createdAt ascending: oldest first
   - Sort by createdAt descending: newest first
   - Sort by status ascending: incomplete first
   - Sort by status descending: complete first
   - Sort by alphabetical ascending: A-Z order
   - Sort by alphabetical descending: Z-A order
   - Case-insensitive alphabetical sort
   - Stable sort maintains relative order

2. **updateSortCriteria() Function**
   - Updates sortCriteria property
   - Updates sortOrder property
   - Calls saveSortPreference()
   - Calls render()
   - Updates UI controls
   - Rejects invalid criteria
   - Rejects invalid order

3. **loadSortPreference() Function**
   - Returns default when no saved preference
   - Loads valid saved preference
   - Returns default for invalid criteria
   - Returns default for invalid order
   - Handles storage errors gracefully

4. **saveSortPreference() Function**
   - Saves valid preference to storage
   - Returns true on success
   - Returns false on failure
   - Logs errors appropriately

5. **initSortControls() Function**
   - Selects DOM elements correctly
   - Attaches event listeners
   - Sets initial UI state
   - Handles missing elements gracefully

### Property-Based Testing Approach

Property-based tests will verify correctness properties across randomly generated inputs using fast-check library.

**Property Test Library:** fast-check (JavaScript)

**Key Properties to Test:**

1. **Sort Completeness Property**
   - Generate: Random array of tasks
   - Property: sortTasks() returns array with same length and same tasks (by reference)
   - Validates: No tasks lost or duplicated

2. **Sort Order Property (Ascending)**
   - Generate: Random array of tasks, random valid criteria
   - Property: For all adjacent pairs, first ≤ second
   - Validates: Ascending sort correctness

3. **Sort Order Property (Descending)**
   - Generate: Random array of tasks, random valid criteria
   - Property: For all adjacent pairs, first ≥ second
   - Validates: Descending sort correctness

4. **Sort Stability Property**
   - Generate: Array with duplicate sort values
   - Property: Relative order preserved for equal elements
   - Validates: Stable sort behavior

5. **Non-Destructive Sort Property**
   - Generate: Random array of tasks
   - Property: Original array unchanged after sortTasks()
   - Validates: Immutability

6. **Preference Round Trip Property**
   - Generate: Random valid sort preference
   - Property: save(p) then load() equals p
   - Validates: Persistence correctness

7. **Invalid Preference Default Property**
   - Generate: Random invalid preference data
   - Property: load(invalid) returns default preference
   - Validates: Error handling

8. **Sort Preservation Property**
   - Generate: Random task array and operation
   - Property: Sort state unchanged after operation
   - Validates: State persistence

### Integration Testing Approach

Integration tests will verify interaction between sort functionality and existing task operations.

**Key Integration Tests:**

1. **Add Task with Active Sort**
   - Setup: Set sort to status ascending
   - Action: Add incomplete task
   - Verify: Task appears in incomplete section
   - Verify: Sort order maintained

2. **Toggle Task with Active Sort**
   - Setup: Set sort to status ascending
   - Action: Complete an incomplete task
   - Verify: Task moves to completed section
   - Verify: Other tasks remain in correct order

3. **Edit Task with Alphabetical Sort**
   - Setup: Set sort to alphabetical ascending
   - Action: Edit task text to change alphabetical position
   - Verify: Task moves to correct alphabetical position
   - Verify: Sort order maintained

4. **Delete Task with Active Sort**
   - Setup: Set sort to any criteria
   - Action: Delete a task
   - Verify: Task removed from display
   - Verify: Remaining tasks maintain sort order

5. **Load Tasks with Saved Preference**
   - Setup: Save sort preference to storage
   - Action: Reload page
   - Verify: Sort preference loaded correctly
   - Verify: Tasks displayed in saved sort order

6. **Change Sort Multiple Times**
   - Action: Change sort criteria 3 times
   - Verify: Each change applies correctly
   - Verify: UI updates each time
   - Verify: Final preference persisted



## Performance Considerations

### Time Complexity

**Sort Operation:**
- Best case: O(n log n) - JavaScript Array.sort() uses Timsort
- Average case: O(n log n)
- Worst case: O(n log n)
- For n=1000 tasks: ~10,000 comparisons maximum

**Comparison Functions:**
- createdAt: O(1) - numeric subtraction
- status: O(1) - boolean to number conversion
- alphabetical: O(m) where m is average string length - localeCompare()

**Overall Performance:**
- Target: < 100ms for arrays up to 1000 tasks
- Expected: < 10ms for typical arrays (10-50 tasks)
- Bottleneck: DOM rendering, not sorting algorithm

### Space Complexity

**Memory Usage:**
- Sorted array: O(n) - shallow copy of task references
- No additional data structures required
- Task objects not duplicated (references only)
- Minimal memory overhead

### Optimization Strategies

1. **Shallow Copy for Sort**
   - Use spread operator `[...this.tasks]` instead of deep clone
   - Task objects shared by reference between arrays
   - Reduces memory allocation and GC pressure

2. **Memoization Consideration**
   - Not implemented initially due to complexity
   - Could cache sorted results if performance issues arise
   - Invalidate cache on any task modification

3. **Lazy Sorting**
   - Sort only when rendering (current approach)
   - Avoid sorting on every state change
   - Single sort per render cycle

4. **Comparison Function Optimization**
   - Use simple numeric/boolean comparisons where possible
   - Avoid expensive operations in comparison functions
   - Pre-compute sort keys if needed (future optimization)

### Performance Benchmarks

**Target Metrics:**
- 10 tasks: < 1ms sort time
- 50 tasks: < 5ms sort time
- 100 tasks: < 10ms sort time
- 1000 tasks: < 100ms sort time

**Measurement Strategy:**
- Use `performance.now()` for timing
- Measure sort operation in isolation
- Measure full render cycle including sort
- Test on various devices and browsers



## Security Considerations

### Input Validation

**Sort Criteria Validation:**
- Only accept values from whitelist: 'createdAt', 'status', 'alphabetical'
- Reject any other values to prevent injection attacks
- Validate on both client-side and before storage

**Sort Order Validation:**
- Only accept values from whitelist: 'asc', 'desc'
- Reject any other values
- Validate before applying to sort logic

**Storage Data Validation:**
- Validate loaded preference structure
- Check for unexpected properties
- Sanitize before applying to application state

### XSS Prevention

**No Direct HTML Injection:**
- Sort controls use standard HTML elements (select, button)
- No user-provided content in sort UI
- Task text already sanitized by existing implementation

**Safe DOM Manipulation:**
- Use `textContent` instead of `innerHTML` for task text
- Existing implementation already follows this pattern
- Sort functionality doesn't introduce new XSS vectors

### Local Storage Security

**Data Isolation:**
- Sort preference stored under unique key
- No cross-origin access to Local Storage
- Data scoped to application domain

**No Sensitive Data:**
- Sort preference contains only UI state
- No user credentials or personal information
- Safe to store in Local Storage

**Storage Quota:**
- Sort preference is minimal (< 100 bytes)
- No risk of quota exhaustion
- Graceful handling if storage fails

### Client-Side Security

**No Server Communication:**
- All sorting happens client-side
- No network requests for sort operations
- No data transmitted to external servers

**Browser Compatibility:**
- Use standard JavaScript APIs only
- No eval() or Function() constructor
- No dynamic code execution



## Dependencies

### External Dependencies

**None** - The sort functionality maintains the zero-dependency philosophy of the Productivity Dashboard.

### Browser APIs

**Required APIs:**
- `Array.prototype.sort()` - Core sorting functionality
- `String.prototype.localeCompare()` - Alphabetical comparison
- `localStorage` - Preference persistence (optional, graceful degradation)
- `document.getElementById()` - DOM element selection
- `addEventListener()` - Event handling

**Browser Support:**
- Chrome 90+ ✓
- Firefox 88+ ✓
- Edge 90+ ✓
- Safari 14+ ✓

All required APIs are supported by target browsers.

### Internal Dependencies

**Existing Modules:**
- `StorageManager` - Used for preference persistence
  - `StorageManager.save()` - Save sort preference
  - `StorageManager.load()` - Load sort preference
  - `StorageManager.KEYS` - Extended with new key

**Existing Components:**
- `TaskList` - Extended with sort functionality
  - Existing methods remain unchanged
  - New methods added for sort operations
  - Render method modified to apply sorting

### CSS Dependencies

**New CSS Classes Required:**
```css
.task-sort-controls { /* Container for sort UI */ }
.task-sort-select { /* Dropdown styling */ }
.btn-sort-order { /* Sort order button styling */ }
```

**Existing CSS Classes Used:**
- `.btn-icon` - For sort order button
- `.task-item` - Task list items (unchanged)
- `.task-content` - Task content (unchanged)

### HTML Structure Dependencies

**New HTML Elements Required:**
- Sort control container div
- Sort criteria select dropdown
- Sort order toggle button

**Placement:**
- Insert before task input form
- Within `.tasks-container` element
- Above `.task-form` element

### Storage Schema

**New Storage Key:**
- Key: `'productivity-dashboard-sort-preference'`
- Added to `StorageManager.KEYS` object
- Format: `{criteria: string, order: string}`

**Existing Storage Keys (Unchanged):**
- `'productivity-dashboard-tasks'` - Task data
- `'productivity-dashboard-links'` - Link data
- `'productivity-dashboard-theme'` - Theme preference
- `'productivity-dashboard-timer-duration'` - Timer duration

