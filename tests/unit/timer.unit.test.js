// Unit Tests for Focus Timer Widget
// Feature: productivity-dashboard
// Tests specific examples and edge cases for Focus Timer functionality

import { describe, test, expect, beforeEach, vi, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

// Load the app.js file
const appJsPath = path.resolve(process.cwd(), 'js/app.js');
const appJsCode = fs.readFileSync(appJsPath, 'utf-8');

// Create a fresh DOM and global context for each test
let dom;
let FocusTimer;
let StorageManager;

beforeEach(() => {
  // Use fake timers for testing intervals
  vi.useFakeTimers();
  
  // Create a new JSDOM instance
  dom = new JSDOM(`
    <!DOCTYPE html>
    <html>
      <body>
        <div id="timer-display">25:00</div>
        <button id="timer-start-btn">Start</button>
        <button id="timer-stop-btn" disabled>Stop</button>
        <button id="timer-reset-btn">Reset</button>
      </body>
    </html>
  `, {
    url: 'http://localhost',
    pretendToBeVisual: true
  });
  
  // Set up global context
  global.window = dom.window;
  global.document = dom.window.document;
  global.alert = vi.fn(); // Mock alert function
  global.localStorage = {
    data: {},
    getItem(key) {
      return this.data[key] || null;
    },
    setItem(key, value) {
      this.data[key] = value;
    },
    removeItem(key) {
      delete this.data[key];
    },
    clear() {
      this.data = {};
    }
  };
  
  // Execute app.js code in the context to get FocusTimer and StorageManager
  const script = new dom.window.Function(appJsCode + '; return { FocusTimer, StorageManager };');
  const modules = script();
  FocusTimer = modules.FocusTimer;
  StorageManager = modules.StorageManager;
});

afterEach(() => {
  // Restore real timers
  vi.restoreAllMocks();
});

// ============================================================================
// Test: Initialization to 1500 seconds
// **Validates: Requirements 2.1**
// ============================================================================

describe('Initialization to 1500 seconds', () => {
  test('should initialize with duration of 1500 seconds (25 minutes)', () => {
    FocusTimer.init();
    expect(FocusTimer.duration).toBe(1500);
  });

  test('should initialize with remaining time of 1500 seconds', () => {
    FocusTimer.init();
    expect(FocusTimer.remaining).toBe(1500);
  });

  test('should initialize with isRunning set to false', () => {
    FocusTimer.init();
    expect(FocusTimer.isRunning).toBe(false);
  });

  test('should display "25:00" on initialization', () => {
    FocusTimer.init();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('25:00');
  });

  test('should have start button enabled on initialization', () => {
    FocusTimer.init();
    const startBtn = document.getElementById('timer-start-btn');
    expect(startBtn.disabled).toBe(false);
  });

  test('should have stop button disabled on initialization', () => {
    FocusTimer.init();
    const stopBtn = document.getElementById('timer-stop-btn');
    expect(stopBtn.disabled).toBe(true);
  });

  test('should have reset button enabled on initialization', () => {
    FocusTimer.init();
    const resetBtn = document.getElementById('timer-reset-btn');
    expect(resetBtn.disabled).toBe(false);
  });
});

// ============================================================================
// Test: Start, stop, reset operations
// **Validates: Requirements 2.2, 2.3, 2.4**
// ============================================================================

describe('Start operation', () => {
  test('should set isRunning to true when started', () => {
    FocusTimer.init();
    FocusTimer.start();
    expect(FocusTimer.isRunning).toBe(true);
  });

  test('should disable start button when timer starts', () => {
    FocusTimer.init();
    FocusTimer.start();
    const startBtn = document.getElementById('timer-start-btn');
    expect(startBtn.disabled).toBe(true);
  });

  test('should enable stop button when timer starts', () => {
    FocusTimer.init();
    FocusTimer.start();
    const stopBtn = document.getElementById('timer-stop-btn');
    expect(stopBtn.disabled).toBe(false);
  });

  test('should decrement remaining time after 1 second', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    vi.advanceTimersByTime(1000);
    expect(FocusTimer.remaining).toBe(1499);
  });

  test('should decrement remaining time after 5 seconds', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    vi.advanceTimersByTime(5000);
    expect(FocusTimer.remaining).toBe(1495);
  });

  test('should update display after countdown', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    vi.advanceTimersByTime(1000);
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('24:59');
  });

  test('should not start again if already running', () => {
    FocusTimer.init();
    FocusTimer.start();
    const firstIntervalId = FocusTimer.intervalId;
    
    FocusTimer.start(); // Try to start again
    expect(FocusTimer.intervalId).toBe(firstIntervalId);
  });
});

describe('Stop operation', () => {
  test('should set isRunning to false when stopped', () => {
    FocusTimer.init();
    FocusTimer.start();
    FocusTimer.stop();
    expect(FocusTimer.isRunning).toBe(false);
  });

  test('should enable start button when timer stops', () => {
    FocusTimer.init();
    FocusTimer.start();
    FocusTimer.stop();
    const startBtn = document.getElementById('timer-start-btn');
    expect(startBtn.disabled).toBe(false);
  });

  test('should disable stop button when timer stops', () => {
    FocusTimer.init();
    FocusTimer.start();
    FocusTimer.stop();
    const stopBtn = document.getElementById('timer-stop-btn');
    expect(stopBtn.disabled).toBe(true);
  });

  test('should pause countdown at current time', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    vi.advanceTimersByTime(5000);
    FocusTimer.stop();
    const remainingAtStop = FocusTimer.remaining;
    
    vi.advanceTimersByTime(5000);
    expect(FocusTimer.remaining).toBe(remainingAtStop);
  });

  test('should clear interval when stopped', () => {
    FocusTimer.init();
    FocusTimer.start();
    expect(FocusTimer.intervalId).not.toBe(null);
    
    FocusTimer.stop();
    expect(FocusTimer.intervalId).toBe(null);
  });

  test('should not stop if not running', () => {
    FocusTimer.init();
    expect(() => {
      FocusTimer.stop();
    }).not.toThrow();
  });
});

describe('Reset operation', () => {
  test('should reset remaining time to 1500 seconds', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    vi.advanceTimersByTime(10000);
    FocusTimer.reset();
    expect(FocusTimer.remaining).toBe(1500);
  });

  test('should stop timer if running when reset', () => {
    FocusTimer.init();
    FocusTimer.start();
    FocusTimer.reset();
    expect(FocusTimer.isRunning).toBe(false);
  });

  test('should display "25:00" after reset', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    vi.advanceTimersByTime(10000);
    FocusTimer.reset();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('25:00');
  });

  test('should enable start button after reset', () => {
    FocusTimer.init();
    FocusTimer.start();
    FocusTimer.reset();
    const startBtn = document.getElementById('timer-start-btn');
    expect(startBtn.disabled).toBe(false);
  });

  test('should disable stop button after reset', () => {
    FocusTimer.init();
    FocusTimer.start();
    FocusTimer.reset();
    const stopBtn = document.getElementById('timer-stop-btn');
    expect(stopBtn.disabled).toBe(true);
  });

  test('should reset from stopped state', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    vi.advanceTimersByTime(5000);
    FocusTimer.stop();
    FocusTimer.reset();
    expect(FocusTimer.remaining).toBe(1500);
  });
});

// ============================================================================
// Test: Time formatting at boundaries
// **Validates: Requirements 2.7**
// ============================================================================

describe('Time formatting at boundaries', () => {
  test('should format 0 seconds as "00:00"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 0;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('00:00');
  });

  test('should format 1500 seconds (25 minutes) as "25:00"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 1500;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('25:00');
  });

  test('should format 59 seconds as "00:59"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 59;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('00:59');
  });

  test('should format 60 seconds (1 minute) as "01:00"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 60;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('01:00');
  });

  test('should format 61 seconds as "01:01"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 61;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('01:01');
  });

  test('should format 599 seconds as "09:59"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 599;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('09:59');
  });

  test('should format 600 seconds (10 minutes) as "10:00"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 600;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('10:00');
  });

  test('should format 1 second as "00:01"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 1;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('00:01');
  });

  test('should format 125 seconds as "02:05"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 125;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('02:05');
  });

  test('should format 1499 seconds as "24:59"', () => {
    FocusTimer.init();
    FocusTimer.remaining = 1499;
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('24:59');
  });

  test('should pad single-digit minutes with leading zero', () => {
    FocusTimer.init();
    FocusTimer.remaining = 540; // 9 minutes
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('09:00');
  });

  test('should pad single-digit seconds with leading zero', () => {
    FocusTimer.init();
    FocusTimer.remaining = 605; // 10:05
    FocusTimer.updateDisplay();
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('10:05');
  });
});

// ============================================================================
// Test: Countdown reaching zero
// **Validates: Requirements 2.5**
// ============================================================================

describe('Countdown reaching zero', () => {
  test('should call onComplete when countdown reaches zero', () => {
    FocusTimer.init();
    FocusTimer.remaining = 1; // Start at 1 second
    FocusTimer.start();
    
    vi.advanceTimersByTime(1000);
    expect(global.alert).toHaveBeenCalledWith('Focus session complete! Time for a break.');
  });

  test('should stop timer when countdown reaches zero', () => {
    FocusTimer.init();
    FocusTimer.remaining = 1;
    FocusTimer.start();
    
    vi.advanceTimersByTime(1000);
    expect(FocusTimer.isRunning).toBe(false);
  });

  test('should reset to 1500 seconds after completion', () => {
    FocusTimer.init();
    FocusTimer.remaining = 1;
    FocusTimer.start();
    
    vi.advanceTimersByTime(1000);
    expect(FocusTimer.remaining).toBe(1500);
  });

  test('should display "25:00" after completion', () => {
    FocusTimer.init();
    FocusTimer.remaining = 1;
    FocusTimer.start();
    
    vi.advanceTimersByTime(1000);
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('25:00');
  });

  test('should enable start button after completion', () => {
    FocusTimer.init();
    FocusTimer.remaining = 1;
    FocusTimer.start();
    
    vi.advanceTimersByTime(1000);
    const startBtn = document.getElementById('timer-start-btn');
    expect(startBtn.disabled).toBe(false);
  });

  test('should disable stop button after completion', () => {
    FocusTimer.init();
    FocusTimer.remaining = 1;
    FocusTimer.start();
    
    vi.advanceTimersByTime(1000);
    const stopBtn = document.getElementById('timer-stop-btn');
    expect(stopBtn.disabled).toBe(true);
  });

  test('should complete from full 25-minute countdown', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    // Advance by 1500 seconds (25 minutes)
    vi.advanceTimersByTime(1500000);
    expect(global.alert).toHaveBeenCalled();
    expect(FocusTimer.remaining).toBe(1500);
  });
});

// ============================================================================
// Test: Button state changes
// **Validates: Requirements 2.2, 2.3, 2.4**
// ============================================================================

describe('Button state changes', () => {
  test('should toggle button states when starting timer', () => {
    FocusTimer.init();
    const startBtn = document.getElementById('timer-start-btn');
    const stopBtn = document.getElementById('timer-stop-btn');
    
    expect(startBtn.disabled).toBe(false);
    expect(stopBtn.disabled).toBe(true);
    
    FocusTimer.start();
    
    expect(startBtn.disabled).toBe(true);
    expect(stopBtn.disabled).toBe(false);
  });

  test('should toggle button states when stopping timer', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    const startBtn = document.getElementById('timer-start-btn');
    const stopBtn = document.getElementById('timer-stop-btn');
    
    expect(startBtn.disabled).toBe(true);
    expect(stopBtn.disabled).toBe(false);
    
    FocusTimer.stop();
    
    expect(startBtn.disabled).toBe(false);
    expect(stopBtn.disabled).toBe(true);
  });

  test('should maintain correct button states after reset from running', () => {
    FocusTimer.init();
    FocusTimer.start();
    FocusTimer.reset();
    
    const startBtn = document.getElementById('timer-start-btn');
    const stopBtn = document.getElementById('timer-stop-btn');
    const resetBtn = document.getElementById('timer-reset-btn');
    
    expect(startBtn.disabled).toBe(false);
    expect(stopBtn.disabled).toBe(true);
    expect(resetBtn.disabled).toBe(false);
  });

  test('should maintain correct button states after reset from stopped', () => {
    FocusTimer.init();
    FocusTimer.start();
    
    vi.advanceTimersByTime(5000);
    FocusTimer.stop();
    FocusTimer.reset();
    
    const startBtn = document.getElementById('timer-start-btn');
    const stopBtn = document.getElementById('timer-stop-btn');
    
    expect(startBtn.disabled).toBe(false);
    expect(stopBtn.disabled).toBe(true);
  });

  test('should keep reset button always enabled', () => {
    FocusTimer.init();
    const resetBtn = document.getElementById('timer-reset-btn');
    
    expect(resetBtn.disabled).toBe(false);
    
    FocusTimer.start();
    expect(resetBtn.disabled).toBe(false);
    
    FocusTimer.stop();
    expect(resetBtn.disabled).toBe(false);
    
    FocusTimer.reset();
    expect(resetBtn.disabled).toBe(false);
  });

  test('should handle multiple start-stop cycles correctly', () => {
    FocusTimer.init();
    const startBtn = document.getElementById('timer-start-btn');
    const stopBtn = document.getElementById('timer-stop-btn');
    
    // Cycle 1
    FocusTimer.start();
    expect(startBtn.disabled).toBe(true);
    expect(stopBtn.disabled).toBe(false);
    
    FocusTimer.stop();
    expect(startBtn.disabled).toBe(false);
    expect(stopBtn.disabled).toBe(true);
    
    // Cycle 2
    FocusTimer.start();
    expect(startBtn.disabled).toBe(true);
    expect(stopBtn.disabled).toBe(false);
    
    FocusTimer.stop();
    expect(startBtn.disabled).toBe(false);
    expect(stopBtn.disabled).toBe(true);
  });
});

// ============================================================================
// Test: Widget initialization
// **Validates: Requirements 2.1**
// ============================================================================

describe('Widget initialization', () => {
  test('should select all required DOM elements', () => {
    FocusTimer.init();
    
    expect(FocusTimer.elements.display).not.toBe(null);
    expect(FocusTimer.elements.startBtn).not.toBe(null);
    expect(FocusTimer.elements.stopBtn).not.toBe(null);
    expect(FocusTimer.elements.resetBtn).not.toBe(null);
  });

  test('should attach event listeners to buttons', () => {
    FocusTimer.init();
    
    const startBtn = document.getElementById('timer-start-btn');
    const stopBtn = document.getElementById('timer-stop-btn');
    const resetBtn = document.getElementById('timer-reset-btn');
    
    // Verify buttons respond to clicks
    startBtn.click();
    expect(FocusTimer.isRunning).toBe(true);
    
    stopBtn.click();
    expect(FocusTimer.isRunning).toBe(false);
    
    FocusTimer.remaining = 100;
    resetBtn.click();
    expect(FocusTimer.remaining).toBe(1500);
  });

  test('should handle missing DOM elements gracefully', () => {
    // Remove elements
    document.getElementById('timer-display').remove();
    document.getElementById('timer-start-btn').remove();
    document.getElementById('timer-stop-btn').remove();
    document.getElementById('timer-reset-btn').remove();
    
    // Should not throw error
    expect(() => {
      FocusTimer.init();
    }).not.toThrow();
  });
});

// ============================================================================
// Test: Duration persistence methods
// **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 8.1, 8.2**
// ============================================================================

describe('Duration persistence - loadDuration()', () => {
  test('should load valid saved duration from Local Storage', () => {
    // Save a valid duration (30 minutes = 1800 seconds)
    StorageManager.save(StorageManager.KEYS.TIMER_DURATION, 1800);
    
    FocusTimer.init();
    FocusTimer.loadDuration();
    
    expect(FocusTimer.duration).toBe(1800);
    expect(FocusTimer.remaining).toBe(1800);
  });

  test('should use default 1500 seconds when no saved duration exists', () => {
    // Ensure no saved duration
    global.localStorage.clear();
    
    FocusTimer.init();
    FocusTimer.loadDuration();
    
    expect(FocusTimer.duration).toBe(1500);
    expect(FocusTimer.remaining).toBe(1500);
  });

  test('should reject duration below 60 seconds and use default', () => {
    // Save invalid duration (too low)
    StorageManager.save(StorageManager.KEYS.TIMER_DURATION, 30);
    
    FocusTimer.init();
    FocusTimer.loadDuration();
    
    expect(FocusTimer.duration).toBe(1500);
    expect(FocusTimer.remaining).toBe(1500);
  });

  test('should reject duration above 7200 seconds and use default', () => {
    // Save invalid duration (too high)
    StorageManager.save(StorageManager.KEYS.TIMER_DURATION, 8000);
    
    FocusTimer.init();
    FocusTimer.loadDuration();
    
    expect(FocusTimer.duration).toBe(1500);
    expect(FocusTimer.remaining).toBe(1500);
  });

  test('should reject non-numeric duration and use default', () => {
    // Save invalid duration (string)
    global.localStorage.setItem(StorageManager.KEYS.TIMER_DURATION, JSON.stringify('invalid'));
    
    FocusTimer.init();
    FocusTimer.loadDuration();
    
    expect(FocusTimer.duration).toBe(1500);
    expect(FocusTimer.remaining).toBe(1500);
  });

  test('should update display after loading duration', () => {
    // Save 45 minutes (2700 seconds)
    StorageManager.save(StorageManager.KEYS.TIMER_DURATION, 2700);
    
    FocusTimer.init();
    FocusTimer.loadDuration();
    
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('45:00');
  });

  test('should accept minimum valid duration (60 seconds)', () => {
    StorageManager.save(StorageManager.KEYS.TIMER_DURATION, 60);
    
    FocusTimer.init();
    FocusTimer.loadDuration();
    
    expect(FocusTimer.duration).toBe(60);
    expect(FocusTimer.remaining).toBe(60);
  });

  test('should accept maximum valid duration (7200 seconds)', () => {
    StorageManager.save(StorageManager.KEYS.TIMER_DURATION, 7200);
    
    FocusTimer.init();
    FocusTimer.loadDuration();
    
    expect(FocusTimer.duration).toBe(7200);
    expect(FocusTimer.remaining).toBe(7200);
  });
});

describe('Duration persistence - saveDuration()', () => {
  test('should save current duration to Local Storage', () => {
    FocusTimer.init();
    FocusTimer.duration = 1800;
    FocusTimer.saveDuration();
    
    const saved = StorageManager.load(StorageManager.KEYS.TIMER_DURATION);
    expect(saved).toBe(1800);
  });

  test('should handle storage errors gracefully', () => {
    FocusTimer.init();
    FocusTimer.duration = 1800;
    
    // Mock localStorage to throw error
    const originalSetItem = global.localStorage.setItem;
    global.localStorage.setItem = vi.fn(() => {
      throw new Error('Storage quota exceeded');
    });
    
    // Should not throw error
    expect(() => {
      FocusTimer.saveDuration();
    }).not.toThrow();
    
    // Restore original
    global.localStorage.setItem = originalSetItem;
  });

  test('should save different duration values correctly', () => {
    FocusTimer.init();
    
    // Save 15 minutes
    FocusTimer.duration = 900;
    FocusTimer.saveDuration();
    expect(StorageManager.load(StorageManager.KEYS.TIMER_DURATION)).toBe(900);
    
    // Save 45 minutes
    FocusTimer.duration = 2700;
    FocusTimer.saveDuration();
    expect(StorageManager.load(StorageManager.KEYS.TIMER_DURATION)).toBe(2700);
  });
});

// ============================================================================
// Test: Settings panel toggle functionality
// **Validates: Requirements 1.2, 9.3**
// ============================================================================

describe('Settings panel toggle', () => {
  beforeEach(() => {
    // Add settings elements to DOM
    const settingsBtn = document.createElement('button');
    settingsBtn.id = 'timer-settings-btn';
    settingsBtn.setAttribute('aria-label', 'Timer settings');
    document.body.appendChild(settingsBtn);
    
    const settingsPanel = document.createElement('div');
    settingsPanel.id = 'timer-settings-panel';
    settingsPanel.hidden = true;
    document.body.appendChild(settingsPanel);
  });

  test('should initialize with settingsVisible set to false', () => {
    FocusTimer.init();
    expect(FocusTimer.settingsVisible).toBe(false);
  });

  test('should select settings button and panel elements during init', () => {
    FocusTimer.init();
    expect(FocusTimer.elements.settingsBtn).not.toBe(null);
    expect(FocusTimer.elements.settingsPanel).not.toBe(null);
  });

  test('should show settings panel when toggleSettings is called from hidden state', () => {
    FocusTimer.init();
    expect(FocusTimer.settingsVisible).toBe(false);
    
    FocusTimer.toggleSettings();
    
    expect(FocusTimer.settingsVisible).toBe(true);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(false);
  });

  test('should hide settings panel when toggleSettings is called from visible state', () => {
    FocusTimer.init();
    FocusTimer.toggleSettings(); // Show
    
    expect(FocusTimer.settingsVisible).toBe(true);
    
    FocusTimer.toggleSettings(); // Hide
    
    expect(FocusTimer.settingsVisible).toBe(false);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(true);
  });

  test('should toggle settings panel multiple times correctly', () => {
    FocusTimer.init();
    
    // Toggle 1: Show
    FocusTimer.toggleSettings();
    expect(FocusTimer.settingsVisible).toBe(true);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(false);
    
    // Toggle 2: Hide
    FocusTimer.toggleSettings();
    expect(FocusTimer.settingsVisible).toBe(false);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(true);
    
    // Toggle 3: Show
    FocusTimer.toggleSettings();
    expect(FocusTimer.settingsVisible).toBe(true);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(false);
    
    // Toggle 4: Hide
    FocusTimer.toggleSettings();
    expect(FocusTimer.settingsVisible).toBe(false);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(true);
  });

  test('should attach click event listener to settings button', () => {
    FocusTimer.init();
    
    const settingsBtn = document.getElementById('timer-settings-btn');
    expect(FocusTimer.settingsVisible).toBe(false);
    
    settingsBtn.click();
    
    expect(FocusTimer.settingsVisible).toBe(true);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(false);
  });

  test('should handle missing settings panel gracefully', () => {
    // Remove settings panel
    document.getElementById('timer-settings-panel').remove();
    
    FocusTimer.init();
    
    // Should not throw error
    expect(() => {
      FocusTimer.toggleSettings();
    }).not.toThrow();
  });

  test('should handle missing settings button gracefully', () => {
    // Remove settings button
    document.getElementById('timer-settings-btn').remove();
    
    // Should not throw error during init
    expect(() => {
      FocusTimer.init();
    }).not.toThrow();
  });

  test('should return to original state after two toggles (idempotence)', () => {
    FocusTimer.init();
    
    const initialVisible = FocusTimer.settingsVisible;
    const initialHidden = FocusTimer.elements.settingsPanel.hidden;
    
    FocusTimer.toggleSettings();
    FocusTimer.toggleSettings();
    
    expect(FocusTimer.settingsVisible).toBe(initialVisible);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(initialHidden);
  });
});

// ============================================================================
// Test: Custom duration input validation
// **Validates: Requirements 3.2, 3.3, 3.4, 3.5, 6.1, 6.2, 6.3, 6.4, 6.5**
// ============================================================================

describe('Custom duration input validation - validateCustomInput()', () => {
  test('should return true for valid integer in range (1-120)', () => {
    FocusTimer.init();
    expect(FocusTimer.validateCustomInput(25)).toBe(true);
    expect(FocusTimer.validateCustomInput(1)).toBe(true);
    expect(FocusTimer.validateCustomInput(120)).toBe(true);
    expect(FocusTimer.validateCustomInput(60)).toBe(true);
  });

  test('should return false for NaN', () => {
    FocusTimer.init();
    expect(FocusTimer.validateCustomInput(NaN)).toBe(false);
  });

  test('should return false for non-integer (decimal)', () => {
    FocusTimer.init();
    expect(FocusTimer.validateCustomInput(25.5)).toBe(false);
    expect(FocusTimer.validateCustomInput(1.1)).toBe(false);
  });

  test('should return false for value less than 1', () => {
    FocusTimer.init();
    expect(FocusTimer.validateCustomInput(0)).toBe(false);
    expect(FocusTimer.validateCustomInput(-5)).toBe(false);
  });

  test('should return false for value greater than 120', () => {
    FocusTimer.init();
    expect(FocusTimer.validateCustomInput(121)).toBe(false);
    expect(FocusTimer.validateCustomInput(150)).toBe(false);
  });

  test('should accept boundary values (1 and 120)', () => {
    FocusTimer.init();
    expect(FocusTimer.validateCustomInput(1)).toBe(true);
    expect(FocusTimer.validateCustomInput(120)).toBe(true);
  });

  test('should reject values just outside boundaries (0 and 121)', () => {
    FocusTimer.init();
    expect(FocusTimer.validateCustomInput(0)).toBe(false);
    expect(FocusTimer.validateCustomInput(121)).toBe(false);
  });
});

// ============================================================================
// Test: Custom duration application
// **Validates: Requirements 3.1, 3.6, 3.7, 3.8, 6.1, 6.2, 6.3, 6.5**
// ============================================================================

describe('Custom duration application - applyCustomDuration()', () => {
  beforeEach(() => {
    // Add custom input elements to DOM
    const customInput = document.createElement('input');
    customInput.type = 'number';
    customInput.id = 'custom-duration-input';
    document.body.appendChild(customInput);
    
    const customApply = document.createElement('button');
    customApply.id = 'custom-apply-btn';
    document.body.appendChild(customApply);
    
    const settingsPanel = document.createElement('div');
    settingsPanel.id = 'timer-settings-panel';
    settingsPanel.hidden = false;
    document.body.appendChild(settingsPanel);
    
    const customDuration = document.createElement('div');
    customDuration.className = 'custom-duration';
    customDuration.appendChild(customInput);
    document.body.appendChild(customDuration);
  });

  test('should apply valid custom duration (45 minutes)', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '45';
    
    FocusTimer.applyCustomDuration();
    
    expect(FocusTimer.duration).toBe(2700); // 45 * 60
    expect(FocusTimer.remaining).toBe(2700);
  });

  test('should update display after applying valid custom duration', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '30';
    
    FocusTimer.applyCustomDuration();
    
    const display = document.getElementById('timer-display');
    expect(display.textContent).toBe('30:00');
  });

  test('should clear input field after successful application', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '45';
    
    FocusTimer.applyCustomDuration();
    
    expect(FocusTimer.elements.customInput.value).toBe('');
  });

  test('should hide settings panel after successful application', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '30';
    FocusTimer.settingsVisible = true;
    FocusTimer.elements.settingsPanel.hidden = false;
    
    FocusTimer.applyCustomDuration();
    
    expect(FocusTimer.settingsVisible).toBe(false);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(true);
  });

  test('should save duration to Local Storage after application', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '60';
    
    FocusTimer.applyCustomDuration();
    
    const saved = StorageManager.load(StorageManager.KEYS.TIMER_DURATION);
    expect(saved).toBe(3600); // 60 * 60
  });

  test('should display error message for invalid input (non-numeric)', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = 'abc';
    
    FocusTimer.applyCustomDuration();
    
    const errorElement = document.getElementById('custom-input-error');
    expect(errorElement).not.toBe(null);
    expect(errorElement.textContent).toBe('Please enter a number between 1 and 120');
    expect(errorElement.style.display).toBe('block');
  });

  test('should display error message for value below minimum (0)', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '0';
    
    FocusTimer.applyCustomDuration();
    
    const errorElement = document.getElementById('custom-input-error');
    expect(errorElement.textContent).toBe('Please enter a number between 1 and 120');
  });

  test('should display error message for value above maximum (150)', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '150';
    
    FocusTimer.applyCustomDuration();
    
    const errorElement = document.getElementById('custom-input-error');
    expect(errorElement.textContent).toBe('Please enter a number between 1 and 120');
  });

  test('should apply error styling to input field for invalid input', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '150';
    
    FocusTimer.applyCustomDuration();
    
    expect(FocusTimer.elements.customInput.classList.contains('input-error')).toBe(true);
  });

  test('should maintain focus on input field after invalid input', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '150';
    
    // Mock focus method
    const focusSpy = vi.spyOn(FocusTimer.elements.customInput, 'focus');
    
    FocusTimer.applyCustomDuration();
    
    expect(focusSpy).toHaveBeenCalled();
  });

  test('should not change duration for invalid input', () => {
    FocusTimer.init();
    const originalDuration = FocusTimer.duration;
    FocusTimer.elements.customInput.value = '150';
    
    FocusTimer.applyCustomDuration();
    
    expect(FocusTimer.duration).toBe(originalDuration);
  });

  test('should keep settings panel visible for invalid input', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '150';
    FocusTimer.settingsVisible = true;
    FocusTimer.elements.settingsPanel.hidden = false;
    
    FocusTimer.applyCustomDuration();
    
    expect(FocusTimer.settingsVisible).toBe(true);
    expect(FocusTimer.elements.settingsPanel.hidden).toBe(false);
  });

  test('should clear error styling after successful application', () => {
    FocusTimer.init();
    
    // First, apply invalid input to add error styling
    FocusTimer.elements.customInput.value = '150';
    FocusTimer.applyCustomDuration();
    expect(FocusTimer.elements.customInput.classList.contains('input-error')).toBe(true);
    
    // Then, apply valid input
    FocusTimer.elements.customInput.value = '30';
    FocusTimer.applyCustomDuration();
    
    expect(FocusTimer.elements.customInput.classList.contains('input-error')).toBe(false);
  });

  test('should hide error message after successful application', () => {
    FocusTimer.init();
    
    // First, apply invalid input to show error
    FocusTimer.elements.customInput.value = '150';
    FocusTimer.applyCustomDuration();
    
    const errorElement = document.getElementById('custom-input-error');
    expect(errorElement.style.display).toBe('block');
    
    // Then, apply valid input
    FocusTimer.elements.customInput.value = '30';
    FocusTimer.applyCustomDuration();
    
    expect(errorElement.style.display).toBe('none');
  });

  test('should apply minimum valid duration (1 minute)', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '1';
    
    FocusTimer.applyCustomDuration();
    
    expect(FocusTimer.duration).toBe(60);
    expect(FocusTimer.remaining).toBe(60);
  });

  test('should apply maximum valid duration (120 minutes)', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '120';
    
    FocusTimer.applyCustomDuration();
    
    expect(FocusTimer.duration).toBe(7200);
    expect(FocusTimer.remaining).toBe(7200);
  });

  test('should reject decimal input (25.5)', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '25.5';
    
    FocusTimer.applyCustomDuration();
    
    const errorElement = document.getElementById('custom-input-error');
    expect(errorElement.textContent).toBe('Please enter a number between 1 and 120');
  });

  test('should attach click event listener to Apply button', () => {
    FocusTimer.init();
    
    FocusTimer.elements.customInput.value = '45';
    FocusTimer.elements.customApply.click();
    
    expect(FocusTimer.duration).toBe(2700);
  });

  test('should handle empty input field', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '';
    
    FocusTimer.applyCustomDuration();
    
    const errorElement = document.getElementById('custom-input-error');
    expect(errorElement.textContent).toBe('Please enter a number between 1 and 120');
  });

  test('should handle negative input', () => {
    FocusTimer.init();
    FocusTimer.elements.customInput.value = '-10';
    
    FocusTimer.applyCustomDuration();
    
    const errorElement = document.getElementById('custom-input-error');
    expect(errorElement.textContent).toBe('Please enter a number between 1 and 120');
  });
});
