# Implementation Plan: Light/Dark Mode Toggle

## Overview

This implementation plan breaks down the light/dark mode feature into discrete coding tasks. The approach follows the existing productivity dashboard architecture, extending the StorageManager and creating a new ThemeManager component. Tasks are ordered to enable incremental validation, with theme application and persistence implemented first, followed by UI integration and polish.

## Tasks

- [x] 1. Extend StorageManager for theme persistence
  - Add THEME key constant to StorageManager.KEYS object
  - Value should be 'productivity-dashboard-theme'
  - No new methods needed (reuse existing save/load)
  - _Requirements: 4.2, 12.1, 12.2_

- [x] 2. Implement ThemeManager core functionality
  - [x] 2.1 Create ThemeManager object with state and initialization
    - Define ThemeManager object structure
    - Add currentTheme state property
    - Add elements object for DOM references
    - Implement init() function to set up theme system
    - _Requirements: 1.1, 1.2, 1.3, 12.3_
  
  - [ ]* 2.2 Write property test for theme initialization
    - **Property 6: System Preference Detection**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4**
  
  - [x] 2.3 Implement detectSystemTheme() function
    - Check for matchMedia API availability
    - Query prefers-color-scheme: dark media feature
    - Return 'dark' if matches, 'light' otherwise
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [ ]* 2.4 Write unit tests for detectSystemTheme()
    - Test dark preference detection
    - Test light preference detection
    - Test fallback when API unavailable
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 3. Implement theme application logic
  - [x] 3.1 Implement applyTheme() function
    - Validate theme parameter (only 'light' or 'dark')
    - Add/remove CSS classes on document.body
    - Update currentTheme state
    - Dispatch custom 'themechange' event
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 7.1, 7.2, 7.4_
  
  - [ ]* 3.2 Write property test for theme application
    - **Property 4: CSS Class Consistency**
    - **Validates: Requirements 3.4, 3.5**
  
  - [ ]* 3.3 Write property test for theme validation
    - **Property 2: Theme Validity**
    - **Validates: Requirements 7.1, 7.4_
  
  - [ ]* 3.4 Write unit tests for applyTheme()
    - Test light theme application
    - Test dark theme application
    - Test invalid theme handling
    - Test event dispatching
    - _Requirements: 3.1, 3.2, 3.3, 7.2_

- [x] 4. Implement theme toggle functionality
  - [x] 4.1 Implement toggle() function
    - Determine opposite theme from currentTheme
    - Call applyTheme() with new theme
    - Save new theme to Local Storage via StorageManager
    - Call updateToggleButton() to update UI
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  
  - [ ]* 4.2 Write property test for toggle consistency
    - **Property 3: Toggle Consistency**
    - **Validates: Requirements 2.1, 2.2**
  
  - [ ]* 4.3 Write property test for storage synchronization
    - **Property 5: Storage Synchronization**
    - **Validates: Requirements 4.1, 4.3**
  
  - [ ]* 4.4 Write unit tests for toggle()
    - Test light to dark toggle
    - Test dark to light toggle
    - Test storage persistence
    - _Requirements: 2.1, 2.2, 2.3_

- [ ] 5. Checkpoint - Ensure core theme logic works
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement toggle button UI updates
  - [x] 6.1 Implement updateToggleButton() function
    - Get toggle button element reference
    - Set moon icon (🌙) for light theme
    - Set sun icon (☀️) for dark theme
    - Update aria-label for accessibility
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  
  - [ ]* 6.2 Write property test for button state consistency
    - **Property 7: Button State Consistency**
    - **Validates: Requirements 6.1, 6.2**
  
  - [ ]* 6.3 Write unit tests for updateToggleButton()
    - Test icon update for light theme
    - Test icon update for dark theme
    - Test aria-label updates
    - _Requirements: 6.1, 6.2, 6.3_

- [x] 7. Complete ThemeManager initialization
  - [x] 7.1 Complete init() function implementation
    - Load saved theme from StorageManager
    - Fall back to detectSystemTheme() if no saved preference
    - Call applyTheme() with determined theme
    - Get toggle button DOM reference
    - Attach click event listener to toggle button
    - Call updateToggleButton() to set initial UI state
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 12.2_
  
  - [ ]* 7.2 Write property test for theme persistence
    - **Property 1: Theme Persistence**
    - **Validates: Requirements 4.1, 4.3, 7.3**
  
  - [ ]* 7.3 Write unit tests for init()
    - Test loading saved theme
    - Test fallback to system preference
    - Test event listener attachment
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [ ] 8. Add error handling for storage unavailability
  - [ ] 8.1 Add try-catch blocks in toggle() for storage operations
    - Wrap StorageManager.save() in try-catch
    - Log warning to console if save fails
    - Continue theme application even if save fails
    - _Requirements: 8.1, 8.2, 8.4_
  
  - [ ]* 8.2 Write unit tests for storage error handling
    - Test theme toggle when storage unavailable
    - Test console warning is logged
    - Test theme still applies in session
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [x] 9. Create HTML structure for toggle button
  - [x] 9.1 Add toggle button to greeting section header
    - Add button element with id 'theme-toggle-btn'
    - Add class 'theme-toggle-btn' for styling
    - Add aria-label attribute
    - Position before greeting-container div
    - _Requirements: 6.4, 11.1_

- [x] 10. Implement CSS for themes and transitions
  - [x] 10.1 Define CSS custom properties for light theme
    - Define :root and body.light-theme selectors
    - Add --background-color, --widget-background
    - Add --text-color, --text-muted
    - Add --border-color, shadow variables
    - _Requirements: 9.1, 9.4_
  
  - [x] 10.2 Define CSS custom properties for dark theme
    - Define body.dark-theme selector
    - Override all light theme variables with dark values
    - Adjust primary and status colors for dark mode
    - _Requirements: 9.2, 9.4_
  
  - [x] 10.3 Add smooth transition styles
    - Add transitions to body for background-color and color
    - Add transitions to .widget for background and shadow
    - Use 0.3s duration with ease timing
    - Add prefers-reduced-motion media query to disable transitions
    - _Requirements: 10.1, 10.2, 10.3, 10.4_
  
  - [x] 10.4 Style the toggle button
    - Position button in header (top-right corner)
    - Style button appearance (size, padding, border)
    - Add hover and focus states
    - Ensure visible focus indicator for keyboard users
    - _Requirements: 11.4_

- [-] 11. Update existing CSS to use custom properties
  - [x] 11.1 Replace hardcoded colors in body and widget styles
    - Replace background colors with var(--background-color)
    - Replace widget backgrounds with var(--widget-background)
    - Replace text colors with var(--text-color)
    - Replace borders with var(--border-color)
    - Replace shadows with var(--shadow) variables
    - _Requirements: 9.3_

- [x] 12. Integrate ThemeManager into application initialization
  - [x] 12.1 Add ThemeManager.init() to DOMContentLoaded event
    - Call ThemeManager.init() before other widget initialization
    - Ensure theme is applied before first paint
    - _Requirements: 12.3_
  
  - [ ]* 12.2 Write integration tests for full theme flow
    - Test initial load with saved preference
    - Test initial load with system preference
    - Test toggle and persistence across reload
    - Test keyboard accessibility (Tab, Enter, Space)
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 4.1, 11.1, 11.2, 11.3_

- [ ] 13. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- ThemeManager uses existing StorageManager methods for consistency
- CSS custom properties enable efficient theme switching
- Property tests validate universal correctness properties from the design
- Integration tests ensure the feature works end-to-end with keyboard accessibility
