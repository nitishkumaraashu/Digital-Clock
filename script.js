const byId = (id) => document.getElementById(id);
const pad = (number) => String(number).padStart(2, "0");

/* ----- Tabs ----- */

function showTab(name) {
  for (const tab of ["clock", "stopwatch"]) {
    byId(tab).hidden = tab !== name;
    byId(`show-${tab}`).setAttribute("aria-pressed", tab === name);
  }
}

byId("show-clock").addEventListener("click", () => showTab("clock"));
byId("show-stopwatch").addEventListener("click", () => showTab("stopwatch"));

/* ----- Clock ----- */

function formatClock(date, use24) {
  const hours = date.getHours();
  const rest = `${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  if (use24) return `${pad(hours)}:${rest}`;
  // 0 becomes 12 (midnight) and 13 becomes 1
  return `${pad(hours % 12 || 12)}:${rest} ${hours < 12 ? "AM" : "PM"}`;
}

function updateClock() {
  const now = new Date();
  byId("clock-time").textContent = formatClock(now, byId("use-24").checked);
  byId("clock-date").textContent = now.toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}

byId("use-24").addEventListener("change", updateClock);
setInterval(updateClock, 200);
updateClock();

/* ----- Stopwatch ----- */

let running = false;
let startedAt = 0;      // when Start was last pressed
let savedTime = 0;      // milliseconds counted before the last pause
let lastLap = 0;        // total time at the previous lap
let timer;

// Reading the real time keeps the stopwatch correct even if the browser is slow
function elapsed() {
  return savedTime + (running ? performance.now() - startedAt : 0);
}

function formatStopwatch(ms) {
  const hundredths = Math.floor(ms / 10);
  const seconds = Math.floor(hundredths / 100);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const text = `${pad(minutes % 60)}:${pad(seconds % 60)}.${pad(hundredths % 100)}`;
  return hours ? `${pad(hours)}:${text}` : text;
}

function updateStopwatch() {
  byId("stopwatch-time").textContent = formatStopwatch(elapsed());
}

function updateButtons() {
  byId("start").textContent = running ? "Pause" : elapsed() ? "Resume" : "Start";
  byId("lap").disabled = !running;
  byId("reset").disabled = !running && !elapsed();
}

function startOrPause() {
  if (running) {
    savedTime = elapsed();
    running = false;
    clearInterval(timer);
  } else {
    startedAt = performance.now();
    running = true;
    timer = setInterval(updateStopwatch, 30);
  }
  updateStopwatch();
  updateButtons();
}

function addLap() {
  const total = elapsed();
  const item = document.createElement("li");
  const totalText = document.createElement("span");
  item.textContent = formatStopwatch(total - lastLap);
  totalText.textContent = formatStopwatch(total);
  item.append(totalText);
  byId("laps").prepend(item);
  lastLap = total;
}

function reset() {
  clearInterval(timer);
  running = false;
  savedTime = 0;
  lastLap = 0;
  byId("laps").replaceChildren();
  updateStopwatch();
  updateButtons();
}

byId("start").addEventListener("click", startOrPause);
byId("lap").addEventListener("click", addLap);
byId("reset").addEventListener("click", reset);
