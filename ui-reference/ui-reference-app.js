const WHEEL_COLORS = [
  "#3b82f6", "#8b5cf6", "#ec4899", "#ef4444", "#f97316",
  "#eab308", "#22c55e", "#14b8a6", "#6366f1", "#a855f7",
];

const WHEEL_PASTELS = [
  "#bfdbfe", "#ddd6fe", "#fbcfe8", "#fecaca", "#fed7aa",
  "#fef08a", "#bbf7d0", "#99f6e4", "#c7d2fe", "#e9d5ff",
];

const CARNIVAL_RED = "#dc2626";
const CARNIVAL_WHITE = "#fafafa";

let wheelStyle = "soft3d";

const WHEEL_SIZE_DEFAULT = 520;
const WHEEL_SIZE_EXPANDED = 620;
const WHEEL_LABEL_WEIGHT = 800;

const DEFAULT_ITEMS = [
  "Yes", "No", "Yes", "No", "Yes",
  "No", "Yes", "No", "Yes", "No",
];

let items = DEFAULT_ITEMS.map((label, i) => ({
  id: crypto.randomUUID(),
  label,
  visible: true,
}));

let results = [];
let rotation = 0;
let spinning = false;
let muted = false;

const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");
const WHEEL_SIZE = WHEEL_SIZE_DEFAULT;
const spinBtn = document.getElementById("spinBtn");
const itemList = document.getElementById("itemList");
const itemInput = document.getElementById("itemInput");
const inputCount = document.getElementById("inputCount");
const tableBody = document.getElementById("tableBody");
const resultsList = document.getElementById("resultsList");
const resultsEmpty = document.getElementById("resultsEmpty");
const resultModal = document.getElementById("resultModal");
const modalWinner = document.getElementById("modalWinner");

function visibleItems() {
  return items.filter((item) => item.visible);
}

function normalizeAngle(angle) {
  const tau = Math.PI * 2;
  return ((angle % tau) + tau) % tau;
}

function getCanvasLogicalSize() {
  const dpr = window.devicePixelRatio || 1;
  return canvas.width / dpr;
}

function getWheelDisplaySize() {
  const wrap = canvas.parentElement;
  if (wrap && wrap.clientWidth > 0) {
    return Math.floor(wrap.clientWidth);
  }
  const collapsed = document.getElementById("mainLayout")?.classList.contains("is-collapsed");
  return collapsed ? WHEEL_SIZE_EXPANDED : WHEEL_SIZE_DEFAULT;
}

function setupCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const wrap = canvas.parentElement;
  const displaySize = Math.max(280, getWheelDisplaySize());

  if (wrap) {
    canvas.style.width = "100%";
    canvas.style.height = "100%";
  } else {
    canvas.style.width = `${displaySize}px`;
    canvas.style.height = `${displaySize}px`;
  }

  canvas.width = Math.round(displaySize * dpr);
  canvas.height = Math.round(displaySize * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function setupCanvasResizeObserver() {
  const wrap = canvas.parentElement;
  const card = wrap?.closest(".wheel-card");
  if (!wrap || !window.ResizeObserver) return;

  let frame = null;
  const observer = new ResizeObserver(() => {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      setupCanvas();
      drawWheel();
    });
  });

  observer.observe(wrap);
  if (card) observer.observe(card);
}

function getWheelLabelFontSize(size) {
  return Math.max(13, Math.round(size * 0.034));
}

function isDarkTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark";
}

function getWheelStyle() {
  return wheelStyle;
}

function truncateLabel(label, max = 14) {
  return label.length > max ? label.slice(0, max - 1) + "…" : label;
}

function drawEmptyWheel(cx, cy, radius, dark) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = dark ? "#1a2233" : "#f1f5f9";
  ctx.fill();
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.08)" : "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = dark ? "#64748b" : "#94a3b8";
  ctx.font = "600 16px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Add items", cx, cy);
}

function drawHub(cx, cy, hubRadius, dark) {
  ctx.beginPath();
  ctx.arc(cx, cy, hubRadius, 0, Math.PI * 2);
  ctx.fillStyle = dark ? "#131926" : "#ffffff";
  ctx.fill();
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.1)" : "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawSliceLabel(start, slice, cx, cy, radius, label, opts = {}) {
  const {
    color = "#fff",
    fontSize = 13,
    fontWeight = WHEEL_LABEL_WEIGHT,
    shadow = true,
    offset = 20,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(start + slice / 2);
  ctx.textAlign = "right";
  ctx.fillStyle = color;
  ctx.font = `${fontWeight} ${fontSize}px Inter, sans-serif`;
  if (shadow) {
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.shadowBlur = 4;
  }
  ctx.fillText(label, radius - offset, 4);
  ctx.restore();
}

function drawWheelModern(active, cx, cy, radius, slice, dark, size) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
  ctx.fillStyle = dark ? "#131926" : "#ffffff";
  ctx.fill();

  active.forEach((item, i) => {
    const start = rotation + i * slice - Math.PI / 2;
    const end = start + slice;
    const color = WHEEL_COLORS[i % WHEEL_COLORS.length];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawSliceLabel(start, slice, cx, cy, radius, truncateLabel(item.label), {
      fontSize: getWheelLabelFontSize(size),
    });
  });

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.06)";
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawWheelSoft3d(active, cx, cy, radius, slice, dark, size) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
  ctx.fillStyle = dark ? "#0f1419" : "#e2e8f0";
  ctx.fill();

  active.forEach((item, i) => {
    const start = rotation + i * slice - Math.PI / 2;
    const end = start + slice;
    const base = WHEEL_COLORS[i % WHEEL_COLORS.length];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();

    const mid = start + slice / 2;
    const gx = cx + Math.cos(mid) * radius * 0.35;
    const gy = cy + Math.sin(mid) * radius * 0.35;
    const grad = ctx.createRadialGradient(gx, gy, 0, cx, cy, radius);
    grad.addColorStop(0, lightenColor(base, 28));
    grad.addColorStop(0.55, base);
    grad.addColorStop(1, darkenColor(base, 18));
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawSliceLabel(start, slice, cx, cy, radius, truncateLabel(item.label), {
      fontSize: getWheelLabelFontSize(size),
    });
  });

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.15)" : "rgba(15,23,42,0.08)";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.04)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawWheelCarnival(active, cx, cy, radius, slice, dark, size) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 10, 0, Math.PI * 2);
  ctx.fillStyle = dark ? "#1c1917" : "#292524";
  ctx.fill();

  active.forEach((item, i) => {
    const start = rotation + i * slice - Math.PI / 2;
    const end = start + slice;
    const isRed = i % 2 === 0;
    const fill = isRed ? CARNIVAL_RED : CARNIVAL_WHITE;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = isRed ? "#991b1b" : "#e7e5e4";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawSliceLabel(start, slice, cx, cy, radius, truncateLabel(item.label), {
      color: isRed ? "#fff" : "#1c1917",
      fontSize: getWheelLabelFontSize(size),
      shadow: isRed,
    });
  });

  for (let i = 0; i < active.length; i++) {
    const angle = rotation + i * slice - Math.PI / 2;
    const bx = cx + Math.cos(angle) * (radius - 1);
    const by = cy + Math.sin(angle) * (radius - 1);
    ctx.beginPath();
    ctx.arc(bx, by, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.shadowColor = "#fbbf24";
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#44403c";
  ctx.lineWidth = 5;
  ctx.stroke();
}

function drawWheelMinimal(active, cx, cy, radius, slice, dark, size) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
  ctx.fillStyle = dark ? "#131926" : "#ffffff";
  ctx.fill();
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.1)" : "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.stroke();

  active.forEach((item, i) => {
    const start = rotation + i * slice - Math.PI / 2;
    const end = start + slice;
    const fill = WHEEL_PASTELS[i % WHEEL_PASTELS.length];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = dark ? darkenColor(fill, 55) : fill;
    ctx.fill();
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.12)" : "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    drawSliceLabel(start, slice, cx, cy, radius, truncateLabel(item.label), {
      color: dark ? "#e2e8f0" : "#334155",
      fontSize: getWheelLabelFontSize(size) - 1,
      fontWeight: 700,
      shadow: false,
    });
  });
}

function lightenColor(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((num >> 16) & 255) + amount);
  const g = Math.min(255, ((num >> 8) & 255) + amount);
  const b = Math.min(255, (num & 255) + amount);
  return `rgb(${r},${g},${b})`;
}

function darkenColor(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, ((num >> 16) & 255) - amount);
  const g = Math.max(0, ((num >> 8) & 255) - amount);
  const b = Math.max(0, (num & 255) - amount);
  return `rgb(${r},${g},${b})`;
}

function drawWheel() {
  const size = getCanvasLogicalSize();
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 12;
  const dark = isDarkTheme();
  const hubRadius = size * 0.098;

  ctx.clearRect(0, 0, size, size);

  const active = visibleItems();
  if (active.length === 0) {
    drawEmptyWheel(cx, cy, radius, dark);
    return;
  }

  const slice = (Math.PI * 2) / active.length;
  const style = getWheelStyle();

  if (style === "soft3d") drawWheelSoft3d(active, cx, cy, radius, slice, dark, size);
  else if (style === "carnival") drawWheelCarnival(active, cx, cy, radius, slice, dark, size);
  else if (style === "minimal") drawWheelMinimal(active, cx, cy, radius, slice, dark, size);
  else drawWheelModern(active, cx, cy, radius, slice, dark, size);

  drawHub(cx, cy, hubRadius, dark);
}

function renderItemList() {
  itemList.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = `item-row${item.visible ? "" : " hidden-item"}`;
    li.dataset.id = item.id;
    li.innerHTML = `
      <span class="drag-handle" aria-hidden="true">⠿</span>
      <span class="item-label">${escapeHtml(item.label)}</span>
      <div class="item-actions">
        <button type="button" class="icon-btn visibility${item.visible ? "" : " is-hidden"}" title="${item.visible ? "Hide" : "Show"}" aria-label="Toggle visibility">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
        <button type="button" class="icon-btn delete" title="Delete" aria-label="Delete">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
    `;

    li.querySelector(".visibility").addEventListener("click", () => {
      item.visible = !item.visible;
      renderItemList();
      updateCounts();
      drawWheel();
      renderTable();
    });

    li.querySelector(".delete").addEventListener("click", () => {
      items = items.filter((x) => x.id !== item.id);
      renderItemList();
      updateCounts();
      drawWheel();
      renderTable();
    });

    itemList.appendChild(li);
  });
}

function renderTable() {
  tableBody.innerHTML = "";
  visibleItems().forEach((item, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${i + 1}</td><td>${escapeHtml(item.label)}</td><td>1</td>`;
    tableBody.appendChild(tr);
  });
}

function renderResults() {
  resultsEmpty.classList.toggle("hidden", results.length > 0);
  resultsList.innerHTML = "";
  results.forEach((r) => {
    const li = document.createElement("li");
    li.className = "result-row";
    li.innerHTML = `
      <span class="result-value">${escapeHtml(r.label)}</span>
      <span class="result-time">${r.time}</span>
    `;
    resultsList.appendChild(li);
  });
}

function updateCounts() {
  inputCount.textContent = items.length;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function addItem(label) {
  const trimmed = label.trim();
  if (!trimmed) return;
  if (items.length >= 30) {
    alert("Maximum 30 items allowed.");
    return;
  }
  items.push({ id: crypto.randomUUID(), label: trimmed, visible: true });
  renderItemList();
  updateCounts();
  drawWheel();
  renderTable();
}

function playSpinSound() {
  if (muted) return;
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = 220;
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.4);
  } catch (_) {
    /* audio unavailable */
  }
}

function spin() {
  const active = visibleItems();
  if (spinning || active.length === 0) return;

  spinning = true;
  spinBtn.disabled = true;
  playSpinSound();

  const winnerIndex = Math.floor(Math.random() * active.length);
  const slice = (Math.PI * 2) / active.length;
  const desiredRotation = normalizeAngle(-(winnerIndex * slice + slice / 2));
  const currentRotation = normalizeAngle(rotation);
  let delta = desiredRotation - currentRotation;
  if (delta <= 0) delta += Math.PI * 2;
  const extraSpins = (4 + Math.random() * 3) * Math.PI * 2;
  const startRotation = rotation;
  const endRotation = startRotation + extraSpins + delta;
  const duration = 4000 + Math.random() * 1500;
  const startTime = performance.now();

  function animate(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - t, 4);
    rotation = startRotation + (endRotation - startRotation) * eased;
    drawWheel();

    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      rotation = normalizeAngle(endRotation);
      spinning = false;
      spinBtn.disabled = false;

      const winner = active[winnerIndex];
      const entry = {
        label: winner.label,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      results.unshift(entry);
      renderResults();
      switchToTab("results");
      showWinner(winner.label);
    }
  }

  requestAnimationFrame(animate);
}

function showWinner(label) {
  modalWinner.textContent = label;
  resultModal.classList.remove("hidden");
}

function switchToTab(name) {
  const tabs = document.querySelectorAll(".tab");
  const panels = {
    inputs: document.getElementById("panelInputs"),
    results: document.getElementById("panelResults"),
  };

  tabs.forEach((tab) => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });

  Object.entries(panels).forEach(([key, panel]) => {
    const active = key === name;
    panel.classList.toggle("active", active);
    panel.hidden = !active;
  });
}

function setupTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => switchToTab(tab.dataset.tab));
  });
}

function updateThemeIcons(isDark) {
  const sun = document.querySelector(".icon-sun");
  const moon = document.querySelector(".icon-moon");
  if (!sun || !moon) return;
  sun.classList.toggle("hidden", isDark);
  moon.classList.toggle("hidden", !isDark);
}

function setupTheme() {
  const toggle = document.getElementById("themeToggle");
  const saved = localStorage.getItem("pw-theme");
  const isDark = saved === "dark";

  if (isDark) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }

  updateThemeIcons(isDark);

  toggle.addEventListener("click", () => {
    const currentlyDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (currentlyDark) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("pw-theme", "light");
      updateThemeIcons(false);
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("pw-theme", "dark");
      updateThemeIcons(true);
    }
    drawWheel();
  });
}

document.getElementById("addBtn").addEventListener("click", () => {
  addItem(itemInput.value);
  itemInput.value = "";
  itemInput.focus();
});

itemInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    addItem(itemInput.value);
    itemInput.value = "";
  }
});

document.getElementById("sortBtn").addEventListener("click", () => {
  items.sort((a, b) => a.label.localeCompare(b.label));
  renderItemList();
  drawWheel();
  renderTable();
});

document.getElementById("shuffleBtn").addEventListener("click", () => {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  renderItemList();
  drawWheel();
  renderTable();
});

spinBtn.addEventListener("click", spin);

function setSidebarCollapsed(collapsed) {
  const main = document.getElementById("mainLayout");
  const collapseBtn = document.getElementById("sidebarCollapseBtn");
  if (!main) return;

  main.classList.toggle("is-collapsed", collapsed);
  collapseBtn?.setAttribute("aria-expanded", collapsed ? "false" : "true");
  localStorage.setItem("pw-sidebar-collapsed", collapsed ? "1" : "0");

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setupCanvas();
      drawWheel();
    });
  });
}

function setupSidebarCollapse() {
  const collapsed = localStorage.getItem("pw-sidebar-collapsed") === "1";
  setSidebarCollapsed(collapsed);

  document.getElementById("sidebarCollapseBtn")?.addEventListener("click", () => {
    setSidebarCollapsed(true);
  });

  document.getElementById("sidebarExpandBtn")?.addEventListener("click", () => {
    setSidebarCollapsed(false);
  });
}

document.getElementById("muteToggle").addEventListener("change", (e) => {
  muted = e.target.checked;
});

document.getElementById("closeModal").addEventListener("click", () => {
  resultModal.classList.add("hidden");
});

resultModal.querySelector(".result-modal__backdrop").addEventListener("click", () => {
  resultModal.classList.add("hidden");
});

document.getElementById("createWheelBtn").addEventListener("click", () => {
  const prompt = document.getElementById("aiPrompt").value.trim();
  if (!prompt) return;
  const words = prompt.split(/[\s,]+/).filter(Boolean).slice(0, 10);
  if (words.length === 0) return;
  items = words.map((label) => ({ id: crypto.randomUUID(), label, visible: true }));
  renderItemList();
  updateCounts();
  drawWheel();
  renderTable();
});

document.querySelector('[data-action="fullscreen"]').addEventListener("click", () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

window.addEventListener("resize", () => {
  setupCanvas();
  drawWheel();
});

function setupWheelStyle() {
  const saved = localStorage.getItem("pw-wheel-style") || "soft3d";
  wheelStyle = saved;
}

function setupColorTheme() {
  const saved = localStorage.getItem("pw-color") || "coral";
  document.documentElement.setAttribute("data-color", saved);

  document.querySelectorAll(".color-swatch").forEach((swatch) => {
    swatch.classList.toggle("active", swatch.dataset.color === saved);
    swatch.addEventListener("click", () => {
      const color = swatch.dataset.color;
      document.documentElement.setAttribute("data-color", color);
      localStorage.setItem("pw-color", color);
      document.querySelectorAll(".color-swatch").forEach((s) => {
        s.classList.toggle("active", s.dataset.color === color);
      });
    });
  });
}

function setupScrollToSpin() {
  const btn = document.getElementById("scrollToSpin");
  const target = document.querySelector(".wheel-section");
  if (!btn || !target) return;
  btn.addEventListener("click", () => {
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => spinBtn.focus(), 400);
  });
}

setupCanvas();
setupCanvasResizeObserver();
setupTabs();
setupTheme();
setupColorTheme();
setupWheelStyle();
setupSidebarCollapse();
setupScrollToSpin();
renderItemList();
updateCounts();
drawWheel();
renderTable();
renderResults();
