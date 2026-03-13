// Unit Tests for Greeting Widget
// Feature: productivity-dashboard
// Tests specific examples and edge cases for Greeting Widget functionality

import { describe, test, expect, beforeEach } from 'vitest';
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
        <div id="greeting-message"></div>
        <div id="current-time"></div>
        <div id="current-date"></div>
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
  const script = new dom.window.Function(appJsCode + '; return { GreetingWidget };');
  const modules = script();
  GreetingWidget = modules.GreetingWidget;
});

// ============================================================================
// Test: Greeting at boundary hours
// **Validates: Requirements 1.3, 1.4, 1.5, 1.6**
// ============================================================================

describe('Greeting at boundary hours', () => {
  test('should return "Good Night" at 4 AM (boundary before morning)', () => {
    const greeting = GreetingWidget.getGreeting(4);
    expect(greeting).toBe('Good Night');
  });

  test('should return "Good Morning" at 5 AM (morning start boundary)', () => {
    const greeting = GreetingWidget.getGreeting(5);
    expect(greeting).toBe('Good Morning');
  });

  test('should return "Good Morning" at 11 AM (morning end boundary)', () => {
    const greeting = GreetingWidget.getGreeting(11);
    expect(greeting).toBe('Good Morning');
  });

  test('should return "Good Afternoon" at 12 PM (afternoon start boundary)', () => {
    const greeting = GreetingWidget.getGreeting(12);
    expect(greeting).toBe('Good Afternoon');
  });

  test('should return "Good Afternoon" at 4 PM (afternoon end boundary)', () => {
    const greeting = GreetingWidget.getGreeting(16);
    expect(greeting).toBe('Good Afternoon');
  });

  test('should return "Good Evening" at 5 PM (evening start boundary)', () => {
    const greeting = GreetingWidget.getGreeting(17);
    expect(greeting).toBe('Good Evening');
  });

  test('should return "Good Evening" at 8 PM (evening end boundary)', () => {
    const greeting = GreetingWidget.getGreeting(20);
    expect(greeting).toBe('Good Evening');
  });

  test('should return "Good Night" at 9 PM (night start boundary)', () => {
    const greeting = GreetingWidget.getGreeting(21);
    expect(greeting).toBe('Good Night');
  });

  test('should return "Good Night" at midnight (0 hours)', () => {
    const greeting = GreetingWidget.getGreeting(0);
    expect(greeting).toBe('Good Night');
  });

  test('should return "Good Night" at 3 AM', () => {
    const greeting = GreetingWidget.getGreeting(3);
    expect(greeting).toBe('Good Night');
  });

  test('should return "Good Morning" at 8 AM (mid-morning)', () => {
    const greeting = GreetingWidget.getGreeting(8);
    expect(greeting).toBe('Good Morning');
  });

  test('should return "Good Afternoon" at 2 PM (mid-afternoon)', () => {
    const greeting = GreetingWidget.getGreeting(14);
    expect(greeting).toBe('Good Afternoon');
  });

  test('should return "Good Evening" at 6 PM (mid-evening)', () => {
    const greeting = GreetingWidget.getGreeting(18);
    expect(greeting).toBe('Good Evening');
  });

  test('should return "Good Night" at 11 PM (late night)', () => {
    const greeting = GreetingWidget.getGreeting(23);
    expect(greeting).toBe('Good Night');
  });
});

// ============================================================================
// Test: Time formatting with specific times
// **Validates: Requirements 1.1**
// ============================================================================

describe('Time formatting with specific times', () => {
  test('should format midnight as "12:00 AM"', () => {
    const date = new Date(2024, 0, 1, 0, 0, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('12:00 AM');
  });

  test('should format 1:00 AM correctly', () => {
    const date = new Date(2024, 0, 1, 1, 0, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('1:00 AM');
  });

  test('should format 11:59 AM correctly', () => {
    const date = new Date(2024, 0, 1, 11, 59, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('11:59 AM');
  });

  test('should format noon as "12:00 PM"', () => {
    const date = new Date(2024, 0, 1, 12, 0, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('12:00 PM');
  });

  test('should format 1:00 PM correctly', () => {
    const date = new Date(2024, 0, 1, 13, 0, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('1:00 PM');
  });

  test('should format 11:59 PM correctly', () => {
    const date = new Date(2024, 0, 1, 23, 59, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('11:59 PM');
  });

  test('should pad single-digit minutes with leading zero', () => {
    const date = new Date(2024, 0, 1, 9, 5, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('9:05 AM');
  });

  test('should format 3:45 PM correctly', () => {
    const date = new Date(2024, 0, 1, 15, 45, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('3:45 PM');
  });

  test('should format 10:30 AM correctly', () => {
    const date = new Date(2024, 0, 1, 10, 30, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('10:30 AM');
  });

  test('should format 6:00 PM correctly', () => {
    const date = new Date(2024, 0, 1, 18, 0, 0);
    const formatted = GreetingWidget.formatTime(date);
    expect(formatted).toBe('6:00 PM');
  });

  test('should handle all minutes from 0-59', () => {
    for (let minute = 0; minute < 60; minute++) {
      const date = new Date(2024, 0, 1, 14, minute, 0);
      const formatted = GreetingWidget.formatTime(date);
      const expectedMinute = minute < 10 ? `0${minute}` : `${minute}`;
      expect(formatted).toBe(`2:${expectedMinute} PM`);
    }
  });

  test('should handle all hours from 0-23', () => {
    const date = new Date(2024, 0, 1, 0, 30, 0);
    
    // Test each hour
    for (let hour = 0; hour < 24; hour++) {
      date.setHours(hour);
      const formatted = GreetingWidget.formatTime(date);
      
      // Verify format includes AM or PM
      expect(formatted).toMatch(/^\d{1,2}:\d{2} (AM|PM)$/);
    }
  });
});

// ============================================================================
// Test: Date formatting with specific dates
// **Validates: Requirements 1.2**
// ============================================================================

describe('Date formatting with specific dates', () => {
  test('should format January 1, 2024 correctly', () => {
    const date = new Date(2024, 0, 1); // January is month 0
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Monday, January 1, 2024');
  });

  test('should format December 31, 2023 correctly', () => {
    const date = new Date(2023, 11, 31); // December is month 11
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Sunday, December 31, 2023');
  });

  test('should format February 29, 2024 (leap year) correctly', () => {
    const date = new Date(2024, 1, 29); // February is month 1
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Thursday, February 29, 2024');
  });

  test('should format July 4, 2024 correctly', () => {
    const date = new Date(2024, 6, 4); // July is month 6
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Thursday, July 4, 2024');
  });

  test('should format October 31, 2024 correctly', () => {
    const date = new Date(2024, 9, 31); // October is month 9
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Thursday, October 31, 2024');
  });

  test('should format first day of each month correctly', () => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    for (let month = 0; month < 12; month++) {
      const date = new Date(2024, month, 1);
      const formatted = GreetingWidget.formatDate(date);
      
      // Verify format includes the correct month name
      expect(formatted).toContain(months[month]);
      expect(formatted).toContain('1, 2024');
    }
  });

  test('should format all days of the week correctly', () => {
    // Week of January 1-7, 2024 covers all days
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    for (let day = 0; day < 7; day++) {
      const date = new Date(2024, 0, 1 + day);
      const formatted = GreetingWidget.formatDate(date);
      
      // Verify format includes the correct day name
      expect(formatted).toContain(days[day]);
    }
  });

  test('should format March 15, 2024 correctly', () => {
    const date = new Date(2024, 2, 15); // March is month 2
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Friday, March 15, 2024');
  });

  test('should format September 1, 2024 correctly', () => {
    const date = new Date(2024, 8, 1); // September is month 8
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Sunday, September 1, 2024');
  });

  test('should format November 28, 2024 correctly', () => {
    const date = new Date(2024, 10, 28); // November is month 10
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Thursday, November 28, 2024');
  });

  test('should handle different years correctly', () => {
    const date2023 = new Date(2023, 5, 15);
    const date2024 = new Date(2024, 5, 15);
    const date2025 = new Date(2025, 5, 15);
    
    expect(GreetingWidget.formatDate(date2023)).toContain('2023');
    expect(GreetingWidget.formatDate(date2024)).toContain('2024');
    expect(GreetingWidget.formatDate(date2025)).toContain('2025');
  });

  test('should format date with single-digit day correctly', () => {
    const date = new Date(2024, 4, 5); // May 5, 2024
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Sunday, May 5, 2024');
  });

  test('should format date with double-digit day correctly', () => {
    const date = new Date(2024, 4, 25); // May 25, 2024
    const formatted = GreetingWidget.formatDate(date);
    expect(formatted).toBe('Saturday, May 25, 2024');
  });

  test('should format last day of each month correctly', () => {
    const lastDays = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // 2024 is a leap year
    
    for (let month = 0; month < 12; month++) {
      const date = new Date(2024, month, lastDays[month]);
      const formatted = GreetingWidget.formatDate(date);
      
      // Verify format includes the correct day number
      expect(formatted).toContain(`${lastDays[month]}, 2024`);
    }
  });
});

// ============================================================================
// Test: Widget initialization and update
// **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6**
// ============================================================================

describe('Widget initialization and update', () => {
  test('should initialize and select DOM elements', () => {
    GreetingWidget.init();
    
    expect(GreetingWidget.elements.greeting).not.toBe(null);
    expect(GreetingWidget.elements.time).not.toBe(null);
    expect(GreetingWidget.elements.date).not.toBe(null);
  });

  test('should update greeting element with current greeting', () => {
    GreetingWidget.init();
    GreetingWidget.update();
    
    const greetingElement = document.getElementById('greeting-message');
    const greetingText = greetingElement.textContent;
    
    // Should be one of the valid greetings
    const validGreetings = ['Good Morning', 'Good Afternoon', 'Good Evening', 'Good Night'];
    expect(validGreetings).toContain(greetingText);
  });

  test('should update time element with formatted time', () => {
    GreetingWidget.init();
    GreetingWidget.update();
    
    const timeElement = document.getElementById('current-time');
    const timeText = timeElement.textContent;
    
    // Should match time format pattern (H:MM AM/PM or HH:MM AM/PM)
    expect(timeText).toMatch(/^\d{1,2}:\d{2} (AM|PM)$/);
  });

  test('should update date element with formatted date', () => {
    GreetingWidget.init();
    GreetingWidget.update();
    
    const dateElement = document.getElementById('current-date');
    const dateText = dateElement.textContent;
    
    // Should contain day of week, month, day, and year
    expect(dateText).toMatch(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}$/);
  });

  test('should handle missing DOM elements gracefully', () => {
    // Remove elements
    document.getElementById('greeting-message').remove();
    document.getElementById('current-time').remove();
    document.getElementById('current-date').remove();
    
    GreetingWidget.init();
    
    // Should not throw error
    expect(() => {
      GreetingWidget.update();
    }).not.toThrow();
  });
});
