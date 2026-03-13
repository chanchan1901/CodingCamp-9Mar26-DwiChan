// Property-Based Tests for Greeting Widget
// Feature: productivity-dashboard
// Tests time formatting, date formatting, and greeting time range correctness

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
let GreetingWidget;

beforeEach(() => {
  // Create a new JSDOM instance
  dom = new JSDOM(`
    <!DOCTYPE html>
    <html>
      <body>
        <h1 id="greeting-message"></h1>
        <p id="current-time"></p>
        <p id="current-date"></p>
      </body>
    </html>
  `, {
    url: 'http://localhost',
    pretendToBeVisual: true
  });
  
  // Set up global context
  global.window = dom.window;
  global.document = dom.window.document;
  global.localStorage = dom.window.localStorage;
  
  // Execute app.js code in the context to get GreetingWidget
  const script = new dom.window.Function(appJsCode + '; return GreetingWidget;');
  GreetingWidget = script();
  
  // Initialize GreetingWidget
  GreetingWidget.init();
});

// ============================================================================
// Arbitraries (Generators) for Property-Based Testing
// ============================================================================

/**
 * Generate arbitrary Date objects
 * Range: 2000-01-01 to 2099-12-31
 */
const dateArbitrary = fc.date({
  min: new Date('2000-01-01'),
  max: new Date('2099-12-31')
});

/**
 * Generate arbitrary hours (0-23)
 */
const hourArbitrary = fc.integer({ min: 0, max: 23 });

/**
 * Generate arbitrary minutes (0-59)
 */
const minuteArbitrary = fc.integer({ min: 0, max: 59 });

// ============================================================================
// Property 1: Time Format Correctness
// ============================================================================

describe('Property 1: Time Format Correctness', () => {
  /**
   * **Validates: Requirements 1.1**
   * 
   * For any Date object, the time formatting function should produce a valid 
   * 12-hour format string with AM/PM indicator (e.g., "3:45 PM", "11:30 AM").
   */
  test('formatTime produces valid 12-hour format with AM/PM', () => {
    fc.assert(
      fc.property(dateArbitrary, (date) => {
        // Format the time
        const formatted = GreetingWidget.formatTime(date);
        
        // Verify format matches pattern: H:MM AM/PM or HH:MM AM/PM
        const timePattern = /^(1[0-2]|[1-9]):[0-5][0-9] (AM|PM)$/;
        expect(formatted).toMatch(timePattern);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('formatTime handles midnight correctly (12:XX AM)', () => {
    fc.assert(
      fc.property(minuteArbitrary, (minute) => {
        // Create date at midnight
        const date = new Date(2024, 0, 1, 0, minute);
        
        // Format the time
        const formatted = GreetingWidget.formatTime(date);
        
        // Verify it shows 12:XX AM (not 0:XX AM)
        expect(formatted.startsWith('12:')).toBe(true);
        expect(formatted.endsWith(' AM')).toBe(true);
        
        return true;
      }),
      { numRuns: 60 }
    );
  });

  test('formatTime handles noon correctly (12:XX PM)', () => {
    fc.assert(
      fc.property(minuteArbitrary, (minute) => {
        // Create date at noon
        const date = new Date(2024, 0, 1, 12, minute);
        
        // Format the time
        const formatted = GreetingWidget.formatTime(date);
        
        // Verify it shows 12:XX PM
        expect(formatted.startsWith('12:')).toBe(true);
        expect(formatted.endsWith(' PM')).toBe(true);
        
        return true;
      }),
      { numRuns: 60 }
    );
  });

  test('formatTime pads minutes with leading zero', () => {
    fc.assert(
      fc.property(hourArbitrary, fc.integer({ min: 0, max: 9 }), (hour, minute) => {
        // Create date with single-digit minute
        const date = new Date(2024, 0, 1, hour, minute);
        
        // Format the time
        const formatted = GreetingWidget.formatTime(date);
        
        // Extract minutes part (between : and space)
        const minutesPart = formatted.split(':')[1].split(' ')[0];
        
        // Verify minutes are zero-padded (always 2 digits)
        expect(minutesPart.length).toBe(2);
        expect(minutesPart).toBe(minute.toString().padStart(2, '0'));
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('formatTime uses AM for hours 0-11', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 11 }), minuteArbitrary, (hour, minute) => {
        // Create date in AM range
        const date = new Date(2024, 0, 1, hour, minute);
        
        // Format the time
        const formatted = GreetingWidget.formatTime(date);
        
        // Verify it ends with AM
        expect(formatted.endsWith(' AM')).toBe(true);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('formatTime uses PM for hours 12-23', () => {
    fc.assert(
      fc.property(fc.integer({ min: 12, max: 23 }), minuteArbitrary, (hour, minute) => {
        // Create date in PM range
        const date = new Date(2024, 0, 1, hour, minute);
        
        // Format the time
        const formatted = GreetingWidget.formatTime(date);
        
        // Verify it ends with PM
        expect(formatted.endsWith(' PM')).toBe(true);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('formatTime converts 24-hour to 12-hour correctly', () => {
    const testCases = [
      { hour: 0, minute: 0, expected: '12:00 AM' },
      { hour: 1, minute: 30, expected: '1:30 AM' },
      { hour: 11, minute: 59, expected: '11:59 AM' },
      { hour: 12, minute: 0, expected: '12:00 PM' },
      { hour: 13, minute: 15, expected: '1:15 PM' },
      { hour: 23, minute: 59, expected: '11:59 PM' }
    ];

    testCases.forEach(({ hour, minute, expected }) => {
      const date = new Date(2024, 0, 1, hour, minute);
      const formatted = GreetingWidget.formatTime(date);
      expect(formatted).toBe(expected);
    });
  });
});

// ============================================================================
// Property 2: Date Format Correctness
// ============================================================================

describe('Property 2: Date Format Correctness', () => {
  /**
   * **Validates: Requirements 1.2**
   * 
   * For any Date object, the date formatting function should produce a readable 
   * format string containing day of week, month, day, and year.
   */
  test('formatDate produces readable format with all components', () => {
    fc.assert(
      fc.property(dateArbitrary, (date) => {
        // Format the date
        const formatted = GreetingWidget.formatDate(date);
        
        // Verify format contains expected components
        // Pattern: DayOfWeek, Month Day, Year
        // Example: "Monday, January 15, 2024"
        const datePattern = /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), (January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}$/;
        expect(formatted).toMatch(datePattern);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('formatDate includes correct day of week', () => {
    fc.assert(
      fc.property(dateArbitrary, (date) => {
        // Format the date
        const formatted = GreetingWidget.formatDate(date);
        
        // Get expected day of week
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const expectedDay = daysOfWeek[date.getDay()];
        
        // Verify formatted string starts with correct day
        expect(formatted.startsWith(expectedDay)).toBe(true);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('formatDate includes correct month name', () => {
    fc.assert(
      fc.property(dateArbitrary, (date) => {
        // Format the date
        const formatted = GreetingWidget.formatDate(date);
        
        // Get expected month
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];
        const expectedMonth = months[date.getMonth()];
        
        // Verify formatted string contains correct month
        expect(formatted).toContain(expectedMonth);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('formatDate includes correct day of month', () => {
    fc.assert(
      fc.property(dateArbitrary, (date) => {
        // Format the date
        const formatted = GreetingWidget.formatDate(date);
        
        // Get expected day
        const expectedDay = date.getDate().toString();
        
        // Verify formatted string contains correct day
        // Use regex to match day as a standalone number
        const dayPattern = new RegExp(`\\b${expectedDay}\\b`);
        expect(formatted).toMatch(dayPattern);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('formatDate includes correct year', () => {
    fc.assert(
      fc.property(dateArbitrary, (date) => {
        // Format the date
        const formatted = GreetingWidget.formatDate(date);
        
        // Get expected year
        const expectedYear = date.getFullYear().toString();
        
        // Verify formatted string ends with correct year
        expect(formatted.endsWith(expectedYear)).toBe(true);
        
        return true;
      }),
      { numRuns: 200 }
    );
  });

  test('formatDate handles all months correctly', () => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    months.forEach((monthName, monthIndex) => {
      const date = new Date(2024, monthIndex, 15);
      const formatted = GreetingWidget.formatDate(date);
      
      // Verify month name appears in formatted string
      expect(formatted).toContain(monthName);
    });
  });

  test('formatDate handles all days of week correctly', () => {
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    // Use dates that fall on each day of the week
    // January 7-13, 2024 covers all days (Sunday to Saturday)
    daysOfWeek.forEach((dayName, dayIndex) => {
      const date = new Date(2024, 0, 7 + dayIndex); // Jan 7-13, 2024
      const formatted = GreetingWidget.formatDate(date);
      
      // Verify day name appears at start of formatted string
      expect(formatted.startsWith(dayName)).toBe(true);
    });
  });

  test('formatDate handles edge dates correctly', () => {
    const testCases = [
      { date: new Date(2024, 0, 1), description: 'First day of year' },
      { date: new Date(2024, 11, 31), description: 'Last day of year' },
      { date: new Date(2024, 1, 29), description: 'Leap year Feb 29' },
      { date: new Date(2000, 0, 1), description: 'Y2K' },
      { date: new Date(2099, 11, 31), description: 'Far future date' }
    ];

    testCases.forEach(({ date }) => {
      const formatted = GreetingWidget.formatDate(date);
      
      // Verify format is valid
      const datePattern = /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), (January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}$/;
      expect(formatted).toMatch(datePattern);
    });
  });
});

// ============================================================================
// Property 3: Greeting Time Range Correctness
// ============================================================================

describe('Property 3: Greeting Time Range Correctness', () => {
  /**
   * **Validates: Requirements 1.3, 1.4, 1.5, 1.6**
   * 
   * For any hour (0-23), the greeting function should return the correct greeting:
   * - "Good Morning" for 5-11
   * - "Good Afternoon" for 12-16
   * - "Good Evening" for 17-20
   * - "Good Night" for 21-4
   */
  test('getGreeting returns correct greeting for all hours', () => {
    fc.assert(
      fc.property(hourArbitrary, (hour) => {
        // Get greeting for hour
        const greeting = GreetingWidget.getGreeting(hour);
        
        // Verify greeting matches expected value based on hour
        if (hour >= 5 && hour <= 11) {
          expect(greeting).toBe('Good Morning');
        } else if (hour >= 12 && hour <= 16) {
          expect(greeting).toBe('Good Afternoon');
        } else if (hour >= 17 && hour <= 20) {
          expect(greeting).toBe('Good Evening');
        } else {
          // hour is 21-23 or 0-4
          expect(greeting).toBe('Good Night');
        }
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('getGreeting returns "Good Morning" for hours 5-11', () => {
    fc.assert(
      fc.property(fc.integer({ min: 5, max: 11 }), (hour) => {
        const greeting = GreetingWidget.getGreeting(hour);
        expect(greeting).toBe('Good Morning');
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('getGreeting returns "Good Afternoon" for hours 12-16', () => {
    fc.assert(
      fc.property(fc.integer({ min: 12, max: 16 }), (hour) => {
        const greeting = GreetingWidget.getGreeting(hour);
        expect(greeting).toBe('Good Afternoon');
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('getGreeting returns "Good Evening" for hours 17-20', () => {
    fc.assert(
      fc.property(fc.integer({ min: 17, max: 20 }), (hour) => {
        const greeting = GreetingWidget.getGreeting(hour);
        expect(greeting).toBe('Good Evening');
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('getGreeting returns "Good Night" for hours 21-23', () => {
    fc.assert(
      fc.property(fc.integer({ min: 21, max: 23 }), (hour) => {
        const greeting = GreetingWidget.getGreeting(hour);
        expect(greeting).toBe('Good Night');
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('getGreeting returns "Good Night" for hours 0-4', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 4 }), (hour) => {
        const greeting = GreetingWidget.getGreeting(hour);
        expect(greeting).toBe('Good Night');
        return true;
      }),
      { numRuns: 50 }
    );
  });

  test('getGreeting handles boundary hours correctly', () => {
    const boundaryTests = [
      { hour: 4, expected: 'Good Night' },
      { hour: 5, expected: 'Good Morning' },
      { hour: 11, expected: 'Good Morning' },
      { hour: 12, expected: 'Good Afternoon' },
      { hour: 16, expected: 'Good Afternoon' },
      { hour: 17, expected: 'Good Evening' },
      { hour: 20, expected: 'Good Evening' },
      { hour: 21, expected: 'Good Night' },
      { hour: 23, expected: 'Good Night' },
      { hour: 0, expected: 'Good Night' }
    ];

    boundaryTests.forEach(({ hour, expected }) => {
      const greeting = GreetingWidget.getGreeting(hour);
      expect(greeting).toBe(expected);
    });
  });

  test('getGreeting is deterministic for same hour', () => {
    fc.assert(
      fc.property(hourArbitrary, (hour) => {
        // Call getGreeting multiple times with same hour
        const greeting1 = GreetingWidget.getGreeting(hour);
        const greeting2 = GreetingWidget.getGreeting(hour);
        const greeting3 = GreetingWidget.getGreeting(hour);
        
        // Verify all calls return same result
        expect(greeting1).toBe(greeting2);
        expect(greeting2).toBe(greeting3);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('getGreeting only returns valid greeting strings', () => {
    fc.assert(
      fc.property(hourArbitrary, (hour) => {
        const greeting = GreetingWidget.getGreeting(hour);
        
        // Verify greeting is one of the four valid options
        const validGreetings = ['Good Morning', 'Good Afternoon', 'Good Evening', 'Good Night'];
        expect(validGreetings).toContain(greeting);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('getGreeting covers all 24 hours without gaps', () => {
    // Verify every hour from 0-23 returns a greeting
    for (let hour = 0; hour < 24; hour++) {
      const greeting = GreetingWidget.getGreeting(hour);
      expect(greeting).toBeTruthy();
      expect(typeof greeting).toBe('string');
      expect(greeting.length).toBeGreaterThan(0);
    }
  });
});
