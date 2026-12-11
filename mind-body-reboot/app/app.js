/* Mind Body Reboot — App Logic
 * Flow: Mind (60s 4-4-6 Reset) -> Body (2-Tap Check + State Card PNG) -> Reboot (Calendar Pass)
 */

const CONFIG = {
  practitionerName: "Erik H. Bush",
  practitionerEmail: "erik@erikhbush.com", // Update in Cursor before deploying
  sitePathLabel: "erikhbush.com/mindbodyreboot?mode=reset",
};

const REBOOTS = [
  {
    id: "first-visit",
    title: "1.5 hr · First Visit (Intake Reboot)",
    shortTitle: "1.5 hr · First Visit",
    durationMinutes: 90,
    price: "$97",
    tag: "New clients only",
    outcome: "Maps & unwinds · Drops the noise · Full first reset",
    summary: "Enough quiet time to map where your body holds the week, unwind tight neck and hips, and let your whole system settle.",
    bars: [
      { label: "Tension release", level: 0.82, word: "Broad" },
      { label: "Nervous system", level: 0.88, word: "Deep" },
      { label: "Sleep carryover", level: 0.85, word: "Multi-day" },
    ],
  },
  {
    id: "tune",
    title: "1 hr · Tune",
    shortTitle: "1 hr · Tune",
    durationMinutes: 60,
    price: "$144",
    tag: "Returning",
    outcome: "Clears tight spots · Sharpens focus · Mid-week lift",
    summary: "Targeted hands-on work for a locked neck, tight jaw, or stiff lower back between heavy workdays.",
    bars: [
      { label: "Tension release", level: 0.68, word: "Focused" },
      { label: "Nervous system", level: 0.72, word: "Steady" },
      { label: "Sleep carryover", level: 0.7, word: "Clear" },
    ],
  },
  {
    id: "deep",
    title: "1.5 hr · Deep",
    shortTitle: "1.5 hr · Deep",
    durationMinutes: 90,
    price: "$197",
    tag: "Returning",
    outcome: "Opens deep load · Quiets the loop · Deeper sleep",
    summary: "Slow, unhurried work for heavy output weeks when your shoulders will not drop and your mind stays awake at 2 AM.",
    bars: [
      { label: "Tension release", level: 0.88, word: "Thorough" },
      { label: "Nervous system", level: 0.9, word: "Quiet" },
      { label: "Sleep carryover", level: 0.9, word: "Deep" },
    ],
  },
  {
    id: "rebuild",
    title: "2 hr · Rebuild",
    shortTitle: "2 hr · Rebuild",
    durationMinutes: 120,
    price: "$244",
    tag: "Returning",
    outcome: "Head-to-toe release · Stillness for days · Full-system reset",
    summary: "Full-body recovery after stacked travel, long launches, or heavy training blocks.",
    bars: [
      { label: "Tension release", level: 0.98, word: "Complete" },
      { label: "Nervous system", level: 0.98, word: "Full reset" },
      { label: "Sleep carryover", level: 0.96, word: "Lasting" },
    ],
  },
];

const TENSION_LABELS = {
  "neck-jaw": "Neck & jaw",
  "hips-back": "Hips & low back",
  "wired-mind": "Wired mind / 2 AM wake-ups",
  "full-body": "Heavy training / full body",
};

const PACE_LABELS = {
  "first-time": "First visit",
  "mid-week": "Mid-week load",
  "heavy-week": "Heavy output week",
  "stacked": "Weeks stacked up",
};

// Analytics event bridge (Meta Pixel + GA4 ready)
function trackEvent(eventName, params = {}) {
  if (typeof window.fbq === "function") {
    window.fbq("trackCustom", eventName, params);
  }
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
}

// -----------------------------------------------------------------------------
// Navigation
// -----------------------------------------------------------------------------
const screens = {
  mind: document.getElementById("screen-mind"),
  body: document.getElementById("screen-body"),
  reboot: document.getElementById("screen-reboot"),
};
const dockItems = document.querySelectorAll(".dock-item");

function navigate(target) {
  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle("active", key === target);
  });
  dockItems.forEach((btn) => {
    const active = btn.dataset.nav === target;
    btn.classList.toggle("active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-nav]").forEach((el) => {
  el.addEventListener("click", () => navigate(el.dataset.nav));
});

// -----------------------------------------------------------------------------
// Screen 1: Mind (60s 4-4-6 Breathing Orb + Web Audio + Mobile Haptics)
// -----------------------------------------------------------------------------
const orbWrapper = document.getElementById("orb-wrapper");
const orbCue = document.getElementById("orb-cue");
const orbTimer = document.getElementById("orb-timer");
const btnToggleReset = document.getElementById("btn-toggle-reset");
const btnToggleSound = document.getElementById("btn-toggle-sound");
const postResetPrompt = document.getElementById("post-reset-prompt");

let resetRunning = false;
let soundEnabled = true;
let remainingSeconds = 60;
let tickInterval = null;
let phaseTimeout = null;
let audioCtx = null;

function playWarmTone(freq = 220, duration = 0.6) {
  if (!soundEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration + 0.05);
  } catch {
    // Audio blocked or unsupported
  }
}

function pulseHaptic(pattern) {
  if (navigator.vibrate) {
    navigator.vibrate(pattern);
  }
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function runCyclePhase(phase) {
  if (!resetRunning) return;
  orbWrapper.dataset.phase = phase;

  if (phase === "inhale") {
    orbCue.textContent = "Inhale";
    playWarmTone(220, 0.7);
    pulseHaptic(20);
    phaseTimeout = setTimeout(() => runCyclePhase("hold"), 4000);
  } else if (phase === "hold") {
    orbCue.textContent = "Hold";
    playWarmTone(277.18, 0.45);
    phaseTimeout = setTimeout(() => runCyclePhase("exhale"), 4000);
  } else if (phase === "exhale") {
    orbCue.textContent = "Exhale";
    playWarmTone(174.61, 0.9);
    pulseHaptic([15, 40, 15]);
    phaseTimeout = setTimeout(() => runCyclePhase("inhale"), 6000);
  }
}

function stopReset(completed = false) {
  resetRunning = false;
  clearInterval(tickInterval);
  clearTimeout(phaseTimeout);
  orbWrapper.dataset.phase = "idle";
  btnToggleReset.textContent = completed ? "Run Another 60s" : "Start 60s Reset";
  if (completed) {
    orbCue.textContent = "Settled";
    orbTimer.textContent = "00:00";
    postResetPrompt.classList.remove("hidden");
    playWarmTone(261.63, 1.1);
    pulseHaptic([25, 60, 25]);
  } else {
    orbCue.textContent = "Ready";
    remainingSeconds = 60;
    orbTimer.textContent = formatTime(remainingSeconds);
  }
}

function startReset() {
  resetRunning = true;
  remainingSeconds = 60;
  orbTimer.textContent = formatTime(remainingSeconds);
  postResetPrompt.classList.add("hidden");
  btnToggleReset.textContent = "Pause";
  trackEvent("Reset_Started");

  runCyclePhase("inhale");
  tickInterval = setInterval(() => {
    remainingSeconds -= 1;
    orbTimer.textContent = formatTime(Math.max(0, remainingSeconds));
    if (remainingSeconds <= 0) {
      stopReset(true);
    }
  }, 1000);
}

btnToggleReset.addEventListener("click", () => {
  if (resetRunning) stopReset(false);
  else startReset();
});

btnToggleSound.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  btnToggleSound.textContent = `Sound: ${soundEnabled ? "On" : "Off"}`;
  btnToggleSound.setAttribute("aria-pressed", String(soundEnabled));
});

// -----------------------------------------------------------------------------
// Screen 2: Body (2-Tap Body Check + State Card PNG + All Reboots)
// -----------------------------------------------------------------------------
let selectedTension = null;
let selectedPace = null;
let currentRecommended = REBOOTS[0];

const recommendationCard = document.getElementById("recommendation-card");
const recTitle = document.getElementById("rec-title");
const recPrice = document.getElementById("rec-price");
const recSummary = document.getElementById("rec-summary");
const recBars = document.getElementById("rec-bars");
const shareStatus = document.getElementById("share-status");

function computeRecommendation() {
  if (selectedPace === "first-time") return REBOOTS[0];
  if (selectedPace === "stacked" || selectedTension === "full-body") return REBOOTS[3];
  if (selectedPace === "heavy-week" || selectedTension === "wired-mind") return REBOOTS[2];
  return REBOOTS[1];
}

function renderRecommendation() {
  if (!selectedTension || !selectedPace) return;
  currentRecommended = computeRecommendation();
  recTitle.textContent = currentRecommended.title;
  recPrice.textContent = currentRecommended.price;
  recSummary.textContent = currentRecommended.summary;
  recBars.innerHTML = currentRecommended.bars
    .map(
      (b) => `
      <div class="depth-row">
        <span class="depth-label">${b.label}</span>
        <div class="depth-track"><div class="depth-fill" style="width:${Math.round(b.level * 100)}%"></div></div>
        <span class="depth-word">${b.word}</span>
      </div>`
    )
    .join("");
  recommendationCard.classList.remove("hidden");
  trackEvent("BodyCheck_Completed", {
    tension: selectedTension,
    pace: selectedPace,
    recommended: currentRecommended.id,
  });
}

document.querySelectorAll("#tension-options .pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#tension-options .pill").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    selectedTension = btn.dataset.tension;
    renderRecommendation();
  });
});

document.querySelectorAll("#pace-options .pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#pace-options .pill").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    selectedPace = btn.dataset.pace;
    renderRecommendation();
  });
});

document.getElementById("btn-select-recommended").addEventListener("click", () => {
  selectRebootTier(currentRecommended.id);
  const notesEl = document.getElementById("input-notes");
  if (selectedTension && !notesEl.value) {
    notesEl.value = TENSION_LABELS[selectedTension];
  }
  navigate("reboot");
});

// Generate branded PNG State Card (1080x1350)
async function generateAndShareStateCard() {
  const canvas = document.getElementById("state-card-canvas");
  const ctx = canvas.getContext("2d");

  // Warm alabaster background
  ctx.fillStyle = "#F7F5F0";
  ctx.fillRect(0, 0, 1080, 1350);

  // Subtle mineral stone inner frame
  ctx.fillStyle = "#EFECE5";
  ctx.fillRect(72, 72, 936, 1206);

  // Concentric eucalyptus orb
  ctx.strokeStyle = "#1F564F";
  for (let i = 1; i <= 5; i++) {
    ctx.lineWidth = i === 1 ? 3 : 1.5;
    ctx.globalAlpha = 0.2 + i * 0.14;
    ctx.beginPath();
    ctx.arc(540, 410, 42 * i, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Typography
  ctx.fillStyle = "#1F564F";
  ctx.textAlign = "center";
  ctx.font = "600 26px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("MIND BODY REBOOT · STATE CARD", 540, 150);

  ctx.font = "400 58px 'Fraunces', Georgia, serif";
  ctx.fillText("60-Second Reset Complete", 540, 740);

  ctx.fillStyle = "#52615D";
  ctx.font = "400 32px 'Plus Jakarta Sans', sans-serif";
  const tensionLine = selectedTension ? TENSION_LABELS[selectedTension] : "Baseline check";
  const paceLine = selectedPace ? PACE_LABELS[selectedPace] : "Steady reset";
  ctx.fillText(`Focus: ${tensionLine}`, 540, 845);
  ctx.fillText(`Week Pace: ${paceLine}`, 540, 900);

  ctx.fillStyle = "#1F564F";
  ctx.font = "500 30px 'IBM Plex Mono', monospace";
  ctx.fillText(`Matched Pass: ${currentRecommended.shortTitle}`, 540, 1015);

  ctx.fillStyle = "#52615D";
  ctx.font = "400 24px 'IBM Plex Mono', monospace";
  ctx.fillText(CONFIG.sitePathLabel, 540, 1185);

  canvas.toBlob(async (blob) => {
    if (!blob) return;
    const file = new File([blob], "mind-body-reboot-state-card.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "Mind Body Reboot — State Card",
          text: `Took 60 seconds to reset. Try it free: ${CONFIG.sitePathLabel}`,
        });
        shareStatus.textContent = "State card shared.";
        return;
      } catch {
        // Fallback to download below
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mind-body-reboot-state-card.png";
    a.click();
    URL.revokeObjectURL(url);
    shareStatus.textContent = "State card saved to your device.";
  }, "image/png");
}

document.getElementById("btn-share-card").addEventListener("click", generateAndShareStateCard);

// Render All Reboots list
const rebootListEl = document.getElementById("reboot-list");
rebootListEl.innerHTML = REBOOTS.map(
  (r) => `
  <button type="button" class="reboot-item" data-pick-tier="${r.id}">
    <div class="reboot-item-top">
      <span class="reboot-item-title">${r.title}</span>
      <span class="mono price-secondary">${r.price}</span>
    </div>
    <span class="reboot-item-desc">${r.outcome}</span>
  </button>`
).join("");

rebootListEl.querySelectorAll("[data-pick-tier]").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectRebootTier(btn.dataset.pickTier);
    navigate("reboot");
  });
});

// -----------------------------------------------------------------------------
// Screen 3: Reboot Pass (Google Calendar Deep Link + .ics Download)
// -----------------------------------------------------------------------------
const selectTierEl = document.getElementById("select-tier");
const passNameEl = document.getElementById("pass-session-name");
const passPriceEl = document.getElementById("pass-session-price");
const passOutcomeEl = document.getElementById("pass-session-outcome");
const inputDateEl = document.getElementById("input-date");

// Default preferred day to tomorrow (24h notice)
const tomorrow = new Date(Date.now() + 86400000);
inputDateEl.value = tomorrow.toISOString().split("T")[0];
inputDateEl.min = tomorrow.toISOString().split("T")[0];

selectTierEl.innerHTML = REBOOTS.map(
  (r) => `<option value="${r.id}">${r.title} — ${r.price}</option>`
).join("");

function selectRebootTier(tierId) {
  const tier = REBOOTS.find((r) => r.id === tierId) || REBOOTS[0];
  selectTierEl.value = tier.id;
  passNameEl.textContent = tier.shortTitle;
  passPriceEl.textContent = tier.price;
  passOutcomeEl.textContent = tier.outcome;
}

selectTierEl.addEventListener("change", (e) => selectRebootTier(e.target.value));
selectRebootTier("first-visit");

function escapeIcsText(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n/g, "\\n")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\n");
}

function getBookingPayload() {
  const tier = REBOOTS.find((r) => r.id === selectTierEl.value) || REBOOTS[0];
  const dateStr = inputDateEl.value;
  const timeStr = document.getElementById("select-window").value;
  const name = document.getElementById("input-name").value.trim();
  const email = document.getElementById("input-email").value.trim();
  const notes = document.getElementById("input-notes").value.trim();

  const start = new Date(`${dateStr}T${timeStr}:00`);
  const end = new Date(start.getTime() + tier.durationMinutes * 60000);

  const fmtUTC = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const title = `Mind Body Reboot — ${tier.shortTitle} (${name || "Client"})`;
  const details = [
    `Session: ${tier.title} (${tier.price})`,
    `Client: ${name || "Not provided"} (${email || "Not provided"})`,
    notes ? `Focus area: ${notes}` : null,
    "Location: Private in-home session (address confirmed via reply).",
    "24 hours notice appreciated.",
  ]
    .filter(Boolean)
    .join("\n");

  return { tier, start, end, fmtUTC, title, details, name, email };
}

document.getElementById("booking-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const b = getBookingPayload();
  trackEvent("SessionPass_Booked", { tier: b.tier.id, method: "google_calendar" });

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: b.title,
    dates: `${b.fmtUTC(b.start)}/${b.fmtUTC(b.end)}`,
    details: b.details.replace(/\n/g, "\\n"),
    add: CONFIG.practitionerEmail,
  });
  window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, "_blank", "noopener");
});

document.getElementById("btn-download-ics").addEventListener("click", () => {
  const form = document.getElementById("booking-form");
  if (!form.reportValidity()) return;
  const b = getBookingPayload();
  trackEvent("SessionPass_Booked", { tier: b.tier.id, method: "ics_download" });

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mind Body Reboot//Erik H. Bush//EN",
    "BEGIN:VEVENT",
    `DTSTART:${b.fmtUTC(b.start)}`,
    `DTEND:${b.fmtUTC(b.end)}`,
    `SUMMARY:${escapeIcsText(b.title)}`,
    `DESCRIPTION:${escapeIcsText(b.details)}`,
    `ATTENDEE;CN=${escapeIcsText(CONFIG.practitionerName)}:mailto:${CONFIG.practitionerEmail}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mind-body-reboot-${b.tier.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
});

// Deep link handling (?mode=reset)
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("mode") === "reset") {
  navigate("mind");
} else if (urlParams.get("mode") === "body") {
  navigate("body");
} else if (urlParams.get("mode") === "reboot") {
  navigate("reboot");
}
