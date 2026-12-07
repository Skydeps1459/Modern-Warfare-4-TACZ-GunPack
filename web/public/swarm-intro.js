import { uiText } from "./i18n.js?v=20261101-1";

const STORAGE_KEY = "mw4_swarm_intro_seen_v1";

const AGENTS = [
  { name: "Skydeps1459", color: "#c7f36b" },
  { name: "TACZ-Core", color: "#6be4f3" },
  { name: "MeshLoader", color: "#f3c96b" },
  { name: "ShaderOps", color: "#a5a6ff" },
  { name: "Ballistics", color: "#ff7b72" },
  { name: "SoundLab", color: "#7ee787" }
];

const TARGET_SELECTOR = [
  ".hero-copy .eyebrow",
  ".hero-copy h1",
  ".hero-copy .hero-lead",
  ".hero-actions",
  ".hero-stats > div",
  ".deployment-card",
  ".ticker",
  ".changelog-hero",
  ".section-heading",
  ".thanks-card",
  ".gun-card",
  ".blog-card",
  ".update-card",
  ".home-website-update",
  ".release-entry",
  ".steps > li",
  "footer"
].join(", ");

let activeRun = null;

function createCursorElement(agent) {
  const el = document.createElement("div");
  el.className = "swarm-cursor";
  el.style.setProperty("--swarm-color", agent.color);

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M4 2l15 9.5-6.6 1.7-3.2 6.3z");
  path.setAttribute("fill", agent.color);
  path.setAttribute("stroke", "#090b0a");
  path.setAttribute("stroke-width", "1.6");
  path.setAttribute("stroke-linejoin", "round");
  svg.append(path);

  const badge = document.createElement("span");
  badge.className = "swarm-badge";
  badge.textContent = agent.name;
  badge.style.backgroundColor = agent.color;
  badge.style.color = "#090b0a";

  el.append(svg, badge);
  return el;
}

function collectVisibleTargets() {
  const seen = new Set();
  const list = [];
  const vh = window.innerHeight || 800;
  for (const node of document.querySelectorAll(TARGET_SELECTOR)) {
    if (seen.has(node)) continue;
    const rect = node.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) continue;
    // Only animate elements currently visible (or just below the fold)
    if (rect.bottom < -20 || rect.top > vh + 160) continue;
    seen.add(node);
    list.push(node);
  }
  return list;
}

function setReplayButtonState(playing) {
  const btn = document.querySelector("#swarm-replay-btn");
  if (!btn) return;
  btn.dataset.playing = playing ? "true" : "false";
  const label = btn.querySelector(".swarm-btn-label");
  if (label) {
    label.textContent = playing
      ? uiText("跳过动效", "Skip swarm")
      : uiText("重构动画", "Swarm FX");
  }
}

function stopSwarmIntro() {
  if (!activeRun) return;
  activeRun.cancelled = true;
  if (activeRun.safetyTimer) clearTimeout(activeRun.safetyTimer);
  for (const el of activeRun.targets) {
    el.classList.remove("swarm-hidden", "swarm-built");
  }
  activeRun.layer?.remove();
  activeRun = null;
  setReplayButtonState(false);
}

function sleep(ms, run) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(!run.cancelled), ms);
  });
}

async function animateCursorBuild(cursorState, target, layer, run) {
  if (run.cancelled) return;
  const rect = target.getBoundingClientRect();
  const startX = Math.max(8, rect.left + Math.min(18, rect.width * 0.15));
  const startY = Math.max(8, rect.top + Math.min(14, rect.height * 0.2));
  const endX = Math.min(window.innerWidth - 90, rect.right - Math.min(14, rect.width * 0.1));
  const endY = Math.min(window.innerHeight - 36, rect.bottom - Math.min(10, rect.height * 0.15));

  cursorState.el.style.opacity = "1";
  cursorState.el.style.transform = `translate3d(${startX}px, ${startY}px, 0)`;

  if (!(await sleep(120, run))) return;

  const box = document.createElement("div");
  box.className = "swarm-drag-box";
  box.style.setProperty("--swarm-color", cursorState.agent.color);
  box.style.left = `${Math.max(4, rect.left - 3)}px`;
  box.style.top = `${Math.max(4, rect.top - 3)}px`;
  box.style.width = "12px";
  box.style.height = "12px";
  layer.append(box);

  requestAnimationFrame(() => {
    if (run.cancelled) return;
    box.style.width = `${Math.max(16, rect.width + 6)}px`;
    box.style.height = `${Math.max(16, rect.height + 6)}px`;
    cursorState.el.style.transform = `translate3d(${endX}px, ${endY}px, 0)`;
  });

  if (!(await sleep(220, run))) {
    box.remove();
    return;
  }

  target.classList.remove("swarm-hidden");
  target.classList.add("swarm-built");
  box.classList.add("swarm-drag-done");

  await sleep(150, run);
  box.remove();
}

export async function startSwarmIntro({ markSeen = true } = {}) {
  if (activeRun) {
    stopSwarmIntro();
    return;
  }

  if (markSeen) {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures in private browsing
    }
  }

  const targets = collectVisibleTargets();
  if (targets.length === 0) return;

  const layer = document.createElement("div");
  layer.className = "swarm-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);

  const run = {
    cancelled: false,
    targets,
    layer,
    safetyTimer: 0
  };
  activeRun = run;
  setReplayButtonState(true);

  run.safetyTimer = setTimeout(() => {
    stopSwarmIntro();
  }, 4500);

  const viewportH = window.innerHeight || 800;
  for (const el of targets) {
    el.classList.remove("swarm-built");
    el.classList.add("swarm-hidden");
  }

  const cursors = AGENTS.map((agent, index) => {
    const el = createCursorElement(agent);
    const initX = window.innerWidth * (0.14 + index * 0.13);
    const initY = Math.min(viewportH * 0.25, 180) + (index % 2) * 28;
    el.style.transform = `translate3d(${initX}px, ${initY}px, 0)`;
    layer.append(el);
    return { agent, el };
  });

  const queue = [...targets];

  const worker = async (cursorState, staggerMs) => {
    if (!(await sleep(staggerMs, run))) return;
    while (!run.cancelled && queue.length > 0) {
      const target = queue.shift();
      if (!target) break;
      await animateCursorBuild(cursorState, target, layer, run);
    }
    cursorState.el.style.opacity = "0";
  };

  await Promise.all(cursors.map((c, idx) => worker(c, idx * 55)));
  stopSwarmIntro();
}

function initSwarmControls() {
  const replayBtn = document.querySelector("#swarm-replay-btn");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      if (activeRun) {
        stopSwarmIntro();
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
        requestAnimationFrame(() => startSwarmIntro({ markSeen: true }));
      }
    });
  }

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  let alreadySeen = false;
  try {
    alreadySeen = localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    alreadySeen = false;
  }

  if (!alreadySeen) {
    setTimeout(() => {
      startSwarmIntro({ markSeen: true });
    }, 280);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSwarmControls);
} else {
  initSwarmControls();
}
