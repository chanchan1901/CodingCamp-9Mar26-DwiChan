// Productivity Dashboard Application

// ============================================================================
// Storage Manager Module
// ============================================================================
// Encapsulates all Local Storage interactions with JSON serialization,
// error handling, and storage availability detection.

const StorageManager = {
  // Storage keys for data persistence
  KEYS: {
    TASKS: 'productivity-dashboard-tasks',
    LINKS: 'productivity-dashboard-links',
    THEME: 'productivity-dashboard-theme',
    TIMER_DURATION: 'productivity-dashboard-timer-duration',
    SORT_PREFERENCE: 'productivity-dashboard-sort-preference'
  },

  /**
   * Check if Local Storage is available and functional
   * @returns {boolean} True if Local Storage is available, false otherwise
   */
  isAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  },

  /**
   * Save data to Local Storage with JSON serialization
   * @param {string} key - Storage key
   * @param {*} data - Data to save (will be JSON serialized)
   * @returns {boolean} True if save succeeded, false otherwise
   */
  save(key, data) {
    try {
      const jsonString = JSON.stringify(data);
      localStorage.setItem(key, jsonString);
      return true;
    } catch (e) {
      console.error('Failed to save data:', e);
      return false;
    }
  },

  /**
   * Load data from Local Storage with JSON parsing and validation
   * @param {string} key - Storage key
   * @returns {*|null} Parsed data if successful, null otherwise
   */
  load(key) {
    try {
      const data = localStorage.getItem(key);
      if (!data) return null;
      const parsed = JSON.parse(data);
      
      // Special handling for timer duration - expect a number
      if (key === this.KEYS.TIMER_DURATION) {
        return typeof parsed === 'number' ? parsed : null;
      }
      
      // Special handling for theme - expect a string
      if (key === this.KEYS.THEME) {
        return typeof parsed === 'string' ? parsed : null;
      }
      
      // Validate structure - expect arrays for tasks and links
      if (!Array.isArray(parsed)) return null;
      return parsed;
    } catch (e) {
      console.error('Failed to load data:', e);
      // Clear corrupted data
      try {
        localStorage.removeItem(key);
      } catch (removeError) {
        console.error('Failed to remove corrupted data:', removeError);
      }
      return null;
    }
  }
};

// ============================================================================
// Theme Manager Module
// ============================================================================
// Manages theme state, applies theme changes, and persists user preferences.
// Supports light and dark themes with system preference detection.

const ThemeManager = {
  // Current theme state
  currentTheme: 'light',

  // DOM element references
  elements: {
    toggleBtn: null
  },

  /**
   * Initialize the Theme Manager
   * Loads saved theme or detects system preference, applies theme, and sets up toggle button
   */
  init() {
    // Load saved theme from storage
    const savedTheme = StorageManager.load(StorageManager.KEYS.THEME);
    
    // Determine which theme to apply
    let themeToApply;
    if (savedTheme === 'light' || savedTheme === 'dark') {
      themeToApply = savedTheme;
    } else {
      // No saved preference, detect system preference
      themeToApply = this.detectSystemTheme();
    }
    
    // Apply the determined theme
    this.applyTheme(themeToApply);
    
    // Get toggle button DOM reference
    this.elements.toggleBtn = document.getElementById('theme-toggle-btn');
    
    // Attach click event listener
    if (this.elements.toggleBtn) {
      this.elements.toggleBtn.addEventListener('click', () => this.toggle());
    }
    
    // Update toggle button UI
    this.updateToggleButton();
  },

  /**
   * Detect system theme preference
   * @returns {string} 'dark' if system prefers dark mode, 'light' otherwise
   */
  detectSystemTheme() {
    // Check if browser supports matchMedia
    if (window.matchMedia) {
      // Query prefers-color-scheme: dark media feature
      const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      // Return 'dark' if matches, 'light' otherwise
      return darkModeQuery.matches ? 'dark' : 'light';
    }
    
    // Fallback to light theme if API unavailable
    return 'light';
  },

  /**
   * Apply a specific theme
   * @param {string} theme - Theme to apply ('light' or 'dark')
   */
  applyTheme(theme) {
    // Validate input - only accept 'light' or 'dark'
    if (theme !== 'light' && theme !== 'dark') {
      theme = 'light'; // Default to light theme
    }
    
    // Update document body CSS classes
    const body = document.body;
    
    if (theme === 'dark') {
      body.classList.add('dark-theme');
      body.classList.remove('light-theme');
    } else {
      body.classList.add('light-theme');
      body.classList.remove('dark-theme');
    }
    
    // Update internal state
    this.currentTheme = theme;
    
    // Dispatch custom event for extensibility
    const event = new CustomEvent('themechange', {
      detail: { theme: theme }
    });
    document.dispatchEvent(event);
  },

  /**
   * Toggle between light and dark themes
   */
  toggle() {
    // Step 1: Determine new theme (opposite of current)
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    
    // Step 2: Apply new theme
    this.applyTheme(newTheme);
    
    // Step 3: Save preference to Local Storage
    StorageManager.save(StorageManager.KEYS.THEME, newTheme);
    
    // Step 4: Update toggle button UI
    this.updateToggleButton();
  },

  /**
   * Update toggle button appearance based on current theme
   */
  updateToggleButton() {
    // Get toggle button element reference
    const toggleBtn = this.elements.toggleBtn;
    
    // Return early if button doesn't exist
    if (!toggleBtn) return;
    
    // Set button icon and aria-label based on current theme
    if (this.currentTheme === 'light') {
      // Light theme: show moon icon (switch to dark mode)
      toggleBtn.textContent = '🌙';
      toggleBtn.setAttribute('aria-label', 'Switch to dark mode');
    } else {
      // Dark theme: show sun icon (switch to light mode)
      toggleBtn.textContent = '☀️';
      toggleBtn.setAttribute('aria-label', 'Switch to light mode');
    }
  }
};

// ============================================================================
// Greeting Widget
// ============================================================================
// Displays current time, date, and time-based greeting message.
// Updates every second to keep time current.

const GreetingWidget = {
  // DOM element references
  elements: {
    greeting: null,
    time: null,
    date: null
  },

  // Update interval ID
  updateInterval: null,

  /**
   * Initialize the Greeting Widget
   * Selects DOM elements and prepares for updates
   */
  init() {
    this.elements.greeting = document.getElementById('greeting-message');
    this.elements.time = document.getElementById('current-time');
    this.elements.date = document.getElementById('current-date');
    
    // Initial update
    this.update();
  },

  /**
   * Get time-based greeting message
   * @param {number} hour - Hour in 24-hour format (0-23)
   * @returns {string} Greeting message
   */
  getGreeting(hour) {
    if (hour >= 5 && hour <= 11) {
      return 'Good Morning';
    } else if (hour >= 12 && hour <= 16) {
      return 'Good Afternoon';
    } else if (hour >= 17 && hour <= 20) {
      return 'Good Evening';
    } else {
      return 'Good Night';
    }
  },

  /**
   * Format time in 12-hour format with AM/PM
   * @param {Date} date - Date object
   * @returns {string} Formatted time (e.g., "3:45 PM")
   */
  formatTime(date) {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    // Convert to 12-hour format
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    
    // Pad minutes with leading zero
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    
    return `${hours}:${minutesStr} ${ampm}`;
  },

  /**
   * Format date in readable format
   * @param {Date} date - Date object
   * @returns {string} Formatted date (e.g., "Monday, January 15, 2024")
   */
  formatDate(date) {
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayOfWeek = daysOfWeek[date.getDay()];
    const month = months[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();
    
    return `${dayOfWeek}, ${month} ${day}, ${year}`;
  },

  /**
   * Update the display with current time, date, and greeting
   */
  update() {
    const now = new Date();
    const hour = now.getHours();
    
    // Update greeting
    if (this.elements.greeting) {
      this.elements.greeting.textContent = this.getGreeting(hour);
    }
    
    // Update time
    if (this.elements.time) {
      this.elements.time.textContent = this.formatTime(now);
    }
    
    // Update date
    if (this.elements.date) {
      this.elements.date.textContent = this.formatDate(now);
    }
  },

  /**
   * Start the update interval (1 second)
   */
  start() {
    // Clear any existing interval
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    
    // Update immediately
    this.update();
    
    // Set up 1-second interval
    this.updateInterval = setInterval(() => {
      this.update();
    }, 1000);
  },

  /**
   * Stop the update interval
   */
  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }
};

// ============================================================================
// Focus Timer Widget
// ============================================================================
// Provides a 25-minute countdown timer for focused work sessions.
// Displays time in MM:SS format and notifies when complete.

const FocusTimer = {
  // Timer state
  duration: 1500,        // Total duration in seconds (25 minutes)
  remaining: 1500,       // Seconds remaining
  isRunning: false,      // Timer active status
  intervalId: null,      // Interval ID for countdown
  settingsVisible: false, // Settings panel visibility state

  // DOM element references
  elements: {
    display: null,
    startBtn: null,
    stopBtn: null,
    resetBtn: null,
    settingsBtn: null,
    settingsPanel: null,
    preset15: null,
    preset25: null,
    preset30: null,
    preset45: null,
    customInput: null,
    customApply: null
  },

  /**
   * Initialize the Focus Timer Widget
   * Selects DOM elements and attaches event listeners
   */
  init() {
    // Select DOM elements
    this.elements.display = document.getElementById('timer-display');
    this.elements.startBtn = document.getElementById('timer-start-btn');
    this.elements.stopBtn = document.getElementById('timer-stop-btn');
    this.elements.resetBtn = document.getElementById('timer-reset-btn');
    this.elements.settingsBtn = document.getElementById('timer-settings-btn');
    this.elements.settingsPanel = document.getElementById('timer-settings-panel');
    this.elements.preset15 = document.getElementById('preset-15');
    this.elements.preset25 = document.getElementById('preset-25');
    this.elements.preset30 = document.getElementById('preset-30');
    this.elements.preset45 = document.getElementById('preset-45');
    this.elements.customInput = document.getElementById('custom-duration-input');
    this.elements.customApply = document.getElementById('custom-apply-btn');

    // Attach event listeners
    if (this.elements.startBtn) {
      this.elements.startBtn.addEventListener('click', () => this.start());
    }
    if (this.elements.stopBtn) {
      this.elements.stopBtn.addEventListener('click', () => this.stop());
    }
    if (this.elements.resetBtn) {
      this.elements.resetBtn.addEventListener('click', () => this.reset());
    }
    if (this.elements.settingsBtn) {
      this.elements.settingsBtn.addEventListener('click', () => this.toggleSettings());
    }

    // Attach preset button event listeners
    if (this.elements.preset15) {
      this.elements.preset15.addEventListener('click', () => this.applyPreset(15));
    }
    if (this.elements.preset25) {
      this.elements.preset25.addEventListener('click', () => this.applyPreset(25));
    }
    if (this.elements.preset30) {
      this.elements.preset30.addEventListener('click', () => this.applyPreset(30));
    }
    if (this.elements.preset45) {
      this.elements.preset45.addEventListener('click', () => this.applyPreset(45));
    }

    // Attach custom duration apply button event listener
    if (this.elements.customApply) {
      this.elements.customApply.addEventListener('click', () => this.applyCustomDuration());
    }

    // Initial display update
    this.updateDisplay();
    this.updateButtonStates();
  },

  /**
   * Start the countdown timer
   * Begins counting down from current remaining time with 1-second interval
   */
  start() {
    if (this.isRunning) return; // Already running

    this.isRunning = true;
    this.updateButtonStates();

    // Start countdown interval
    this.intervalId = setInterval(() => {
      this.remaining--;
      this.updateDisplay();

      // Check if timer reached zero
      if (this.remaining <= 0) {
        this.onComplete();
      }
    }, 1000);
  },

  /**
   * Stop (pause) the countdown timer
   * Pauses the countdown at current remaining time
   */
  stop() {
    if (!this.isRunning) return; // Not running

    this.isRunning = false;

    // Clear the interval
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.updateButtonStates();
  },

  /**
   * Reset the timer to the current duration
   * Stops the timer if running and returns to initial state
   */
  reset() {
    // Stop timer if running
    if (this.isRunning) {
      this.stop();
    }

    // Reset to current duration
    this.remaining = this.duration;
    this.updateDisplay();
    this.updateButtonStates();
  },

  /**
   * Update the timer display with formatted time (MM:SS)
   * Formats remaining seconds as minutes:seconds
   * Supports durations from 1-120 minutes with proper formatting:
   * - For < 60 minutes: 2-digit MM with leading zero (e.g., "01:00", "25:00")
   * - For >= 60 minutes: 2 or 3-digit MM without leading zeros (e.g., "60:00", "120:00")
   */
  updateDisplay() {
    if (!this.elements.display) return;

    const minutes = Math.floor(this.remaining / 60);
    const seconds = this.remaining % 60;

    // Format minutes based on duration
    // For < 60 minutes: pad with leading zero (01-59)
    // For >= 60 minutes: no leading zero (60-120)
    let minutesStr;
    if (minutes < 60) {
      minutesStr = minutes < 10 ? '0' + minutes : minutes.toString();
    } else {
      minutesStr = minutes.toString();
    }

    // Always pad seconds with leading zero
    const secondsStr = seconds < 10 ? '0' + seconds : seconds.toString();

    this.elements.display.textContent = `${minutesStr}:${secondsStr}`;
  },

  /**
   * Handle timer completion (countdown reaches zero)
   * Stops the timer and displays a notification
   */
  onComplete() {
    // Stop the timer
    this.stop();

    // Reset to initial state
    this.remaining = this.duration;
    this.updateDisplay();

    // Display completion notification
    alert('Focus session complete! Time for a break.');
  },

  /**
   * Update button states based on timer state
   * Enable/disable buttons appropriately
   */
  updateButtonStates() {
    if (this.isRunning) {
      // Timer is running
      if (this.elements.startBtn) {
        this.elements.startBtn.disabled = true;
      }
      if (this.elements.stopBtn) {
        this.elements.stopBtn.disabled = false;
      }
    } else {
      // Timer is stopped
      if (this.elements.startBtn) {
        this.elements.startBtn.disabled = false;
      }
      if (this.elements.stopBtn) {
        this.elements.stopBtn.disabled = true;
      }
    }
    // Reset button is always enabled
  },

  /**
   * Toggle settings panel visibility
   * Shows/hides the settings panel using the hidden attribute
   */
  toggleSettings() {
    // Toggle visibility state
    this.settingsVisible = !this.settingsVisible;

    // Update DOM
    if (this.elements.settingsPanel) {
      this.elements.settingsPanel.hidden = !this.settingsVisible;
    }
  },

  /**
   * Load saved duration from Local Storage
   * Validates loaded value and falls back to default if invalid
   */
  loadDuration() {
    // Step 1: Attempt to load from storage
    const savedDuration = StorageManager.load(StorageManager.KEYS.TIMER_DURATION);

    // Step 2: Validate loaded value
    let validDuration;
    if (savedDuration === null) {
      // No saved value, use default
      validDuration = 1500;
    } else if (typeof savedDuration !== 'number' || savedDuration < 60 || savedDuration > 7200) {
      // Invalid value, use default and log warning
      console.warn('Invalid saved timer duration:', savedDuration);
      validDuration = 1500;
    } else {
      // Valid saved value
      validDuration = savedDuration;
    }

    // Step 3: Update duration and remaining
    this.duration = validDuration;
    this.remaining = validDuration;

    // Step 4: Update display
    this.updateDisplay();
  },

  /**
   * Save current duration to Local Storage
   * Handles storage errors gracefully with console logging
   */
  saveDuration() {
    try {
      const success = StorageManager.save(StorageManager.KEYS.TIMER_DURATION, this.duration);
      if (!success) {
        console.error('Failed to save timer duration to Local Storage');
      }
    } catch (e) {
      console.error('Error saving timer duration:', e);
    }
  },

  /**
   * Apply a preset duration in minutes
   * Stops timer if running, converts minutes to seconds, and updates duration
   * @param {number} minutes - Duration in minutes (15, 25, 30, or 45)
   */
  applyPreset(minutes) {
    // Convert minutes to seconds
    const seconds = minutes * 60;

    // Call updateDuration with converted value
    this.updateDuration(seconds);
  },

  /**
   * Validate custom duration input
   * Checks for NaN, non-integer, and out-of-range values
   * @param {number} minutes - Duration in minutes to validate
   * @returns {boolean} True if valid (integer between 1-120), false otherwise
   */
  validateCustomInput(minutes) {
    // Check for NaN
    if (isNaN(minutes)) {
      return false;
    }

    // Check if integer (no decimal part)
    if (minutes !== Math.floor(minutes)) {
      return false;
    }

    // Check range (1-120 minutes inclusive)
    if (minutes < 1 || minutes > 120) {
      return false;
    }

    // All checks passed
    return true;
  },

  /**
   * Apply custom duration from input field
   * Reads value from custom input, validates it, and applies if valid
   * Displays error message and maintains focus if invalid
   */
  applyCustomDuration() {
    // Step 1: Read input value
    if (!this.elements.customInput) return;
    
    const inputValue = this.elements.customInput.value;
    const minutes = parseInt(inputValue, 10);

    // Step 2: Validate input
    const isValid = this.validateCustomInput(minutes);

    if (!isValid) {
      // Display error message
      this.showCustomInputError('Please enter a number between 1 and 120');
      
      // Apply error styling to input field
      this.elements.customInput.classList.add('input-error');
      
      // Maintain focus on input field
      this.elements.customInput.focus();
      
      return;
    }

    // Step 3: Convert to seconds and apply
    const seconds = minutes * 60;
    this.updateDuration(seconds);

    // Step 4: Clear input field on success
    this.elements.customInput.value = '';
    
    // Clear any error styling
    this.elements.customInput.classList.remove('input-error');
    this.hideCustomInputError();
  },

  /**
   * Show error message for custom input validation
   * @param {string} message - Error message to display
   */
  showCustomInputError(message) {
    // Check if error message element already exists
    let errorElement = document.getElementById('custom-input-error');
    
    if (!errorElement) {
      // Create error message element
      errorElement = document.createElement('div');
      errorElement.id = 'custom-input-error';
      errorElement.className = 'error-message';
      errorElement.setAttribute('role', 'alert');
      
      // Insert after the custom input group
      const customDuration = this.elements.customInput.closest('.custom-duration');
      if (customDuration) {
        customDuration.appendChild(errorElement);
      }
    }
    
    // Set error message text
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  },

  /**
   * Hide error message for custom input
   */
  hideCustomInputError() {
    const errorElement = document.getElementById('custom-input-error');
    if (errorElement) {
      errorElement.style.display = 'none';
    }
  },

  /**
   * Update timer duration to a new value
   * Validates input, stops timer if running, updates state, and persists to storage
   * @param {number} seconds - New duration in seconds (must be between 60-7200)
   */
  updateDuration(seconds) {
    // Step 1: Validate input
    if (typeof seconds !== 'number' || seconds < 60 || seconds > 7200) {
      console.error('Invalid duration: must be between 60 and 7200 seconds');
      return;
    }

    // Step 2: Stop timer if running
    if (this.isRunning) {
      this.stop();
    }

    // Step 3: Update duration and remaining properties
    this.duration = seconds;
    this.remaining = seconds;

    // Step 4: Update display
    this.updateDisplay();

    // Step 5: Persist to storage
    this.saveDuration();

    // Step 6: Hide settings panel
    this.settingsVisible = false;
    if (this.elements.settingsPanel) {
      this.elements.settingsPanel.hidden = true;
    }
  }
}

// ============================================================================
// Task List Widget
// ============================================================================
// Manages a list of to-do items with create, edit, complete, and delete operations.
// Persists tasks to Local Storage after every modification.

const TaskList = {
  // Task state
  tasks: [],           // Array of task objects
  nextId: 1,           // Counter for generating unique task IDs

  // Sort state
  sortCriteria: 'createdAt',  // 'createdAt' | 'status' | 'alphabetical'
  sortOrder: 'asc',           // 'asc' | 'desc'

  // DOM element references
  elements: {
    form: null,
    input: null,
    list: null,
    emptyMessage: null,
    sortSelect: null,
    sortOrderBtn: null
  },

  /**
   * Initialize the Task List Widget
   * Selects DOM elements, attaches event listeners, and loads tasks from storage
   */
  init() {
    // Select DOM elements
    this.elements.form = document.getElementById('task-form');
    this.elements.input = document.getElementById('task-input');
    this.elements.list = document.getElementById('task-list');
    this.elements.emptyMessage = document.getElementById('tasks-empty-message');

    // Attach form submit event listener
    if (this.elements.form) {
      this.elements.form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = this.elements.input.value.trim();
        if (text) {
          this.addTask(text);
          this.elements.input.value = '';
          this.elements.input.focus();
        }
      });
    }

    // Load tasks from Local Storage
    this.loadTasks();

    // Load sort preference from Local Storage
    this.loadSortPreference();

    // Initialize sort controls
    this.initSortControls();

    // Initial render
    this.render();
  },

  /**
   * Add a new task to the list
   * @param {string} text - Task description (must be non-empty after trimming)
   */
  addTask(text) {
    // Validate input
    const trimmedText = text.trim();
    if (!trimmedText) {
      return; // Reject empty input
    }

    // Create new task object
    const task = {
      id: this.nextId++,
      text: trimmedText,
      completed: false,
      createdAt: Date.now()
    };

    // Add to tasks array
    this.tasks.push(task);

    // Save to storage and render
    this.saveTasks();
    this.render();
  },

  /**
   * Edit an existing task's text
   * @param {number} id - Task ID
   * @param {string} newText - New task description
   */
  editTask(id, newText) {
    // Validate input
    const trimmedText = newText.trim();
    if (!trimmedText) {
      return; // Reject empty input
    }

    // Find task by ID
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.text = trimmedText;
      this.saveTasks();
      this.render();
    }
  },

  /**
   * Toggle task completion status
   * @param {number} id - Task ID
   */
  toggleTask(id) {
    // Find task by ID
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.render();
    }
  },

  /**
   * Delete a task from the list
   * @param {number} id - Task ID
   */
  deleteTask(id) {
    // Remove task from array
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveTasks();
    this.render();
  },

  /**
   * Sort tasks based on current criteria and order
   * Creates a sorted copy without mutating original array
   * @returns {Array} Sorted copy of tasks array
   */
  sortTasks() {
    // Step 1: Create shallow copy to avoid mutation
    const sortedTasks = [...this.tasks];

    // Step 2: Apply sorting based on criteria
    if (this.sortCriteria === 'createdAt') {
      sortedTasks.sort((a, b) => {
        if (this.sortOrder === 'asc') {
          return a.createdAt - b.createdAt;
        } else {
          return b.createdAt - a.createdAt;
        }
      });
    } else if (this.sortCriteria === 'status') {
      sortedTasks.sort((a, b) => {
        // Convert boolean to number: false=0 (incomplete), true=1 (complete)
        const aValue = a.completed ? 1 : 0;
        const bValue = b.completed ? 1 : 0;

        if (this.sortOrder === 'asc') {
          // Incomplete tasks first (0 < 1)
          return aValue - bValue;
        } else {
          // Complete tasks first (1 > 0)
          return bValue - aValue;
        }
      });
    } else if (this.sortCriteria === 'alphabetical') {
      sortedTasks.sort((a, b) => {
        // Case-insensitive comparison
        const aText = a.text.toLowerCase();
        const bText = b.text.toLowerCase();

        if (this.sortOrder === 'asc') {
          return aText.localeCompare(bText);
        } else {
          return bText.localeCompare(aText);
        }
      });
    }

    return sortedTasks;
  },

  /**
   * Load sort preference from Local Storage
   * Validates loaded data and returns default if invalid or missing
   * @returns {Object} Sort preference object with criteria and order
   */
  loadSortPreference() {
    // Step 1: Define default preference
    const defaultPreference = {
      criteria: 'createdAt',
      order: 'asc'
    };

    // Step 2: Attempt to load from storage
    try {
      const stored = StorageManager.load(StorageManager.KEYS.SORT_PREFERENCE);

      if (!stored) {
        return defaultPreference;
      }

      // Step 3: Validate loaded data
      const validCriteria = ['createdAt', 'status', 'alphabetical'];
      const validOrders = ['asc', 'desc'];

      if (!validCriteria.includes(stored.criteria)) {
        console.warn('Invalid sort criteria in storage:', stored.criteria);
        return defaultPreference;
      }

      if (!validOrders.includes(stored.order)) {
        console.warn('Invalid sort order in storage:', stored.order);
        return defaultPreference;
      }

      // Step 4: Update internal state
      this.sortCriteria = stored.criteria;
      this.sortOrder = stored.order;

      return stored;
    } catch (error) {
      console.error('Error loading sort preference:', error);
      return defaultPreference;
    }
  },

  /**
   * Save current sort preference to Local Storage
   * @returns {boolean} True if save succeeded, false otherwise
   */
  saveSortPreference() {
    // Step 1: Create preference object
    const preference = {
      criteria: this.sortCriteria,
      order: this.sortOrder
    };

    // Step 2: Attempt to save to storage
    try {
      const success = StorageManager.save(StorageManager.KEYS.SORT_PREFERENCE, preference);

      if (!success) {
        console.error('StorageManager.save returned false');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error saving sort preference:', error);
      return false;
    }
  },

  /**
   * Initialize sort control UI elements and event listeners
   * Attaches event handlers and sets initial UI state
   */
  initSortControls() {
    // Step 1: Select DOM elements
    this.elements.sortSelect = document.getElementById('task-sort-select');
    this.elements.sortOrderBtn = document.getElementById('task-sort-order-btn');

    // Step 2: Attach dropdown change event listener
    if (this.elements.sortSelect) {
      this.elements.sortSelect.addEventListener('change', (event) => {
        const newCriteria = event.target.value;
        const currentOrder = this.sortOrder;
        this.updateSortCriteria(newCriteria, currentOrder);
      });
    } else {
      console.warn('Sort select element not found');
    }

    // Step 3: Attach order toggle button click event listener
    if (this.elements.sortOrderBtn) {
      this.elements.sortOrderBtn.addEventListener('click', () => {
        const currentCriteria = this.sortCriteria;
        const newOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
        this.updateSortCriteria(currentCriteria, newOrder);
      });
    } else {
      console.warn('Sort order button element not found');
    }

    // Step 4: Set initial UI state
    if (this.elements.sortSelect) {
      this.elements.sortSelect.value = this.sortCriteria;
    }

    if (this.elements.sortOrderBtn) {
      if (this.sortOrder === 'asc') {
        this.elements.sortOrderBtn.textContent = '↑';
        this.elements.sortOrderBtn.title = 'Ascending (click for descending)';
      } else {
        this.elements.sortOrderBtn.textContent = '↓';
        this.elements.sortOrderBtn.title = 'Descending (click for ascending)';
      }
    }
  },

  /**
   * Update sort criteria and order, then re-render
   * @param {string} criteria - New sort criteria ('createdAt' | 'status' | 'alphabetical')
   * @param {string} order - New sort order ('asc' | 'desc')
   */
  updateSortCriteria(criteria, order) {
    // Step 1: Update internal state
    this.sortCriteria = criteria;
    this.sortOrder = order;

    // Step 2: Save preference to Local Storage
    const success = this.saveSortPreference();
    if (!success) {
      console.error('Failed to save sort preference');
    }

    // Step 3: Update UI controls
    if (this.elements.sortSelect) {
      this.elements.sortSelect.value = criteria;
    }

    if (this.elements.sortOrderBtn) {
      if (order === 'asc') {
        this.elements.sortOrderBtn.textContent = '↑';
        this.elements.sortOrderBtn.title = 'Ascending (click for descending)';
      } else {
        this.elements.sortOrderBtn.textContent = '↓';
        this.elements.sortOrderBtn.title = 'Descending (click for ascending)';
      }
    }

    // Step 4: Re-render with new sort order
    this.render();
  },

  /**
   * Render all tasks to the DOM
   * Generates task list HTML with proper structure and event handlers
   */
  render() {
    if (!this.elements.list) return;

    // Clear existing content
    this.elements.list.innerHTML = '';

    // Sort tasks based on current criteria and order
    const sortedTasks = this.sortTasks();

    // Render each task
    sortedTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item';
      li.setAttribute('data-task-id', task.id);

      // Task content (checkbox + label)
      const taskContent = document.createElement('div');
      taskContent.className = 'task-content';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.id = `task-checkbox-${task.id}`;
      checkbox.checked = task.completed;
      checkbox.setAttribute('aria-label', 'Mark task as complete');
      checkbox.addEventListener('change', () => this.toggleTask(task.id));

      const label = document.createElement('label');
      label.className = 'task-text';
      label.setAttribute('for', `task-checkbox-${task.id}`);
      label.textContent = task.text;
      
      // Apply completed styling if task is done
      if (task.completed) {
        label.classList.add('completed');
      }

      taskContent.appendChild(checkbox);
      taskContent.appendChild(label);

      // Task actions (edit + delete buttons)
      const taskActions = document.createElement('div');
      taskActions.className = 'task-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'btn-icon btn-edit';
      editBtn.setAttribute('data-task-id', task.id);
      editBtn.setAttribute('aria-label', 'Edit task');
      editBtn.textContent = '✏️';
      editBtn.addEventListener('click', () => {
        const newText = prompt('Edit task:', task.text);
        if (newText !== null) {
          this.editTask(task.id, newText);
        }
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-icon btn-delete';
      deleteBtn.setAttribute('data-task-id', task.id);
      deleteBtn.setAttribute('aria-label', 'Delete task');
      deleteBtn.textContent = '🗑️';
      deleteBtn.addEventListener('click', () => {
        if (confirm('Delete this task?')) {
          this.deleteTask(task.id);
        }
      });

      taskActions.appendChild(editBtn);
      taskActions.appendChild(deleteBtn);

      // Assemble task item
      li.appendChild(taskContent);
      li.appendChild(taskActions);

      // Add to list
      this.elements.list.appendChild(li);
    });

    // Show/hide empty state message
    if (this.elements.emptyMessage) {
      if (this.tasks.length === 0) {
        this.elements.emptyMessage.style.display = 'block';
      } else {
        this.elements.emptyMessage.style.display = 'none';
      }
    }
  },

  /**
   * Load tasks from Local Storage
   * Retrieves tasks on initialization and restores state
   */
  loadTasks() {
    const loaded = StorageManager.load(StorageManager.KEYS.TASKS);
    if (loaded && Array.isArray(loaded)) {
      this.tasks = loaded;
      
      // Update nextId to be higher than any existing ID
      if (this.tasks.length > 0) {
        const maxId = Math.max(...this.tasks.map(t => t.id));
        this.nextId = maxId + 1;
      }
    }
  },

  /**
   * Save tasks to Local Storage
   * Persists tasks after every modification
   */
  saveTasks() {
    StorageManager.save(StorageManager.KEYS.TASKS, this.tasks);
  }
};

// ============================================================================
// Quick Links Widget
// ============================================================================
// Manages a collection of website shortcuts with add and delete operations.
// Persists links to Local Storage after every modification.

const QuickLinks = {
  // Link state
  links: [],           // Array of link objects
  nextId: 1,           // Counter for generating unique link IDs

  // DOM element references
  elements: {
    form: null,
    nameInput: null,
    urlInput: null,
    list: null,
    emptyMessage: null
  },

  /**
   * Initialize the Quick Links Widget
   * Selects DOM elements, attaches event listeners, and loads links from storage
   */
  init() {
    // Select DOM elements
    this.elements.form = document.getElementById('link-form');
    this.elements.nameInput = document.getElementById('link-name-input');
    this.elements.urlInput = document.getElementById('link-url-input');
    this.elements.list = document.getElementById('links-list');
    this.elements.emptyMessage = document.getElementById('links-empty-message');

    // Attach form submit event listener
    if (this.elements.form) {
      this.elements.form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = this.elements.nameInput.value.trim();
        const url = this.elements.urlInput.value.trim();
        if (name && url) {
          this.addLink(name, url);
          this.elements.nameInput.value = '';
          this.elements.urlInput.value = '';
          this.elements.nameInput.focus();
        }
      });
    }

    // Load links from Local Storage
    this.loadLinks();

    // Initial render
    this.render();
  },

  /**
   * Normalize URL by prepending "https://" if no protocol present
   * @param {string} url - URL to normalize
   * @returns {string} Normalized URL with protocol
   */
  normalizeUrl(url) {
    const trimmedUrl = url.trim();
    
    // Check if URL already has a protocol
    if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
      return trimmedUrl;
    }
    
    // Prepend https:// if no protocol
    return 'https://' + trimmedUrl;
  },

  /**
   * Add a new link to the list
   * @param {string} name - Link display name (must be non-empty after trimming)
   * @param {string} url - Link URL (must be non-empty after trimming)
   */
  addLink(name, url) {
    // Validate input
    const trimmedName = name.trim();
    const trimmedUrl = url.trim();
    
    if (!trimmedName || !trimmedUrl) {
      return; // Reject empty input
    }

    // Create new link object
    const link = {
      id: this.nextId++,
      name: trimmedName,
      url: this.normalizeUrl(trimmedUrl),
      createdAt: Date.now()
    };

    // Add to links array
    this.links.push(link);

    // Save to storage and render
    this.saveLinks();
    this.render();
  },

  /**
   * Delete a link from the list
   * @param {number} id - Link ID
   */
  deleteLink(id) {
    // Remove link from array
    this.links = this.links.filter(l => l.id !== id);
    this.saveLinks();
    this.render();
  },

  /**
   * Render all links to the DOM
   * Generates links list HTML with proper structure and event handlers
   */
  render() {
    if (!this.elements.list) return;

    // Clear existing content
    this.elements.list.innerHTML = '';

    // Sort links by creation time (earliest first)
    const sortedLinks = [...this.links].sort((a, b) => a.createdAt - b.createdAt);

    // Render each link
    sortedLinks.forEach(link => {
      const li = document.createElement('li');
      li.className = 'link-item';
      li.setAttribute('data-link-id', link.id);

      // Link anchor
      const anchor = document.createElement('a');
      anchor.href = link.url;
      anchor.className = 'link-anchor';
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';

      const linkName = document.createElement('span');
      linkName.className = 'link-name';
      linkName.textContent = link.name;

      const linkUrl = document.createElement('span');
      linkUrl.className = 'link-url';
      // Display URL without protocol for cleaner appearance
      const displayUrl = link.url.replace(/^https?:\/\//, '');
      linkUrl.textContent = displayUrl;

      anchor.appendChild(linkName);
      anchor.appendChild(linkUrl);

      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-icon btn-delete';
      deleteBtn.setAttribute('data-link-id', link.id);
      deleteBtn.setAttribute('aria-label', 'Delete link');
      deleteBtn.textContent = '🗑️';
      deleteBtn.addEventListener('click', () => {
        if (confirm('Delete this link?')) {
          this.deleteLink(link.id);
        }
      });

      // Assemble link item
      li.appendChild(anchor);
      li.appendChild(deleteBtn);

      // Add to list
      this.elements.list.appendChild(li);
    });

    // Show/hide empty state message
    if (this.elements.emptyMessage) {
      if (this.links.length === 0) {
        this.elements.emptyMessage.style.display = 'block';
      } else {
        this.elements.emptyMessage.style.display = 'none';
      }
    }
  },

  /**
   * Load links from Local Storage
   * Retrieves links on initialization and restores state
   */
  loadLinks() {
    const loaded = StorageManager.load(StorageManager.KEYS.LINKS);
    if (loaded && Array.isArray(loaded)) {
      this.links = loaded;
      
      // Update nextId to be higher than any existing ID
      if (this.links.length > 0) {
        const maxId = Math.max(...this.links.map(l => l.id));
        this.nextId = maxId + 1;
      }
    }
  },

  /**
   * Save links to Local Storage
   * Persists links after every modification
   */
  saveLinks() {
    StorageManager.save(StorageManager.KEYS.LINKS, this.links);
  }
};

// ============================================================================
// Application Initialization
// ============================================================================
// Initialize all widgets when DOM is ready

document.addEventListener('DOMContentLoaded', () => {
  // Check Local Storage availability
  if (!StorageManager.isAvailable()) {
    console.warn('Local Storage is not available. Data will not persist.');
  }

  // Initialize Theme Manager first (before other widgets)
  ThemeManager.init();

  // Initialize Greeting Widget
  GreetingWidget.init();
  GreetingWidget.start();

  // Initialize Focus Timer Widget
  FocusTimer.init();

  // Initialize Task List Widget
  TaskList.init();

  // Initialize Quick Links Widget
  QuickLinks.init();
});
