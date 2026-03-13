# Design Document: Light/Dark Mode Toggle

## Overview

This feature adds a theme toggle that allows users to switch between light and dark color schemes in the productivity dashboard. The toggle will be implemented as a button in the header section, with the user's preference persisted to Local Storage. The implementation leverages CSS custom properties for efficient theme switching and follows the existing application architecture patterns.

The feature includes automatic detection of system theme preferences on first visit, smooth transitions between themes, and accessibility considerations for users with visual preferences.

## Architecture

```mermaid
graph TD
    A[User Clicks Toggle] --> B[ThemeManager.toggle]
    B --> C{Current Theme?}
    C -->|light| D[Switch to Dark]
    C -->|dark| E[Switch to Light]
    D --> F[Update CSS Classes]
    E --> F
    F --> G[Save to Local Storage]
    F --> H[Update Toggle Button UI]
    
    I[Page Load] --> J[ThemeManager.init]
    J --> K{Saved Preference?}
    K -->|Yes| L[Load from Storage]
    K -->|No| M[Detect System Preference]
    L --> N[Apply Theme]
    M --> N
    N --> H
```

## Sequence Diagram

```mermaid
sequenceDiagram
    participant User
    participant DOM
    participant ThemeManager
    participant StorageManager
    participant CSS
    
    Note over User,CSS: Initial Page Load
    User->>DOM: Page loads
    DOM->>ThemeManager: init()
    ThemeManager->>StorageManager: load('theme')
    alt Saved preference exists
        StorageManager-->>ThemeManager: 'light' or 'dark'
    else No saved preference
        ThemeManager->>ThemeManager: detectSystemTheme()
        ThemeManager-->>ThemeManager: 'light' or 'dark'
    end
    ThemeManager->>CSS: Apply theme class to <body>
    ThemeManager->>DOM: Update toggle button
    
    Note over User,CSS: User Toggles Theme
    User->>DOM: Click toggle button
    DOM->>ThemeManager: toggle()
    ThemeManager->>ThemeManager: Determine new theme
    ThemeManager->>CSS: Update <body> class
    ThemeManager->>StorageManager: save('theme', newTheme)
    ThemeManager->>DOM: Update toggle button icon
    CSS-->>User: Visual theme change
```

## Components and Interfaces

### Component 1: ThemeManager

**Purpose**: Manages theme state, applies theme changes, and persists user preferences

**Interface**:
```javascript
const ThemeManager = {
  // Current theme state
  currentTheme: 'light' | 'dark',
  
  // DOM element references
  elements: {
    toggleBtn: HTMLButtonElement | null
  },
  
  // Initialize theme system
  init(): void,
  
  // Toggle between light and dark themes
  toggle(): void,
  
  // Apply a specific theme
  applyTheme(theme: 'light' | 'dark'): void,
  
  // Detect system theme preference
  detectSystemTheme(): 'light' | 'dark',
  
  // Update toggle button appearance
  updateToggleButton(): void
}
```

**Responsibilities**:
- Initialize theme on page load
- Detect system theme preferences
- Load saved theme from Local Storage
- Apply theme by adding/removing CSS classes
- Handle toggle button clicks
- Persist theme preference to Local Storage
- Update toggle button icon based on current theme

### Component 2: StorageManager Extension

**Purpose**: Extend existing StorageManager to handle theme persistence

**Interface**:
```javascript
const StorageManager = {
  KEYS: {
    TASKS: 'productivity-dashboard-tasks',
    LINKS: 'productivity-dashboard-links',
    THEME: 'productivity-dashboard-theme'  // NEW
  },
  
  // Existing methods remain unchanged
  isAvailable(): boolean,
  save(key: string, data: any): boolean,
  load(key: string): any | null
}
```

**Responsibilities**:
- Add THEME key to storage keys
- Use existing save/load methods for theme persistence

## Data Models

### Theme State

```javascript
type Theme = 'light' | 'dark'

interface ThemeState {
  current: Theme,
  systemPreference: Theme
}
```

**Validation Rules**:
- Theme value must be either 'light' or 'dark'
- Invalid values default to 'light'
- System preference is read-only (detected from browser)

## Algorithmic Pseudocode

### Theme Initialization Algorithm

```pascal
ALGORITHM initializeTheme()
INPUT: None
OUTPUT: Applied theme ('light' or 'dark')

BEGIN
  // Step 1: Check for saved preference
  savedTheme ← StorageManager.load(THEME_KEY)
  
  IF savedTheme IS NOT NULL AND (savedTheme = 'light' OR savedTheme = 'dark') THEN
    theme ← savedTheme
  ELSE
    // Step 2: Detect system preference
    theme ← detectSystemTheme()
  END IF
  
  // Step 3: Apply the theme
  applyTheme(theme)
  
  // Step 4: Update UI
  updateToggleButton()
  
  RETURN theme
END
```

**Preconditions**:
- DOM is fully loaded
- StorageManager is initialized
- Toggle button element exists in DOM

**Postconditions**:
- Theme is applied to document
- currentTheme state is set
- Toggle button reflects current theme
- If no saved preference, system preference is used

### Theme Toggle Algorithm

```pascal
ALGORITHM toggleTheme()
INPUT: None
OUTPUT: New theme ('light' or 'dark')

BEGIN
  // Step 1: Determine new theme
  IF currentTheme = 'light' THEN
    newTheme ← 'dark'
  ELSE
    newTheme ← 'light'
  END IF
  
  // Step 2: Apply new theme
  applyTheme(newTheme)
  
  // Step 3: Save preference
  StorageManager.save(THEME_KEY, newTheme)
  
  // Step 4: Update UI
  updateToggleButton()
  
  RETURN newTheme
END
```

**Preconditions**:
- ThemeManager is initialized
- currentTheme has valid value ('light' or 'dark')

**Postconditions**:
- Theme is toggled to opposite value
- New theme is applied to document
- Preference is saved to Local Storage
- Toggle button is updated

### System Theme Detection Algorithm

```pascal
ALGORITHM detectSystemTheme()
INPUT: None
OUTPUT: System theme preference ('light' or 'dark')

BEGIN
  // Check if browser supports prefers-color-scheme
  IF window.matchMedia IS AVAILABLE THEN
    darkModeQuery ← window.matchMedia('(prefers-color-scheme: dark)')
    
    IF darkModeQuery.matches = true THEN
      RETURN 'dark'
    ELSE
      RETURN 'light'
    END IF
  ELSE
    // Fallback for browsers without support
    RETURN 'light'
  END IF
END
```

**Preconditions**:
- Browser window object is available

**Postconditions**:
- Returns 'dark' if system prefers dark mode
- Returns 'light' otherwise or if detection unavailable

### Theme Application Algorithm

```pascal
ALGORITHM applyTheme(theme)
INPUT: theme ('light' or 'dark')
OUTPUT: None (side effect: DOM updated)

BEGIN
  // Validate input
  IF theme ≠ 'light' AND theme ≠ 'dark' THEN
    theme ← 'light'  // Default to light
  END IF
  
  // Step 1: Update document class
  body ← document.body
  
  IF theme = 'dark' THEN
    body.classList.add('dark-theme')
    body.classList.remove('light-theme')
  ELSE
    body.classList.add('light-theme')
    body.classList.remove('dark-theme')
  END IF
  
  // Step 2: Update state
  currentTheme ← theme
  
  // Step 3: Dispatch custom event for extensibility
  event ← new CustomEvent('themechange', {detail: {theme: theme}})
  document.dispatchEvent(event)
END
```

**Preconditions**:
- theme parameter is provided
- document.body exists

**Postconditions**:
- Appropriate CSS class is added to body
- Opposite theme class is removed
- currentTheme state is updated
- Custom 'themechange' event is dispatched

## Key Functions with Formal Specifications

### Function 1: init()

```javascript
function init()
```

**Preconditions:**
- DOM is fully loaded (DOMContentLoaded event has fired)
- StorageManager is initialized and available
- Toggle button element with id 'theme-toggle-btn' exists in DOM

**Postconditions:**
- Theme is applied (either from storage, system preference, or default)
- currentTheme state is set to valid theme value
- Toggle button event listener is attached
- Toggle button UI reflects current theme

**Loop Invariants:** N/A

### Function 2: toggle()

```javascript
function toggle()
```

**Preconditions:**
- ThemeManager.init() has been called
- currentTheme is either 'light' or 'dark'

**Postconditions:**
- currentTheme is toggled to opposite value
- New theme is applied to document body
- Theme preference is saved to Local Storage
- Toggle button icon is updated
- 'themechange' event is dispatched

**Loop Invariants:** N/A

### Function 3: applyTheme(theme)

```javascript
function applyTheme(theme: 'light' | 'dark')
```

**Preconditions:**
- theme parameter is provided
- document.body exists

**Postconditions:**
- If theme is 'dark': body has 'dark-theme' class, not 'light-theme'
- If theme is 'light': body has 'light-theme' class, not 'dark-theme'
- currentTheme state matches applied theme
- 'themechange' custom event is dispatched with theme details

**Loop Invariants:** N/A

### Function 4: detectSystemTheme()

```javascript
function detectSystemTheme(): 'light' | 'dark'
```

**Preconditions:**
- window object is available

**Postconditions:**
- Returns 'dark' if system prefers dark color scheme
- Returns 'light' if system prefers light or no preference detected
- No side effects on application state

**Loop Invariants:** N/A

### Function 5: updateToggleButton()

```javascript
function updateToggleButton()
```

**Preconditions:**
- Toggle button element exists in DOM
- currentTheme has valid value

**Postconditions:**
- Button icon reflects current theme (sun for light, moon for dark)
- Button aria-label is updated for accessibility
- No changes to theme state

**Loop Invariants:** N/A

## CSS Custom Properties for Themes

### Light Theme (Default)

```css
:root,
body.light-theme {
  /* Background Colors */
  --background-color: #f8f9fa;
  --widget-background: #ffffff;
  
  /* Text Colors */
  --text-color: #333333;
  --text-muted: #6c757d;
  
  /* Border and Shadow */
  --border-color: #dee2e6;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 4px 12px rgba(0, 0, 0, 0.15);
}
```

### Dark Theme

```css
body.dark-theme {
  /* Background Colors */
  --background-color: #1a1a1a;
  --widget-background: #2d2d2d;
  
  /* Text Colors */
  --text-color: #e0e0e0;
  --text-muted: #a0a0a0;
  
  /* Border and Shadow */
  --border-color: #404040;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  --shadow-lg: 0 4px 12px rgba(0, 0, 0, 0.4);
  
  /* Primary Colors (adjusted for dark mode) */
  --primary-color: #5ba3ff;
  --primary-hover: #4a8fd9;
  
  /* Status Colors (adjusted for dark mode) */
  --success-color: #3dbd5d;
  --danger-color: #e74c5c;
  --danger-hover: #d43d4d;
}
```

## Example Usage

### HTML Structure

```html
<!-- Add toggle button to greeting section -->
<header class="greeting-section" id="greeting-section">
  <button 
    class="theme-toggle-btn" 
    id="theme-toggle-btn"
    aria-label="Toggle dark mode">
    🌙
  </button>
  <div class="greeting-container">
    <h1 class="greeting-message" id="greeting-message">Good Morning</h1>
    <p class="current-time" id="current-time">12:00 PM</p>
    <p class="current-date" id="current-date">Monday, January 1, 2024</p>
  </div>
</header>
```

### JavaScript Integration

```javascript
// Initialize ThemeManager on page load
document.addEventListener('DOMContentLoaded', () => {
  // Initialize theme system first
  ThemeManager.init();
  
  // Initialize other widgets
  GreetingWidget.init();
  GreetingWidget.start();
  FocusTimer.init();
  TaskList.init();
  QuickLinks.init();
});

// Optional: Listen for theme changes
document.addEventListener('themechange', (event) => {
  console.log('Theme changed to:', event.detail.theme);
  // Other components can react to theme changes if needed
});
```

### CSS Transitions

```css
/* Smooth theme transitions */
body {
  transition: background-color 0.3s ease, color 0.3s ease;
}

.widget {
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
}

/* Respect user's motion preferences */
@media (prefers-reduced-motion: reduce) {
  body,
  .widget {
    transition: none;
  }
}
```

## Correctness Properties

### Property 1: Theme Persistence
**∀ sessions**: If user sets theme to T, then on next page load, theme = T (unless Local Storage is cleared)

### Property 2: Theme Validity
**∀ states**: currentTheme ∈ {'light', 'dark'}

### Property 3: Toggle Consistency
**∀ toggle operations**: If currentTheme = 'light' before toggle, then currentTheme = 'dark' after toggle, and vice versa

### Property 4: CSS Class Consistency
**∀ states**: (body.classList.contains('dark-theme') ⟹ currentTheme = 'dark') ∧ (body.classList.contains('light-theme') ⟹ currentTheme = 'light')

### Property 5: Storage Synchronization
**∀ theme changes**: After applyTheme(T), StorageManager.load(THEME_KEY) = T

### Property 6: System Preference Detection
**∀ first visits**: If no saved preference exists, then applied theme = system preference (or 'light' if detection unavailable)

### Property 7: Button State Consistency
**∀ states**: (currentTheme = 'dark' ⟹ button shows sun icon) ∧ (currentTheme = 'light' ⟹ button shows moon icon)

## Error Handling

### Error Scenario 1: Local Storage Unavailable

**Condition**: Local Storage is disabled or unavailable (private browsing, storage quota exceeded)
**Response**: Theme changes work during session but don't persist
**Recovery**: Fall back to system preference on each page load; display console warning

### Error Scenario 2: Invalid Stored Theme Value

**Condition**: Corrupted data in Local Storage (theme value is not 'light' or 'dark')
**Response**: Ignore invalid value and use system preference
**Recovery**: Clear corrupted value and save valid theme on next toggle

### Error Scenario 3: Toggle Button Missing

**Condition**: Toggle button element not found in DOM
**Response**: Theme system still initializes and applies theme
**Recovery**: Log warning to console; theme can still be changed programmatically

### Error Scenario 4: System Preference Detection Fails

**Condition**: Browser doesn't support prefers-color-scheme media query
**Response**: Default to 'light' theme
**Recovery**: User can still manually toggle theme

## Testing Strategy

### Unit Testing Approach

Test each ThemeManager function in isolation:

1. **init() tests**:
   - Loads saved theme from storage
   - Falls back to system preference when no saved theme
   - Defaults to 'light' when detection fails
   - Attaches event listener to toggle button

2. **toggle() tests**:
   - Switches from light to dark
   - Switches from dark to light
   - Saves new theme to storage
   - Updates button UI

3. **applyTheme() tests**:
   - Adds correct CSS class to body
   - Removes opposite theme class
   - Updates currentTheme state
   - Dispatches themechange event

4. **detectSystemTheme() tests**:
   - Returns 'dark' when system prefers dark
   - Returns 'light' when system prefers light
   - Returns 'light' when detection unavailable

5. **updateToggleButton() tests**:
   - Shows moon icon for light theme
   - Shows sun icon for dark theme
   - Updates aria-label correctly

### Property-Based Testing Approach

**Property Test Library**: fast-check (JavaScript property-based testing)

**Property Tests**:

1. **Theme Toggle Idempotence**:
   - Property: Toggling twice returns to original theme
   - Test: ∀ initial theme, toggle() → toggle() results in initial theme

2. **Theme Persistence Round-Trip**:
   - Property: Saved theme equals loaded theme
   - Test: ∀ theme ∈ {'light', 'dark'}, save(theme) → load() = theme

3. **CSS Class Mutual Exclusion**:
   - Property: Only one theme class present at a time
   - Test: ∀ theme applications, body has exactly one of {light-theme, dark-theme}

4. **State Consistency**:
   - Property: Internal state matches DOM state
   - Test: ∀ operations, currentTheme matches body class

### Integration Testing Approach

1. **Full User Flow**:
   - Load page → verify initial theme → click toggle → verify theme change → reload page → verify persistence

2. **System Preference Integration**:
   - Clear storage → set system to dark → load page → verify dark theme applied

3. **Storage Failure Handling**:
   - Disable Local Storage → toggle theme → verify works in session → reload → verify falls back to system preference

4. **Cross-Widget Compatibility**:
   - Verify all widgets render correctly in both themes
   - Check contrast ratios meet WCAG standards
   - Test with actual content in all widgets

## Performance Considerations

1. **CSS Custom Properties**: Using CSS variables allows instant theme switching without recalculating styles for each element

2. **Class-Based Switching**: Single class change on body element is more efficient than manipulating multiple elements

3. **Transition Performance**: CSS transitions use GPU acceleration for smooth visual changes

4. **Storage Operations**: Theme preference is small (single string), minimal storage overhead

5. **Event Delegation**: Single event listener on toggle button, no memory leaks

6. **Initial Load**: Theme detection and application happens before first paint to prevent flash of wrong theme

## Security Considerations

1. **XSS Prevention**: Theme value is validated before use (only 'light' or 'dark' accepted)

2. **Storage Isolation**: Theme preference stored with application-specific key prefix

3. **No External Dependencies**: Feature uses only browser APIs, no third-party libraries

4. **CSP Compatibility**: No inline styles or eval(), compatible with strict Content Security Policy

## Accessibility Considerations

1. **ARIA Labels**: Toggle button has descriptive aria-label that updates with theme

2. **Keyboard Navigation**: Toggle button is fully keyboard accessible (Tab + Enter/Space)

3. **Focus Indicators**: Visible focus outline on toggle button

4. **Color Contrast**: Both themes meet WCAG AA standards for contrast ratios
   - Light theme: Dark text on light background
   - Dark theme: Light text on dark background

5. **Reduced Motion**: Respects prefers-reduced-motion for users with vestibular disorders

6. **System Preference**: Respects prefers-color-scheme for users with visual preferences

7. **Icon Clarity**: Sun/moon icons are universally recognized theme indicators

## Dependencies

### Browser APIs
- **Local Storage API**: For theme persistence
- **matchMedia API**: For system preference detection
- **CustomEvent API**: For theme change notifications
- **classList API**: For CSS class manipulation

### Existing Application Components
- **StorageManager**: Extended to include THEME key
- **CSS Custom Properties**: Existing color variables are reused

### No External Libraries Required
- Pure vanilla JavaScript implementation
- No additional npm packages or CDN dependencies

