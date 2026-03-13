# Design Document: Customizable Pomodoro Time

## Overview

This feature extends the existing Focus Timer widget to allow users to customize the pomodoro duration instead of being locked to the fixed 25-minute default. Users will be able to select from preset durations (15, 25, 30, 45 minutes) or enter a custom duration between 1-120 minutes. The selected duration persists across browser sessions using Local Storage, maintaining consistency with the existing dashboard's persistence strategy.

The design maintains the current timer's core functionality (start, stop, reset, countdown) while adding a settings interface that appears when users click a new settings button. The implementation follows the existing component architecture pattern and integrates seamlessly with the current FocusTimer module.

## Architecture

### Component Integration

The feature integrates into the existing FocusTimer widget without requiring changes to other dashboard components:

```mermaid
graph TD
    A[FocusTimer Widget] --> B[Timer Display]
    A --> C[Timer Controls]
    A --> D[Settings Interface - NEW]
    D --> E[Preset Buttons]
    D --> F[Custom Input]
    A --> G[StorageManager]
    G --> H[Local Storage]
    
    style D fill:#90EE90
    style E fill:#90EE90
    style F fill:#90EE90
```

### Sequence Diagram: Changing Timer Duration

```mermaid
sequenceDiagram
    participant User
    participant SettingsBtn as Settings Button
    participant SettingsUI as Settings Interface
    participant FocusTimer
    participant Storage as StorageManager
    
    User->>SettingsBtn: Click settings
    SettingsBtn->>SettingsUI: Show settings panel
    User->>SettingsUI: Select 30 minutes
    SettingsUI->>FocusTimer: updateDuration(1800)
    FocusTimer->>FocusTimer: duration = 1800
    FocusTimer->>FocusTimer: remaining = 1800
    FocusTimer->>FocusTimer: updateDisplay()
    FocusTimer->>Storage: save(TIMER_DURATION, 1800)
    Storage->>FocusTimer: success
    SettingsUI->>SettingsUI: Hide settings panel
```

## Components and Interfaces

### Modified FocusTimer Component

The existing FocusTimer component will be extended with new methods and state:

```javascript
FocusTimer = {
  // Existing properties
  duration: number,        // Now customizable (default: 1500)
  remaining: number,
  isRunning: boolean,
  intervalId: number | null,
  
  // New properties
  settingsVisible: boolean,  // Settings panel visibility state
  
  // Existing elements
  elements: {
    display: HTMLElement,
    startBtn: HTMLElement,
    stopBtn: HTMLElement,
    resetBtn: HTMLElement,
    
    // New elements
    settingsBtn: HTMLElement,      // Settings button
    settingsPanel: HTMLElement,    // Settings panel container
    preset15: HTMLElement,         // 15-minute preset button
    preset25: HTMLElement,         // 25-minute preset button
    preset30: HTMLElement,         // 30-minute preset button
    preset45: HTMLElement,         // 45-minute preset button
    customInput: HTMLInputElement, // Custom duration input
    customApply: HTMLElement       // Apply custom duration button
  },
  
  // Existing methods
  init() -> void,
  start() -> void,
  stop() -> void,
  reset() -> void,
  updateDisplay() -> void,
  onComplete() -> void,
  updateButtonStates() -> void,
  
  // New methods
  toggleSettings() -> void,
  updateDuration(seconds: number) -> void,
  loadDuration() -> void,
  saveDuration() -> void,
  applyPreset(minutes: number) -> void,
  applyCustomDuration() -> void,
  validateCustomInput(minutes: number) -> boolean
}
```

### New Settings Interface Component

The settings interface is embedded within the FocusTimer widget:

```javascript
// Settings panel structure (HTML)
<div class="timer-settings-panel" id="timer-settings-panel" hidden>
  <h3 class="settings-title">Timer Duration</h3>
  
  <div class="preset-buttons">
    <button class="btn-preset" id="preset-15" data-minutes="15">15 min</button>
    <button class="btn-preset" id="preset-25" data-minutes="25">25 min</button>
    <button class="btn-preset" id="preset-30" data-minutes="30">30 min</button>
    <button class="btn-preset" id="preset-45" data-minutes="45">45 min</button>
  </div>
  
  <div class="custom-duration">
    <label for="custom-duration-input">Custom (1-120 min):</label>
    <div class="custom-input-group">
      <input 
        type="number" 
        id="custom-duration-input" 
        min="1" 
        max="120" 
        placeholder="25"
        aria-label="Custom timer duration in minutes">
      <button class="btn btn-apply" id="custom-apply-btn">Apply</button>
    </div>
  </div>
</div>
```

## Data Models

### Timer Duration Persistence

```javascript
{
  key: "productivity-dashboard-timer-duration",
  value: number  // Duration in seconds (60-7200)
}
```

**Storage Format:**
- Key: `"productivity-dashboard-timer-duration"`
- Value: Integer representing seconds
- Example: `1800` (30 minutes)

**Validation Rules:**
- Minimum: 60 seconds (1 minute)
- Maximum: 7200 seconds (120 minutes)
- Default: 1500 seconds (25 minutes) if no saved value

### Extended FocusTimer State

```javascript
{
  duration: number,         // Total duration in seconds (60-7200)
  remaining: number,        // Seconds remaining (0 to duration)
  isRunning: boolean,       // Timer active status
  settingsVisible: boolean  // Settings panel visibility
}
```

## Key Functions with Formal Specifications

### Function 1: updateDuration()

```javascript
function updateDuration(seconds: number): void
```

**Preconditions:**
- `seconds` is a positive integer
- `seconds` is between 60 and 7200 (1-120 minutes)
- Timer is not currently running (`isRunning === false`)

**Postconditions:**
- `duration` is set to `seconds`
- `remaining` is set to `seconds`
- Display shows new duration in MM:SS format
- New duration is saved to Local Storage
- Settings panel is hidden

**Side Effects:**
- Updates DOM display
- Writes to Local Storage
- Modifies component state

### Function 2: loadDuration()

```javascript
function loadDuration(): void
```

**Preconditions:**
- StorageManager is available and initialized
- Function is called during FocusTimer initialization

**Postconditions:**
- If saved duration exists and is valid (60-7200): `duration` and `remaining` are set to saved value
- If saved duration is invalid or doesn't exist: `duration` and `remaining` are set to 1500 (default)
- Display is updated to show loaded duration

**Side Effects:**
- Reads from Local Storage
- Modifies component state
- Updates DOM display

### Function 3: validateCustomInput()

```javascript
function validateCustomInput(minutes: number): boolean
```

**Preconditions:**
- `minutes` is a number (may be NaN, negative, or out of range)

**Postconditions:**
- Returns `true` if and only if:
  - `minutes` is not NaN
  - `minutes` is an integer
  - `minutes` is between 1 and 120 (inclusive)
- Returns `false` otherwise
- No side effects on component state

### Function 4: applyPreset()

```javascript
function applyPreset(minutes: number): void
```

**Preconditions:**
- `minutes` is one of: 15, 25, 30, 45
- Timer is not running or user confirms stopping running timer

**Postconditions:**
- Timer is stopped if running
- `updateDuration(minutes * 60)` is called
- Settings panel is hidden

**Side Effects:**
- May stop running timer
- Updates duration and display
- Writes to Local Storage

### Function 5: toggleSettings()

```javascript
function toggleSettings(): void
```

**Preconditions:**
- Settings button exists in DOM
- Settings panel exists in DOM

**Postconditions:**
- If `settingsVisible === false`: panel becomes visible, `settingsVisible` becomes `true`
- If `settingsVisible === true`: panel becomes hidden, `settingsVisible` becomes `false`
- Panel visibility is toggled via `hidden` attribute

**Side Effects:**
- Modifies DOM (adds/removes `hidden` attribute)
- Updates component state

## Algorithmic Pseudocode

### Main Duration Update Algorithm

```pascal
ALGORITHM updateDuration(seconds)
INPUT: seconds of type Integer
OUTPUT: None (side effects: updates state and storage)

PRECONDITIONS:
  seconds >= 60 AND seconds <= 7200
  isRunning = false

BEGIN
  // Step 1: Validate input
  IF seconds < 60 OR seconds > 7200 THEN
    DISPLAY "Duration must be between 1 and 120 minutes"
    RETURN
  END IF
  
  // Step 2: Stop timer if running
  IF isRunning = true THEN
    CALL stop()
  END IF
  
  // Step 3: Update duration state
  duration ← seconds
  remaining ← seconds
  
  // Step 4: Update display
  CALL updateDisplay()
  
  // Step 5: Persist to storage
  CALL StorageManager.save(KEYS.TIMER_DURATION, seconds)
  
  // Step 6: Hide settings panel
  settingsVisible ← false
  settingsPanel.hidden ← true
END

POSTCONDITIONS:
  duration = seconds
  remaining = seconds
  Display shows new duration
  Duration saved to Local Storage
  Settings panel is hidden
```

### Load Duration Algorithm

```pascal
ALGORITHM loadDuration()
INPUT: None
OUTPUT: None (side effects: loads duration from storage)

BEGIN
  // Step 1: Attempt to load from storage
  savedDuration ← StorageManager.load(KEYS.TIMER_DURATION)
  
  // Step 2: Validate loaded value
  IF savedDuration IS NULL THEN
    duration ← 1500  // Default: 25 minutes
    remaining ← 1500
  ELSE IF savedDuration < 60 OR savedDuration > 7200 THEN
    duration ← 1500  // Invalid: use default
    remaining ← 1500
  ELSE
    duration ← savedDuration
    remaining ← savedDuration
  END IF
  
  // Step 3: Update display
  CALL updateDisplay()
END

POSTCONDITIONS:
  duration is set to valid value (60-7200)
  remaining equals duration
  Display shows loaded duration
```

### Custom Duration Application Algorithm

```pascal
ALGORITHM applyCustomDuration()
INPUT: None (reads from customInput element)
OUTPUT: None (side effects: updates duration)

BEGIN
  // Step 1: Read input value
  inputValue ← customInput.value
  minutes ← PARSE_INTEGER(inputValue)
  
  // Step 2: Validate input
  isValid ← validateCustomInput(minutes)
  
  IF NOT isValid THEN
    DISPLAY "Please enter a number between 1 and 120"
    customInput.focus()
    RETURN
  END IF
  
  // Step 3: Convert to seconds and apply
  seconds ← minutes * 60
  CALL updateDuration(seconds)
  
  // Step 4: Clear input
  customInput.value ← ""
END

POSTCONDITIONS:
  IF input valid: duration updated to custom value
  IF input invalid: error message shown, focus on input
  Input field cleared on success
```

### Validation Algorithm

```pascal
ALGORITHM validateCustomInput(minutes)
INPUT: minutes of type Number
OUTPUT: isValid of type Boolean

BEGIN
  // Check for NaN
  IF minutes IS NaN THEN
    RETURN false
  END IF
  
  // Check if integer
  IF minutes ≠ FLOOR(minutes) THEN
    RETURN false
  END IF
  
  // Check range
  IF minutes < 1 OR minutes > 120 THEN
    RETURN false
  END IF
  
  // All checks passed
  RETURN true
END

POSTCONDITIONS:
  Returns true if and only if minutes is integer in range [1, 120]
  No side effects
```

## Example Usage

```javascript
// Example 1: User selects 30-minute preset
const preset30Btn = document.getElementById('preset-30');
preset30Btn.addEventListener('click', () => {
  FocusTimer.applyPreset(30);
});
// Result: Timer updates to 30:00, saves to storage, settings panel closes

// Example 2: User enters custom 45-minute duration
const customInput = document.getElementById('custom-duration-input');
const applyBtn = document.getElementById('custom-apply-btn');
customInput.value = '45';
applyBtn.click();
// Result: Timer updates to 45:00, saves to storage, input clears

// Example 3: User enters invalid duration
customInput.value = '150';  // Exceeds maximum
applyBtn.click();
// Result: Error message displayed, timer unchanged, focus returns to input

// Example 4: Loading saved duration on initialization
FocusTimer.init();
// Result: If 30 minutes was previously saved, timer displays 30:00
//         If no saved value, timer displays default 25:00

// Example 5: Toggling settings panel
const settingsBtn = document.getElementById('timer-settings-btn');
settingsBtn.click();  // Opens settings
settingsBtn.click();  // Closes settings
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Duration Persistence Round Trip

For any valid duration value (60-7200 seconds), saving to Local Storage then loading should return the exact same value.

**Validates: Requirements 4.1, 4.2**

### Property 2: Duration Bounds Enforcement

For any input value, the applied duration must be between 60 and 7200 seconds (1-120 minutes). Invalid inputs are rejected and the duration remains unchanged.

**Validates: Requirements 3.2, 3.3, 3.4, 3.5, 6.4**

### Property 3: Timer Reset Uses Current Duration

For any custom duration that has been set, clicking the reset button should return `remaining` to the current `duration` value, not the default 1500 seconds.

**Validates: Requirement 5.3**

### Property 4: Display Format Correctness

For any duration value (60-7200 seconds), the display format should be valid MM:SS where MM is 01-120 and SS is 00.

**Validates: Requirements 2.5, 3.6, 7.1, 7.2, 7.3**

### Property 5: Settings Panel Toggle Idempotence

For any initial settings panel state (visible or hidden), toggling twice should return to the original state.

**Validates: Requirement 1.2**

### Property 6: Duration Change Stops Timer

For any running timer, when the duration is changed, the timer must be stopped before applying the new duration.

**Validates: Requirement 5.2**

### Property 7: Preset Button Correctness

For any preset button (15, 25, 30, 45 minutes), clicking it should set the duration to exactly that many minutes converted to seconds (900, 1500, 1800, 2700).

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 8: Valid Custom Input Application

For any valid integer input between 1 and 120 minutes, applying it should set the duration to that value in seconds, clear the input field, and hide the settings panel.

**Validates: Requirements 3.1, 3.7, 3.8**

### Property 9: Duration Change Resets Remaining Time

For any duration change (preset or custom), the remaining time should be set equal to the new duration value.

**Validates: Requirements 5.1, 5.4**

### Property 10: Invalid Input State Preservation

For any invalid input (non-numeric, non-integer, or out of range), the settings panel should remain visible, focus should stay on the input field, and an error message should be displayed.

**Validates: Requirements 6.1, 6.2, 6.3, 6.5**

### Property 11: Loaded Duration Validation

For any value loaded from Local Storage, if the value is not between 60 and 7200 seconds, the timer should use the default duration of 1500 seconds.

**Validates: Requirements 4.3, 4.4**

### Property 12: Preset Button Hides Settings

For any preset button clicked, the settings panel should become hidden after the duration is applied.

**Validates: Requirement 2.6**

## Error Handling

### Invalid Custom Duration Input

**Condition:** User enters non-numeric, negative, zero, or out-of-range value (> 120 minutes)

**Response:**
- Display inline error message: "Please enter a number between 1 and 120"
- Add error styling to input field (red border)
- Keep focus on input field
- Do not change current timer duration
- Do not close settings panel

**Recovery:**
- User corrects input and clicks Apply again
- Error message clears when valid input is entered

### Local Storage Unavailable

**Condition:** Local Storage is disabled or quota exceeded when saving duration

**Response:**
- Log error to console
- Display warning: "Unable to save timer duration. Changes will not persist."
- Allow duration change to take effect for current session
- Continue normal operation

**Recovery:**
- Duration persists for current session only
- User can re-enable Local Storage and change duration again

### Corrupted Duration Data

**Condition:** Saved duration value in Local Storage is corrupted or invalid

**Response:**
- Detect during `loadDuration()` initialization
- Log warning to console
- Fall back to default 25 minutes (1500 seconds)
- Clear corrupted value from storage
- Continue normal operation

**Recovery:**
- User can set new duration which will save correctly

### Changing Duration While Timer Running

**Condition:** User attempts to change duration while timer is actively counting down

**Response:**
- Automatically stop the timer
- Apply new duration
- Reset `remaining` to new `duration`
- Update display to show new duration
- Keep timer in stopped state (user must click Start again)

**Recovery:**
- User can start timer with new duration by clicking Start button

## Testing Strategy

### Property-Based Testing

**Library:** fast-check (JavaScript)

**Property Tests:**

1. **Duration Persistence Round Trip** (Property 1)
```javascript
// Feature: customizable-pomodoro-time, Property 1: Duration Persistence Round Trip
fc.assert(
  fc.property(fc.integer({min: 60, max: 7200}), (seconds) => {
    FocusTimer.saveDuration(seconds);
    const loaded = FocusTimer.loadDuration();
    return loaded === seconds;
  }),
  { numRuns: 100 }
);
```

2. **Duration Bounds Enforcement** (Property 2)
```javascript
// Feature: customizable-pomodoro-time, Property 2: Duration Bounds Enforcement
fc.assert(
  fc.property(fc.integer(), (value) => {
    const minutes = Math.floor(value / 60);
    const isValid = FocusTimer.validateCustomInput(minutes);
    if (minutes >= 1 && minutes <= 120) {
      return isValid === true;
    } else {
      return isValid === false;
    }
  }),
  { numRuns: 100 }
);
```

3. **Display Format Correctness** (Property 4)
```javascript
// Feature: customizable-pomodoro-time, Property 4: Display Format Correctness
fc.assert(
  fc.property(fc.integer({min: 60, max: 7200}), (seconds) => {
    FocusTimer.remaining = seconds;
    FocusTimer.updateDisplay();
    const display = FocusTimer.elements.display.textContent;
    const regex = /^\d{1,3}:\d{2}$/;
    return regex.test(display);
  }),
  { numRuns: 100 }
);
```

### Unit Testing

**Test Cases:**

1. **Default Duration Loading**
   - Given: No saved duration in Local Storage
   - When: FocusTimer initializes
   - Then: Duration is 1500 seconds (25 minutes)

2. **Preset Button Application**
   - Given: Timer at default 25 minutes
   - When: User clicks 30-minute preset
   - Then: Duration becomes 1800 seconds, display shows "30:00"

3. **Custom Duration Application**
   - Given: User enters "45" in custom input
   - When: User clicks Apply
   - Then: Duration becomes 2700 seconds, display shows "45:00"

4. **Invalid Custom Input Rejection**
   - Given: User enters "150" (exceeds maximum)
   - When: User clicks Apply
   - Then: Error message shown, duration unchanged

5. **Duration Persistence**
   - Given: User sets duration to 30 minutes
   - When: Page reloads
   - Then: Timer loads with 30 minutes

6. **Settings Panel Toggle**
   - Given: Settings panel is hidden
   - When: User clicks settings button
   - Then: Panel becomes visible
   - When: User clicks settings button again
   - Then: Panel becomes hidden

7. **Timer Reset with Custom Duration**
   - Given: Duration set to 30 minutes, timer partially run
   - When: User clicks Reset
   - Then: Timer returns to 30:00, not 25:00

8. **Duration Change Stops Running Timer**
   - Given: Timer is running at 20:00 remaining
   - When: User changes duration to 45 minutes
   - Then: Timer stops, displays 45:00, isRunning is false

### Integration Testing

1. **Complete Duration Change Workflow**
   - Open settings → Select preset → Verify display → Start timer → Verify countdown uses new duration

2. **Persistence Across Sessions**
   - Set custom duration → Save → Reload page → Verify duration persists → Start timer → Verify correct countdown

3. **Multiple Duration Changes**
   - Change to 15 min → Change to 30 min → Change to custom 60 min → Verify each change applies correctly

## Performance Considerations

- Settings panel toggle should respond within 50ms
- Duration update should complete within 100ms
- No performance impact on existing timer countdown (still 1-second intervals)
- Local Storage operations are synchronous but fast (< 10ms)

## Security Considerations

- Input validation prevents injection attacks via custom duration input
- Local Storage keys are namespaced to prevent conflicts
- No sensitive data stored (only timer duration preference)
- Input type="number" provides browser-level validation

## Dependencies

- Existing StorageManager module for persistence
- Existing FocusTimer component (will be extended)
- No new external dependencies required
- Compatible with existing browser support requirements (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)
