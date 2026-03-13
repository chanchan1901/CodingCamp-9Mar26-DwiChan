# Implementation Plan: Customizable Pomodoro Time

## Overview

This implementation extends the existing FocusTimer widget to support customizable pomodoro durations. Users can select from preset durations (15, 25, 30, 45 minutes) or enter custom values (1-120 minutes). The selected duration persists across browser sessions using Local Storage. The implementation follows the existing component architecture and integrates seamlessly with the current timer functionality.

## Tasks

- [x] 1. Add timer duration storage key to StorageManager
  - Add TIMER_DURATION key to StorageManager.KEYS object
  - _Requirements: 4.1_

- [x] 2. Add settings UI elements to HTML
  - Add settings button to timer controls section
  - Add settings panel container with preset buttons (15, 25, 30, 45 min)
  - Add custom duration input field with Apply button
  - Include proper ARIA labels for accessibility
  - _Requirements: 1.1, 1.3, 1.4, 1.5, 9.1, 9.2_

- [x] 3. Implement duration persistence methods
  - [x] 3.1 Implement loadDuration() method
    - Load saved duration from Local Storage on initialization
    - Validate loaded value is between 60-7200 seconds
    - Fall back to 1500 seconds if invalid or missing
    - Update duration, remaining, and display
    - _Requirements: 4.2, 4.3, 4.4, 4.5_
  
  - [ ]* 3.2 Write property test for loadDuration()
    - **Property 11: Loaded Duration Validation**
    - **Validates: Requirements 4.3, 4.4**
  
  - [x] 3.3 Implement saveDuration() method
    - Save current duration to Local Storage
    - Handle storage errors gracefully with console logging
    - _Requirements: 4.1, 8.1, 8.2_
  
  - [ ]* 3.4 Write property test for duration persistence
    - **Property 1: Duration Persistence Round Trip**
    - **Validates: Requirements 4.1, 4.2**

- [x] 4. Implement settings panel toggle functionality
  - [x] 4.1 Add settingsVisible state property to FocusTimer
    - Initialize to false
    - _Requirements: 1.2_
  
  - [x] 4.2 Implement toggleSettings() method
    - Toggle settingsVisible state
    - Show/hide settings panel using hidden attribute
    - Attach click event to settings button
    - _Requirements: 1.2, 9.3_
  
  - [ ]* 4.3 Write property test for settings toggle
    - **Property 5: Settings Panel Toggle Idempotence**
    - **Validates: Requirement 1.2**

- [x] 5. Implement preset duration selection
  - [x] 5.1 Implement applyPreset(minutes) method
    - Stop timer if running
    - Convert minutes to seconds
    - Call updateDuration() with converted value
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  
  - [x] 5.2 Attach click event listeners to preset buttons
    - Add listeners for 15, 25, 30, 45 minute buttons
    - Call applyPreset() with appropriate value
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  
  - [ ]* 5.3 Write property test for preset buttons
    - **Property 7: Preset Button Correctness**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4**
  
  - [ ]* 5.4 Write property test for settings panel hiding
    - **Property 12: Preset Button Hides Settings**
    - **Validates: Requirement 2.6**

- [x] 6. Implement custom duration input validation
  - [x] 6.1 Implement validateCustomInput(minutes) method
    - Check for NaN, non-integer, and out-of-range values
    - Return true only for integers between 1-120
    - _Requirements: 3.2, 3.3, 3.4, 3.5_
  
  - [ ]* 6.2 Write property test for input validation
    - **Property 2: Duration Bounds Enforcement**
    - **Validates: Requirements 3.2, 3.3, 3.4, 3.5, 6.4**

- [x] 7. Implement custom duration application
  - [x] 7.1 Implement applyCustomDuration() method
    - Read value from custom input field
    - Validate using validateCustomInput()
    - Display error message and maintain focus if invalid
    - Convert to seconds and call updateDuration() if valid
    - Clear input field on success
    - _Requirements: 3.1, 3.6, 3.7, 3.8, 6.1, 6.2, 6.3, 6.5_
  
  - [x] 7.2 Attach click event listener to Apply button
    - Call applyCustomDuration() on click
    - _Requirements: 3.1_
  
  - [ ]* 7.3 Write property test for valid custom input
    - **Property 8: Valid Custom Input Application**
    - **Validates: Requirements 3.1, 3.7, 3.8**
  
  - [ ]* 7.4 Write property test for invalid input handling
    - **Property 10: Invalid Input State Preservation**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.5**

- [x] 8. Implement core duration update functionality
  - [x] 8.1 Implement updateDuration(seconds) method
    - Validate seconds is between 60-7200
    - Stop timer if running
    - Update duration and remaining properties
    - Call updateDisplay()
    - Call saveDuration()
    - Hide settings panel
    - _Requirements: 5.1, 5.2, 5.4, 2.6, 3.8_
  
  - [ ]* 8.2 Write property test for duration change stops timer
    - **Property 6: Duration Change Stops Timer**
    - **Validates: Requirement 5.2**
  
  - [ ]* 8.3 Write property test for duration change resets remaining
    - **Property 9: Duration Change Resets Remaining Time**
    - **Validates: Requirements 5.1, 5.4**

- [x] 9. Update reset() method to use current duration
  - Modify reset() to set remaining to this.duration instead of hardcoded 1500
  - _Requirements: 5.3_

- [ ]* 9.1 Write property test for timer reset
  - **Property 3: Timer Reset Uses Current Duration**
  - **Validates: Requirement 5.3**

- [x] 10. Update display formatting for extended durations
  - [x] 10.1 Modify updateDisplay() to handle durations up to 120 minutes
    - Support 1-3 digit minute display (01-120)
    - Maintain MM:SS format with proper padding
    - _Requirements: 7.1, 7.2, 7.3_
  
  - [ ]* 10.2 Write property test for display format
    - **Property 4: Display Format Correctness**
    - **Validates: Requirements 2.5, 3.6, 7.1, 7.2, 7.3**

- [ ] 11. Integrate duration loading into initialization
  - Call loadDuration() in FocusTimer.init() after selecting DOM elements
  - Ensure display updates with loaded duration
  - _Requirements: 4.2, 4.5_

- [ ] 12. Add error handling for storage failures
  - Add try-catch blocks in saveDuration() for storage errors
  - Log errors to console and continue operation
  - Display warning message if storage fails
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [ ] 13. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ]* 14. Write integration tests for complete workflows
  - Test preset selection workflow (open settings → select preset → verify display → start timer)
  - Test custom duration workflow (open settings → enter custom value → apply → verify persistence)
  - Test duration change while timer running (start timer → change duration → verify timer stops)
  - Test persistence across page reload (set duration → reload → verify duration persists)
  - _Requirements: All requirements_

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties from the design document
- The implementation extends the existing FocusTimer without breaking current functionality
- All duration values are stored in seconds internally, converted to minutes for UI display
