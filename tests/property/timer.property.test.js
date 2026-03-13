// Property-Based Tests for Focus Timer Operations
// Feature: productivity-dashboard
// Tests timer format correctness and timer state transitions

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
let FocusTimer;

beforeEach(() => {
  // Create a new JSDOM instance
  dom = new JSDOM(`
    <!DOCTYPE html>
    <html>
      <body>
        <div id="timer-display">25:00</div>
        <button id="timer-start-btn">Start</button>
        <button id="timer-stop-btn">Stop</button>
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
  global.alert = () => {}; // Mock alert
  
  // Execute app.js code in the context to get FocusTimer
  const script = new dom.window.Function(appJsCode + '; return FocusTimer;');
  FocusTimer = script();
  
  // Initialize FocusTimer
  FocusTimer.init();
});

// ============================================================================
// Arbitraries (Generators) for Property-Based Testing
// ============================================================================

/**
 * Generate arbitrary seconds in timer range (0-1500)
 * 1500 seconds = 25 minutes (max timer duration)
 */
const timerSecondsArbitrary = fc.integer({ min: 0, max: 1500 });

/**
 * Generate arbitrary timer state objects
 */
const timerStateArbitrary = fc.record({
  remaining: timerSecondsArbitrary,
  isRunning: fc.boolean()
});

// ============================================================================
// Property 4: Timer Format Correctness
// ============================================================================

describe('Property 4: Timer Format Correctness', () => {
  /**
   * **Validates: Requirements 2.7**
   * 
   * For any number of seconds (0-1500), the timer formatting function should 
   * produce a valid MM:SS format string where MM is 00-25 and SS is 00-59.
   */
  test('timer display produces valid MM:SS format for all valid seconds', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set timer to specific seconds
        FocusTimer.remaining = seconds;
        
        // Update display
        FocusTimer.updateDisplay();
        
        // Get displayed text
        const displayed = FocusTimer.elements.display.textContent;
        
        // Verify format matches MM:SS pattern
        const timePattern = /^\d{2}:\d{2}$/;
        expect(displayed).toMatch(timePattern);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('timer format has minutes in range 00-25', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set timer to specific seconds
        FocusTimer.remaining = seconds;
        
        // Update display
        FocusTimer.updateDisplay();
        
        // Get displayed text and extract minutes
        const displayed = FocusTimer.elements.display.textContent;
        const minutes = parseInt(displayed.split(':')[0], 10);
        
        // Verify minutes are in valid range (0-25)
        expect(minutes).toBeGreaterThanOrEqual(0);
        expect(minutes).toBeLessThanOrEqual(25);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('timer format has seconds in range 00-59', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set timer to specific seconds
        FocusTimer.remaining = seconds;
        
        // Update display
        FocusTimer.updateDisplay();
        
        // Get displayed text and extract seconds
        const displayed = FocusTimer.elements.display.textContent;
        const secs = parseInt(displayed.split(':')[1], 10);
        
        // Verify seconds are in valid range (0-59)
        expect(secs).toBeGreaterThanOrEqual(0);
        expect(secs).toBeLessThanOrEqual(59);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('timer format pads minutes with leading zero', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 9 }), fc.integer({ min: 0, max: 59 }), (minutes, seconds) => {
        // Calculate total seconds for single-digit minutes
        const totalSeconds = minutes * 60 + seconds;
        
        // Set timer
        FocusTimer.remaining = totalSeconds;
        
        // Update display
        FocusTimer.updateDisplay();
        
        // Get displayed text
        const displayed = FocusTimer.elements.display.textContent;
        const minutesPart = displayed.split(':')[0];
        
        // Verify minutes are zero-padded (always 2 digits)
        expect(minutesPart.length).toBe(2);
        expect(minutesPart).toBe(minutes.toString().padStart(2, '0'));
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('timer format pads seconds with leading zero', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 25 }), fc.integer({ min: 0, max: 9 }), (minutes, seconds) => {
        // Calculate total seconds for single-digit seconds
        const totalSeconds = minutes * 60 + seconds;
        
        // Set timer
        FocusTimer.remaining = totalSeconds;
        
        // Update display
        FocusTimer.updateDisplay();
        
        // Get displayed text
        const displayed = FocusTimer.elements.display.textContent;
        const secondsPart = displayed.split(':')[1];
        
        // Verify seconds are zero-padded (always 2 digits)
        expect(secondsPart.length).toBe(2);
        expect(secondsPart).toBe(seconds.toString().padStart(2, '0'));
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('timer format correctly converts seconds to MM:SS', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (totalSeconds) => {
        // Set timer
        FocusTimer.remaining = totalSeconds;
        
        // Update display
        FocusTimer.updateDisplay();
        
        // Get displayed text
        const displayed = FocusTimer.elements.display.textContent;
        const [minutesStr, secondsStr] = displayed.split(':');
        
        // Calculate expected values
        const expectedMinutes = Math.floor(totalSeconds / 60);
        const expectedSeconds = totalSeconds % 60;
        
        // Verify conversion is correct
        expect(parseInt(minutesStr, 10)).toBe(expectedMinutes);
        expect(parseInt(secondsStr, 10)).toBe(expectedSeconds);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('timer format handles boundary values correctly', () => {
    const testCases = [
      { seconds: 0, expected: '00:00' },
      { seconds: 1, expected: '00:01' },
      { seconds: 59, expected: '00:59' },
      { seconds: 60, expected: '01:00' },
      { seconds: 61, expected: '01:01' },
      { seconds: 599, expected: '09:59' },
      { seconds: 600, expected: '10:00' },
      { seconds: 1499, expected: '24:59' },
      { seconds: 1500, expected: '25:00' }
    ];

    testCases.forEach(({ seconds, expected }) => {
      FocusTimer.remaining = seconds;
      FocusTimer.updateDisplay();
      const displayed = FocusTimer.elements.display.textContent;
      expect(displayed).toBe(expected);
    });
  });

  test('timer format is deterministic for same input', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set timer and update display multiple times
        FocusTimer.remaining = seconds;
        FocusTimer.updateDisplay();
        const display1 = FocusTimer.elements.display.textContent;
        
        FocusTimer.updateDisplay();
        const display2 = FocusTimer.elements.display.textContent;
        
        FocusTimer.updateDisplay();
        const display3 = FocusTimer.elements.display.textContent;
        
        // Verify all displays are identical
        expect(display1).toBe(display2);
        expect(display2).toBe(display3);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });
});

// ============================================================================
// Property 5: Timer State Transitions
// ============================================================================

describe('Property 5: Timer State Transitions', () => {
  /**
   * **Validates: Requirements 2.2, 2.3, 2.4, 2.7**
   * 
   * For any timer state, applying start, stop, or reset operations should 
   * result in the correct state: start sets isRunning to true, stop sets 
   * isRunning to false, and reset returns remaining to 1500.
   */
  test('start operation sets isRunning to true', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set initial state (not running)
        FocusTimer.remaining = seconds;
        FocusTimer.isRunning = false;
        
        // Start timer
        FocusTimer.start();
        
        // Verify isRunning is true
        expect(FocusTimer.isRunning).toBe(true);
        
        // Clean up interval
        FocusTimer.stop();
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('stop operation sets isRunning to false', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set initial state (running)
        FocusTimer.remaining = seconds;
        FocusTimer.isRunning = true;
        FocusTimer.intervalId = setInterval(() => {}, 1000); // Mock interval
        
        // Stop timer
        FocusTimer.stop();
        
        // Verify isRunning is false
        expect(FocusTimer.isRunning).toBe(false);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('reset operation returns remaining to 1500', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, fc.boolean(), (seconds, running) => {
        // Set initial state
        FocusTimer.remaining = seconds;
        FocusTimer.isRunning = running;
        if (running) {
          FocusTimer.intervalId = setInterval(() => {}, 1000); // Mock interval
        }
        
        // Reset timer
        FocusTimer.reset();
        
        // Verify remaining is 1500 (25 minutes)
        expect(FocusTimer.remaining).toBe(1500);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('reset operation stops timer if running', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set initial state (running)
        FocusTimer.remaining = seconds;
        FocusTimer.isRunning = true;
        FocusTimer.intervalId = setInterval(() => {}, 1000); // Mock interval
        
        // Reset timer
        FocusTimer.reset();
        
        // Verify timer is stopped
        expect(FocusTimer.isRunning).toBe(false);
        expect(FocusTimer.intervalId).toBeNull();
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('start operation is idempotent when already running', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set initial state (running)
        FocusTimer.remaining = seconds;
        FocusTimer.isRunning = true;
        const mockInterval = setInterval(() => {}, 1000);
        FocusTimer.intervalId = mockInterval;
        
        // Try to start again
        FocusTimer.start();
        
        // Verify state unchanged
        expect(FocusTimer.isRunning).toBe(true);
        expect(FocusTimer.intervalId).toBe(mockInterval);
        
        // Clean up
        FocusTimer.stop();
        
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('stop operation is idempotent when already stopped', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set initial state (stopped)
        FocusTimer.remaining = seconds;
        FocusTimer.isRunning = false;
        FocusTimer.intervalId = null;
        
        // Try to stop again
        FocusTimer.stop();
        
        // Verify state unchanged
        expect(FocusTimer.isRunning).toBe(false);
        expect(FocusTimer.intervalId).toBeNull();
        
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('start then stop preserves remaining time', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Skip if seconds is 0 (would trigger completion)
        fc.pre(seconds > 0);
        
        // Set initial state
        FocusTimer.remaining = seconds;
        FocusTimer.isRunning = false;
        
        // Start then immediately stop
        FocusTimer.start();
        FocusTimer.stop();
        
        // Verify remaining time is preserved (or decreased by at most 1 second)
        expect(FocusTimer.remaining).toBeGreaterThanOrEqual(seconds - 1);
        expect(FocusTimer.remaining).toBeLessThanOrEqual(seconds);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('reset after start returns to initial state', () => {
    fc.assert(
      fc.property(timerSecondsArbitrary, (seconds) => {
        // Set initial state and start
        FocusTimer.remaining = seconds;
        FocusTimer.start();
        
        // Reset
        FocusTimer.reset();
        
        // Verify back to initial state
        expect(FocusTimer.remaining).toBe(1500);
        expect(FocusTimer.isRunning).toBe(false);
        expect(FocusTimer.intervalId).toBeNull();
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('state transitions maintain valid timer state', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.oneof(
            fc.constant('start'),
            fc.constant('stop'),
            fc.constant('reset')
          ),
          { minLength: 1, maxLength: 10 }
        ),
        (operations) => {
          // Reset to known state
          FocusTimer.reset();
          
          // Apply operations
          operations.forEach(op => {
            if (op === 'start') {
              FocusTimer.start();
            } else if (op === 'stop') {
              FocusTimer.stop();
            } else if (op === 'reset') {
              FocusTimer.reset();
            }
          });
          
          // Verify state is valid
          expect(FocusTimer.remaining).toBeGreaterThanOrEqual(0);
          expect(FocusTimer.remaining).toBeLessThanOrEqual(1500);
          expect(typeof FocusTimer.isRunning).toBe('boolean');
          
          // Clean up
          if (FocusTimer.isRunning) {
            FocusTimer.stop();
          }
          
          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  test('button states reflect timer state after transitions', () => {
    fc.assert(
      fc.property(fc.boolean(), (shouldStart) => {
        // Reset to known state
        FocusTimer.reset();
        
        if (shouldStart) {
          // Start timer
          FocusTimer.start();
          
          // Verify button states for running timer
          expect(FocusTimer.elements.startBtn.disabled).toBe(true);
          expect(FocusTimer.elements.stopBtn.disabled).toBe(false);
          
          // Clean up
          FocusTimer.stop();
        } else {
          // Keep timer stopped
          
          // Verify button states for stopped timer
          expect(FocusTimer.elements.startBtn.disabled).toBe(false);
          expect(FocusTimer.elements.stopBtn.disabled).toBe(true);
        }
        
        return true;
      }),
      { numRuns: 100 }
    );
  });
});
