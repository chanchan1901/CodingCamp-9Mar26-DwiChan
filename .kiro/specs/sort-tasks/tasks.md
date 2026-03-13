# Implementation Plan: Sort Tasks

## Overview

This plan implements sorting capabilities for the Task List widget with three sort criteria (creation date, status, alphabetical), sort order toggle (ascending/descending), and persistent preferences via Local Storage. The implementation extends the existing TaskList module with minimal changes to maintain compatibility with all existing task operations.

## Tasks

- [x] 1. Add sort preference storage key to StorageManager
  - Add 'productivity-dashboard-sort-preference' to StorageManager.KEYS object
  - _Requirements: 5.1_

- [x] 2. Add sort control HTML to index.html
  - Insert sort controls container above the task form
  - Add dropdown with options: "Date Created", "Status", "A-Z"
  - Add sort order toggle button with upward arrow icon
  - Include appropriate ARIA labels for accessibility
  - _Requirements: 7.1, 7.2, 7.3, 7.5_

- [x] 3. Add CSS styles for sort controls
  - Style .task-sort-controls container
  - Style .task-sort-select dropdown
  - Style .btn-sort-order button
  - Ensure visual consistency with existing UI
  - _Requirements: 7.1, 7.2_

- [x] 4. Implement core sort functionality in TaskList
  - [x] 4.1 Add sortCriteria and sortOrder properties to TaskList
    - Initialize sortCriteria to 'createdAt'
    - Initialize sortOrder to 'asc'
    - Add sortSelect and sortOrderBtn to elements object
    - _Requirements: 1.4, 5.3_
  
  - [x] 4.2 Implement sortTasks() method
    - Create shallow copy of tasks array
    - Implement sort by createdAt (numeric comparison)
    - Implement sort by status (boolean to number conversion)
    - Implement sort by alphabetical (case-insensitive localeCompare)
    - Apply ascending or descending order based on sortOrder
    - Return sorted array without mutating original
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4, 10.1, 10.2_
  
  - [ ]* 4.3 Write property test for sortTasks()
    - **Property 2: Sort Completeness**
    - **Validates: Requirements 10.2**
    - **Property 3: Sort Order Correctness (Ascending)**
    - **Validates: Requirements 1.1, 2.1, 3.1**
    - **Property 4: Sort Order Correctness (Descending)**
    - **Validates: Requirements 1.1, 2.1, 3.1**
    - **Property 11: Non-Destructive Sort**
    - **Validates: Requirements 10.1**
  
  - [ ]* 4.4 Write unit tests for sortTasks()
    - Test empty array returns empty array
    - Test sort by createdAt ascending and descending
    - Test sort by status ascending and descending
    - Test sort by alphabetical ascending and descending
    - Test case-insensitive alphabetical sort
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4_

- [x] 5. Implement sort preference persistence
  - [x] 5.1 Implement loadSortPreference() method
    - Load preference from Local Storage using StorageManager
    - Validate criteria is one of: 'createdAt', 'status', 'alphabetical'
    - Validate order is one of: 'asc', 'desc'
    - Return default {criteria: 'createdAt', order: 'asc'} if invalid or missing
    - Update sortCriteria and sortOrder properties
    - Handle storage errors gracefully
    - _Requirements: 5.2, 5.3, 5.4, 11.2_
  
  - [x] 5.2 Implement saveSortPreference() method
    - Create preference object with current criteria and order
    - Save to Local Storage using StorageManager
    - Return boolean indicating success
    - Log errors to console on failure
    - _Requirements: 5.1, 11.1_
  
  - [ ]* 5.3 Write property test for preference persistence
    - **Property 5: Preference Persistence Round Trip**
    - **Validates: Requirements 5.1, 5.2**
    - **Property 6: Invalid Preference Defaults**
    - **Validates: Requirements 5.3, 5.4**
  
  - [ ]* 5.4 Write unit tests for preference methods
    - Test loadSortPreference with no saved data
    - Test loadSortPreference with valid saved data
    - Test loadSortPreference with invalid criteria
    - Test loadSortPreference with invalid order
    - Test saveSortPreference success and failure cases
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 6. Implement sort control UI and interactions
  - [x] 6.1 Implement initSortControls() method
    - Select sortSelect and sortOrderBtn DOM elements
    - Attach change event listener to dropdown
    - Attach click event listener to order toggle button
    - Set initial UI state from current sort properties
    - Handle missing elements gracefully with warning
    - _Requirements: 7.4, 12.1_
  
  - [x] 6.2 Implement updateSortCriteria() method
    - Update sortCriteria and sortOrder properties
    - Call saveSortPreference()
    - Update dropdown value to reflect criteria
    - Update button icon (↑ for asc, ↓ for desc)
    - Update button title attribute
    - Call render() to apply new sort
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 7.4_
  
  - [ ]* 6.3 Write unit tests for sort controls
    - Test initSortControls attaches event listeners
    - Test initSortControls sets initial UI state
    - Test updateSortCriteria updates state and UI
    - Test dropdown change triggers updateSortCriteria
    - Test button click toggles sort order
    - _Requirements: 4.1, 7.4_

- [x] 7. Integrate sorting with existing task operations
  - [x] 7.1 Modify render() method to use sortTasks()
    - Call sortTasks() to get sorted array
    - Iterate over sorted array instead of this.tasks
    - Maintain all existing rendering logic
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  
  - [x] 7.2 Update init() method to initialize sort functionality
    - Call loadSortPreference() during initialization
    - Call initSortControls() after DOM elements loaded
    - Ensure sort preference loaded before first render
    - _Requirements: 5.2, 7.4_
  
  - [ ]* 7.3 Write integration tests for sort with task operations
    - Test add task maintains sort order
    - Test edit task maintains sort order
    - Test toggle task completion maintains sort order
    - Test delete task maintains sort order
    - Test sort preference persists across page reload
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Add error handling and validation
  - [ ] 9.1 Add validation to updateSortCriteria()
    - Validate criteria parameter against whitelist
    - Validate order parameter against whitelist
    - Log error and reject invalid values
    - Maintain current state on validation failure
    - _Requirements: 11.1_
  
  - [ ] 9.2 Add graceful degradation for missing elements
    - Check for null elements before accessing
    - Log warnings for missing sort controls
    - Ensure core task functionality works without sort controls
    - _Requirements: 12.1, 12.2, 12.3_
  
  - [ ]* 9.3 Write unit tests for error handling
    - Test updateSortCriteria rejects invalid criteria
    - Test updateSortCriteria rejects invalid order
    - Test graceful handling of storage failures
    - Test graceful handling of missing DOM elements
    - _Requirements: 11.1, 11.2, 11.3, 12.1, 12.2_

- [ ] 10. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples and edge cases
- The implementation uses vanilla JavaScript with no external dependencies
- All sorting operations are non-destructive (create new arrays)
- Sort preferences persist across browser sessions via Local Storage
