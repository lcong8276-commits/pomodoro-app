// ---- State ----
const CIRCUMFERENCE = 2 * Math.PI * 100; // 628.32

const state = {
  workMinutes: 25,
  breakMinutes: 5,
  currentSession: "work", // "work" | "break"
  timerStatus: "idle", // "idle" | "running" | "paused"
  remainingSeconds: 25 * 60,
  pomodoroCount: 0,
  timerId: null,
};

// ---- DOM refs ----
const $ = (id) => document.getElementById(id);
const display = $("timerDisplay");
const sessionLabel = $("sessionLabel");
const progressCircle = $("progressCircle");
const pomodoroCountEl = $("pomodoroCount");
const startBtn = $("startBtn");
const pauseBtn = $("pauseBtn");
const resetBtn = $("resetBtn");
const workInput = $("workTimeInput");
const breakInput = $("breakTimeInput");

// ---- Helpers ----
function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateProgress() {
  const total = state.currentSession === "work"
    ? state.workMinutes * 60
    : state.breakMinutes * 60;
  const offset = CIRCUMFERENCE * (1 - state.remainingSeconds / total);
  progressCircle.style.strokeDashoffset = offset;
}

function updateUI() {
  display.textContent = formatTime(state.remainingSeconds);
  sessionLabel.textContent = state.currentSession === "work" ? "工作时间" : "休息时间";
  progressCircle.style.stroke =
    state.currentSession === "work" ? "#e17055" : "#00b894";
  updateProgress();
}

function updateButtons() {
  startBtn.disabled = state.timerStatus === "running";
  pauseBtn.disabled = state.timerStatus !== "running";
}

function notify(title, body) {
  if (window.electronAPI) {
    window.electronAPI.showNotification(title, body);
  }
}

function switchSession() {
  if (state.currentSession === "work") {
    state.currentSession = "break";
    state.remainingSeconds = state.breakMinutes * 60;
    state.pomodoroCount++;
    pomodoroCountEl.textContent = state.pomodoroCount;
    notify("休息时间", `已完成一个番茄，休息 ${state.breakMinutes} 分钟吧！`);
  } else {
    state.currentSession = "work";
    state.remainingSeconds = state.workMinutes * 60;
    notify("工作时间", "休息结束，开始新的番茄！");
  }
  updateUI();
}

// ---- Timer ----
function tick() {
  state.remainingSeconds--;
  updateUI();

  if (state.remainingSeconds <= 0) {
    clearInterval(state.timerId);
    state.timerId = null;
    switchSession();
    startTimer();
  }
}

function startTimer() {
  if (state.timerStatus === "running") return;
  state.timerStatus = "running";
  if (!state.timerId) {
    state.timerId = setInterval(tick, 1000);
  }
  updateButtons();
}

function pauseTimer() {
  if (state.timerStatus !== "running") return;
  state.timerStatus = "paused";
  clearInterval(state.timerId);
  state.timerId = null;
  updateButtons();
}

function resetTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
  state.timerStatus = "idle";
  state.currentSession = "work";
  state.remainingSeconds = state.workMinutes * 60;
  updateUI();
  updateButtons();
}

// ---- Settings ----
function applySettings() {
  const w = parseInt(workInput.value, 10);
  const b = parseInt(breakInput.value, 10);
  if (w > 0 && w <= 90) state.workMinutes = w;
  if (b > 0 && b <= 30) state.breakMinutes = b;
  workInput.value = state.workMinutes;
  breakInput.value = state.breakMinutes;
  if (state.timerStatus === "idle") {
    state.remainingSeconds = state.workMinutes * 60;
    updateUI();
  }
}

// ---- Event bindings ----
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);
workInput.addEventListener("change", applySettings);
breakInput.addEventListener("change", applySettings);

// ---- Init ----
updateUI();
updateButtons();
