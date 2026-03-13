# Implementation Plan: Productivity Dashboard

## Overview

This plan implements a lightweight productivity dashboard with four core widgets: time-based greeting, 25-minute focus timer, to-do list manager, and quick links organizer. The application uses vanilla HTML, CSS, and JavaScript with Local Storage for data persistence. Implementation follows a bottom-up approach, building foundational components first, then integrating them into the complete dashboard.

## Tasks

- [x] 1. Set up project structure and HTML foundation
  - Create directory structure: `css/` and `js/` folders
  - Create `index.html` with complete semantic HTML structure including all widgets
  - Create empty `css/styles.css` and `js/app.js` files
  - Link stylesheet and script in HTML
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [ ] 2. Implement Storage Manager module
  - [x] 2.1 Create StorageManager object with save, load, and isAvailable methods
    - Implement `save(key, data)` with JSON serialization and error handling
    - Implement `load(key)` with JSON parsing and validation
    - Implement `isAvailable()` to detect Local Storage support
    - Define storage keys: `KEYS.TASKS` and `KEYS.LINKS`
    - _Requirements: 5.3, 5.4, 5.5, 5.6_
  
  - [x] 2.2 Write property test for persistence round trip
    - **Property 7: Task Persistence Round Trip**
    - **Property 14: Link Persistence Round Trip**
    - **Validates: Requirements 3.2, 3.4, 3.9, 4.2, 4.6, 5.1, 5.2, 5.3**
  
  - [x] 2.3 Write unit tests for Storage Manager
    - Test save and load with valid data
    - Test error handling for unavailable storage
    - Test corrupted JSON data handling
    - Test loading non-existent keys
    - _Requirements: 5.3, 5.4_

- [ ] 3. Implement Greeting Widget
  - [x] 3.1 Create GreetingWidget object with time and date formatting
    - Implement `init()` to select DOM elements
    - Implement `getGreeting(hour)` with time-based logic (5-11 AM, 12-4 PM, 5-8 PM, 9 PM-4 AM)
    - Implement time formatting in 12-hour format with AM/PM
    - Implement date formatting (day of week, month, day, year)
    - Implement `update()` to refresh display
    - Implement `start()` with 1-second interval
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_
  
  - [x] 3.2 Write property tests for greeting and formatting
    - **Property 1: Time Format Correctness**
    - **Property 2: Date Format Correctness**
    - **Property 3: Greeting Time Range Correctness**
    - **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6**
  
  - [x] 3.3 Write unit tests for Greeting Widget
    - Test greeting at boundary hours (4 AM, 5 AM, 11 AM, 12 PM, 4 PM, 5 PM, 8 PM, 9 PM)
    - Test time formatting with specific times
    - Test date formatting with specific dates
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [ ] 4. Implement Focus Timer Widget
  - [x] 4.1 Create FocusTimer object with countdown logic
    - Implement `init()` to select DOM elements and attach event listeners
    - Implement `start()` to begin countdown with 1-second interval
    - Implement `stop()` to pause countdown
    - Implement `reset()` to return to 1500 seconds (25 minutes)
    - Implement `updateDisplay()` to format time as MM:SS
    - Implement `onComplete()` to handle timer reaching zero
    - Update button states (enable/disable) based on timer state
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_
  
  - [x] 4.2 Write property tests for timer operations
    - **Property 4: Timer Format Correctness**
    - **Property 5: Timer State Transitions**
    - **Validates: Requirements 2.2, 2.3, 2.4, 2.7**
  
  - [x] 4.3 Write unit tests for Focus Timer
    - Test initialization to 1500 seconds
    - Test start, stop, reset operations
    - Test time formatting at boundaries (0:00, 25:00, 0:59, 1:00)
    - Test countdown reaching zero
    - Test button state changes
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.7_

- [x] 5. Checkpoint - Verify greeting and timer functionality
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement Task List Widget
  - [x] 6.1 Create TaskList object with CRUD operations
    - Implement `init()` to select DOM elements and attach event listeners
    - Implement `addTask(text)` to create new task with validation
    - Implement `editTask(id, newText)` to update task text
    - Implement `toggleTask(id)` to flip completion status
    - Implement `deleteTask(id)` to remove task
    - Implement `render()` to generate task list HTML with proper structure
    - Implement `loadTasks()` to retrieve from Local Storage on initialization
    - Implement `saveTasks()` to persist after every change
    - Handle empty state message visibility
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10_
  
  - [x] 6.2 Write property tests for task operations
    - **Property 6: Task Addition Increases Count**
    - **Property 8: Task Edit Updates Text**
    - **Property 9: Task Toggle Flips Completion**
    - **Property 10: Completed Task Styling**
    - **Property 11: Task Deletion Removes Completely**
    - **Property 12: Task Display Order Preservation**
    - **Validates: Requirements 3.1, 3.3, 3.5, 3.6, 3.7, 3.8, 3.10**
  
  - [ ]* 6.3 Write unit tests for Task List
    - Test adding tasks with various text inputs
    - Test empty input rejection
    - Test editing tasks
    - Test toggling completion
    - Test deleting tasks
    - Test task ordering by creation time
    - Test completed task CSS class application
    - _Requirements: 3.1, 3.3, 3.5, 3.6, 3.7, 3.10_

- [ ] 7. Implement Quick Links Widget
  - [x] 7.1 Create QuickLinks object with link management
    - Implement `init()` to select DOM elements and attach event listeners
    - Implement `addLink(name, url)` to create new link with validation
    - Implement `normalizeUrl(url)` to prepend "https://" if no protocol
    - Implement `deleteLink(id)` to remove link
    - Implement `render()` to generate links list HTML with proper structure
    - Implement `loadLinks()` to retrieve from Local Storage on initialization
    - Implement `saveLinks()` to persist after every change
    - Handle empty state message visibility
    - Set link attributes: `target="_blank"` and `rel="noopener noreferrer"`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_
  
  - [x] 7.2 Write property tests for link operations
    - **Property 13: Link Addition Increases Count**
    - **Property 15: Link Deletion Removes Completely**
    - **Property 16: Link Display Order Preservation**
    - **Property 17: URL Normalization**
    - **Validates: Requirements 4.1, 4.4, 4.5, 4.7, 4.8**
  
  - [x] 7.3 Write unit tests for Quick Links
    - Test adding links with various URLs
    - Test URL normalization (with and without protocol)
    - Test empty input rejection
    - Test deleting links
    - Test link ordering by creation time
    - Test link attributes (target, rel)
    - _Requirements: 4.1, 4.3, 4.4, 4.7, 4.8_

- [~] 8. Checkpoint - Verify task list and quick links functionality
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement Application Controller
  - [~] 9.1 Create App object to coordinate initialization
    - Implement `init()` to initialize all widgets on DOM ready
    - Implement `checkCompatibility()` to verify browser features
    - Check for Local Storage availability and display warning if unavailable
    - Initialize widgets in order: StorageManager check, GreetingWidget, FocusTimer, TaskList, QuickLinks
    - _Requirements: 5.4, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_
  
  - [ ]* 9.2 Write integration tests for complete workflows
    - Test add task → save → reload → verify task exists
    - Test add link → save → reload → verify link exists
    - Test multiple operations in sequence
    - Test state consistency across operations
    - _Requirements: 3.2, 3.9, 4.2, 4.6, 5.1, 5.2, 5.3_

- [x] 10. Implement CSS styling
  - [x] 10.1 Create base styles and layout
    - Define CSS custom properties for color scheme
    - Implement responsive grid layout for widgets
    - Style main dashboard container and greeting section
    - Implement mobile-first responsive breakpoints (320px, 768px, 1024px)
    - _Requirements: 6.3, 9.1, 9.4, 9.6, 9.7_
  
  - [x] 10.2 Style individual widgets
    - Style Focus Timer widget (display, buttons, controls)
    - Style Task List widget (form, task items, checkboxes, action buttons)
    - Style Quick Links widget (form, link items, anchors)
    - Apply consistent spacing, padding, and margins
    - _Requirements: 9.1, 9.4, 9.6_
  
  - [x] 10.3 Implement interactive states and animations
    - Add hover states for all interactive elements
    - Add focus states for keyboard navigation
    - Add transition effects for smooth interactions
    - Style completed tasks with strikethrough and opacity
    - Ensure 60fps performance for animations
    - _Requirements: 6.2, 6.3, 9.5_
  
  - [x] 10.4 Ensure accessibility and readability
    - Set minimum font size to 14px for body text
    - Ensure sufficient color contrast (WCAG AA minimum)
    - Add visual feedback for button clicks (within 50ms)
    - Style empty state messages
    - _Requirements: 6.2, 9.2, 9.3_
  
  - [ ]* 10.5 Write property test for responsive layout
    - **Property 18: Responsive Layout Integrity**
    - **Validates: Requirements 9.7**

- [x] 11. Final integration and polish
  - [x] 11.1 Wire all components together
    - Ensure all event listeners are properly attached
    - Verify data flows correctly between components and storage
    - Test form submissions and input validation
    - Verify timer notifications display correctly
    - _Requirements: 6.4, 7.5_
  
  - [-] 11.2 Optimize performance
    - Verify total file size is under 100KB
    - Ensure initial render completes within 500ms
    - Verify button actions execute within 100ms
    - Test storage operations complete within 100ms
    - _Requirements: 5.1, 5.2, 6.1, 6.4, 6.5_
  
  - [ ]* 11.3 Verify browser compatibility
    - Test in Chrome 90+
    - Test in Firefox 88+
    - Test in Edge 90+
    - Test in Safari 14+
    - Verify all standard Web APIs work correctly
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [~] 12. Final checkpoint - Complete testing and verification
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at logical breakpoints
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The implementation uses vanilla JavaScript with no external dependencies (except testing libraries)
- All data persists to Local Storage with keys: `productivity-dashboard-tasks` and `productivity-dashboard-links`
- Focus on clean, maintainable code with clear separation of concerns
