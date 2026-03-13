// Test script to verify extended duration formatting (60-120 minutes)
// Run with: node test-extended-duration-format.js

// Mock DOM elements
global.document = {
  getElementById: () => ({
    textContent: '',
    addEventListener: () => {},
    disabled: false,
    hidden: false
  }),
  createElement: () => ({
    textContent: '',
    addEventListener: () => {},
    appendChild: () => {},
    classList: { add: () => {}, remove: () => {} },
    setAttribute: () => {},
    style: {}
  }),
  body: {
    classList: { add: () => {}, remove: () => {} }
  },
  dispatchEvent: () => {}
};

// Mock localStorage
global.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {}
};

// Mock alert
global.alert = () => {};

// Load the app
require('./js/app.js');

// Test cases for extended duration formatting
const testCases = [
  // Durations < 60 minutes (should have leading zero for single digits)
  { seconds: 60, expected: '01:00', description: '1 minute' },
  { seconds: 540, expected: '09:00', description: '9 minutes' },
  { seconds: 600, expected: '10:00', description: '10 minutes' },
  { seconds: 1500, expected: '25:00', description: '25 minutes' },
  { seconds: 3540, expected: '59:00', description: '59 minutes' },
  { seconds: 3599, expected: '59:59', description: '59:59' },
  
  // Durations >= 60 minutes (should NOT have leading zero)
  { seconds: 3600, expected: '60:00', description: '60 minutes (1 hour)' },
  { seconds: 3659, expected: '60:59', description: '60:59' },
  { seconds: 5400, expected: '90:00', description: '90 minutes (1.5 hours)' },
  { seconds: 7200, expected: '120:00', description: '120 minutes (2 hours)' },
  { seconds: 7199, expected: '119:59', description: '119:59 (max with seconds)' }
];

console.log('Testing Extended Duration Display Format\n');
console.log('Requirements:');
console.log('- 7.2: For < 60 minutes, display MM as 2-digit with leading zero');
console.log('- 7.3: For >= 60 minutes, display MM as 2 or 3-digit WITHOUT leading zeros\n');

let allPassed = true;
let passCount = 0;
let failCount = 0;

testCases.forEach(({ seconds, expected, description }) => {
  FocusTimer.remaining = seconds;
  FocusTimer.updateDisplay();
  const actual = FocusTimer.elements.display.textContent;
  const passed = actual === expected;
  
  if (passed) {
    passCount++;
    console.log(`✓ PASS: ${description} - Expected: ${expected}, Got: ${actual}`);
  } else {
    failCount++;
    allPassed = false;
    console.log(`✗ FAIL: ${description} - Expected: ${expected}, Got: ${actual}`);
  }
});

console.log(`\n${'='.repeat(60)}`);
console.log(`Results: ${passCount} passed, ${failCount} failed`);
console.log(allPassed ? '✓ All tests passed!' : '✗ Some tests failed!');
console.log('='.repeat(60));

process.exit(allPassed ? 0 : 1);
