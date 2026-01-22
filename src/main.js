/**
 * Clock Widget - Main Application Logic
 * 
 * Features:
 * - Real-time clock display (HH:MM:SS)
 * - Pomodoro timer with start/pause/reset
 * - Mode switching between clock and timer
 * - Global keyboard shortcuts via Tauri
 */

import { getCurrentWindow } from "@tauri-apps/api/window";
import { register, unregisterAll } from "@tauri-apps/plugin-global-shortcut";

// ============================================
// Configuration
// ============================================

const CONFIG = {
  // Default Pomodoro duration in seconds (25 minutes)
  defaultTimerDuration: 25 * 60,
  
  // Update intervals
  clockUpdateInterval: 1000,
  timerUpdateInterval: 100,
  
  // Keyboard shortcuts
  shortcuts: {
    toggleVisibility: "CommandOrControl+Shift+T",
    resetTimer: "CommandOrControl+Shift+R",
  },
};

// ============================================
// State Management
// ============================================

const state = {
  mode: "clock", // "clock" | "timer"
  
  // Timer state
  timerSeconds: CONFIG.defaultTimerDuration,
  timerRunning: false,
  timerFinished: false,
  
  // Intervals
  clockInterval: null,
  timerInterval: null,
  
  // Window visibility
  isVisible: true,
};

// ============================================
// DOM Elements
// ============================================

const elements = {
  widget: document.getElementById("widget"),
  clock: document.getElementById("clock"),
  timer: document.getElementById("timer"),
  timerInput: document.getElementById("timer-input"),
  timerDisplay: document.getElementById("timer-display"),
  btnStart: document.getElementById("btn-start"),
  btnReset: document.getElementById("btn-reset"),
  btnMode: document.getElementById("btn-mode"),
  btnClose: document.getElementById("btn-close"),
};

// ============================================
// Clock Functions
// ============================================

function formatTime(date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

function updateClock() {
  elements.clock.textContent = formatTime(new Date());
}

function startClock() {
  updateClock();
  state.clockInterval = setInterval(updateClock, CONFIG.clockUpdateInterval);
}

// ============================================
// Timer Functions
// ============================================

function formatTimerDisplay(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateTimerDisplay() {
  elements.timer.textContent = formatTimerDisplay(state.timerSeconds);
  
  // Update timer visual state
  elements.timer.classList.remove("running", "paused", "finished");
  
  if (state.timerFinished) {
    elements.timer.classList.add("finished");
  } else if (state.timerRunning) {
    elements.timer.classList.add("running");
  } else if (state.timerSeconds < CONFIG.defaultTimerDuration) {
    elements.timer.classList.add("paused");
  }
  
  // Update button text
  elements.btnStart.textContent = state.timerRunning ? "⏸" : "▶";
}

function timerTick() {
  if (state.timerSeconds > 0) {
    state.timerSeconds--;
    updateTimerDisplay();
  } else {
    // Timer finished
    state.timerRunning = false;
    state.timerFinished = true;
    clearInterval(state.timerInterval);
    state.timerInterval = null;
    updateTimerDisplay();
    
    // Flash the window to notify user
    notifyTimerComplete();
  }
}

function startTimer() {
  if (state.timerFinished) {
    // Reset first if finished
    resetTimer();
  }
  
  state.timerRunning = true;
  state.timerInterval = setInterval(timerTick, 1000);
  updateTimerDisplay();
}

function pauseTimer() {
  state.timerRunning = false;
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  updateTimerDisplay();
}

function toggleTimer() {
  if (state.timerRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function resetTimer() {
  pauseTimer();
  state.timerSeconds = CONFIG.defaultTimerDuration;
  state.timerFinished = false;
  updateTimerDisplay();
}

function setTimerFromInput(inputValue) {
  // Parse MM:SS or M:SS format
  const parts = inputValue.split(':').map(s => s.trim());

  if (parts.length !== 2) {
    return false;
  }

  const minutes = parseInt(parts[0], 10);
  const seconds = parseInt(parts[1], 10);

  if (isNaN(minutes) || isNaN(seconds) || minutes < 0 || seconds < 0 || seconds >= 60) {
    return false;
  }

  const totalSeconds = minutes * 60 + seconds;

  if (totalSeconds === 0) {
    return false;
  }

  state.timerSeconds = totalSeconds;
  CONFIG.defaultTimerDuration = totalSeconds;
  state.timerFinished = false;
  updateTimerDisplay();
  return true;
}

function showTimerInput() {
  // Don't allow editing while timer is running
  if (state.timerRunning) {
    return;
  }

  // Hide timer display, show input
  elements.timer.classList.add("hidden");
  elements.timerInput.classList.remove("hidden");

  // Set input value to current timer value
  elements.timerInput.value = formatTimerDisplay(state.timerSeconds);

  // Focus and select the input
  elements.timerInput.focus();
  elements.timerInput.select();
}

function hideTimerInput(save = false) {
  if (save) {
    const inputValue = elements.timerInput.value.trim();

    if (inputValue && !setTimerFromInput(inputValue)) {
      // Invalid input, flash error (just reset to current value)
      elements.timerInput.classList.add("error");
      setTimeout(() => {
        elements.timerInput.classList.remove("error");
      }, 300);
      return; // Don't hide on error
    }
  }

  // Show timer display, hide input
  elements.timerInput.classList.add("hidden");
  elements.timer.classList.remove("hidden");
}

async function notifyTimerComplete() {
  try {
    const window = getCurrentWindow();
    // Request attention (flashes taskbar on Windows, bounces dock on Mac)
    await window.requestUserAttention(2); // 2 = Critical
  } catch (error) {
    console.warn("Could not request user attention:", error);
  }
}

// ============================================
// Mode Switching
// ============================================

function setMode(mode) {
  state.mode = mode;
  elements.widget.classList.remove("clock-mode", "timer-mode");
  elements.widget.classList.add(`${mode}-mode`);
  
  // Update mode button icon
  elements.btnMode.textContent = mode === "clock" ? "⏱" : "🕐";
  elements.btnMode.title = mode === "clock" ? "Switch to Timer" : "Switch to Clock";
}

function toggleMode() {
  setMode(state.mode === "clock" ? "timer" : "clock");
}

// ============================================
// Window Visibility
// ============================================

async function toggleVisibility() {
  try {
    const window = getCurrentWindow();
    
    if (state.isVisible) {
      await window.hide();
      state.isVisible = false;
    } else {
      await window.show();
      await window.setFocus();
      state.isVisible = true;
    }
  } catch (error) {
    console.error("Failed to toggle visibility:", error);
  }
}

// ============================================
// Keyboard Shortcuts
// ============================================

async function registerShortcuts() {
  try {
    // Unregister any existing shortcuts first
    await unregisterAll();
    
    // Toggle visibility: Ctrl+Shift+T (Windows) / Cmd+Shift+T (Mac)
    await register(CONFIG.shortcuts.toggleVisibility, async (event) => {
      if (event.state === "Pressed") {
        await toggleVisibility();
      }
    });
    
    // Reset timer: Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)
    await register(CONFIG.shortcuts.resetTimer, (event) => {
      if (event.state === "Pressed") {
        resetTimer();
      }
    });
    
    console.log("Global shortcuts registered successfully");
  } catch (error) {
    console.error("Failed to register shortcuts:", error);
  }
}

// ============================================
// Event Listeners
// ============================================

function setupEventListeners() {
  // Close button
  elements.btnClose.addEventListener("click", async (e) => {
    e.stopPropagation();
    await toggleVisibility();
  });

  // Start/Pause button
  elements.btnStart.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleTimer();
  });

  // Reset button
  elements.btnReset.addEventListener("click", (e) => {
    e.stopPropagation();
    resetTimer();
  });

  // Mode toggle button
  elements.btnMode.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMode();
  });

  // Timer display click - show input for editing
  elements.timer.addEventListener("click", (e) => {
    e.stopPropagation();
    showTimerInput();
  });

  // Timer input events
  elements.timerInput.addEventListener("blur", () => {
    hideTimerInput(true);
  });

  elements.timerInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      hideTimerInput(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      hideTimerInput(false);
    }
    // Stop propagation to prevent timer toggle
    e.stopPropagation();
  });

  // Prevent space from bubbling when editing
  elements.timerInput.addEventListener("keydown", (e) => {
    e.stopPropagation();
  });

  // Keyboard shortcuts within the app
  document.addEventListener("keydown", (e) => {
    // Space to toggle timer (only in timer mode)
    if (e.code === "Space" && state.mode === "timer") {
      e.preventDefault();
      toggleTimer();
    }

    // Escape to toggle mode
    if (e.code === "Escape") {
      e.preventDefault();
      toggleMode();
    }
  });

  // Prevent context menu
  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
  });
}

// ============================================
// Initialization
// ============================================

async function init() {
  console.log("Clock Widget initializing...");
  
  // Start the clock
  startClock();
  
  // Initialize timer display
  updateTimerDisplay();
  
  // Set initial mode
  setMode("clock");
  
  // Setup event listeners
  setupEventListeners();
  
  // Register global shortcuts
  await registerShortcuts();
  
  console.log("Clock Widget ready!");
  console.log("Shortcuts:");
  console.log(`  ${CONFIG.shortcuts.toggleVisibility} - Toggle visibility`);
  console.log(`  ${CONFIG.shortcuts.resetTimer} - Reset timer`);
}

// Start the application when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

// Cleanup on unload
window.addEventListener("beforeunload", async () => {
  try {
    await unregisterAll();
  } catch (error) {
    console.warn("Cleanup error:", error);
  }
});
