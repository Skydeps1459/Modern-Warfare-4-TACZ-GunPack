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

  el.append(svg, badge);
  return el;
}

function collectTargets() {
  const seen = new Set();
  const list = [];
  for (const node of document.querySelectorAll(TARGET_SELECTOR)) {
    if (seen.has(node)) continue;
    const rect = node.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) continue;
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
  if (activeRun.rafId) cancelAnimationFrame(activeRun.rafId);
  for (const el of activeRun.targets) {
    el.classList.remove("swarm-hidden", "swarm-building", "swarm-built");
    el.style.removeProperty("--swarm-delay");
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
  const startX = rect.left + Math.min(18, rect.width * 0.15);
  const startY = rect.top + Math.min(14, rect.height * 0.2);
  const endX = rect.right - Math.min(14, rect.width * 0.1);
  const endY = rect.bottom - Math.min(10, rect.height * 0.15);

  cursorState.el.style.opacity = "1";
  cursorState.el.style.transform = `translate3d(${startX}px, ${startY}px, 0)`;

  if (!(await sleep(140, run))) return;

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

  if (!(await sleep(230, run))) {
    box.remove();
    return;
  }

  target.classList.remove("swarm-hidden");
  target.classList.add("swarm-built");
  box.classList.add("swarm-drag-done");

  await sleep(170, run);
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

  const targets = collectTargets();
  if (targets.length === 0) return;

  const layer = document.createElement("div");
  layer.className = "swarm-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);

  const run = {
    cancelled: false,
    targets,
    layer,
    rafId: 0
  };
  activeRun = run;
  setReplayButtonState(true);

  const viewportH = window.innerHeight || 800;
  for (const el of targets) {
    el.classList.remove("swarm-built");
    el.classList.add("swarm-hidden");
  }

  const cursors = AGENTS.map((agent, index) => {
    const el = createCursorElement(agent);
    const initX = (window.innerWidth * (0.15 + index * 0.14));
    const initY = Math.min(viewportH * 0.25, 180) + (index % 2) * 32;
    el.style.transform = `translate3d(${initX}px, ${initY}px, 0)`;
    layer.append(el);
    return { agent, el, busy: false };
  });

  const queue = [...targets];

  const nextAvailableTarget = () => {
    const vh = window.innerHeight || 800;
    const inViewIndex = queue.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return r.bottom >= -40 && r.top <= vh + 120;
    });
    if (inViewIndex >= 0) {
      return queue.splice(inViewIndex, 1)[0];
    }
    return null;
  };

  const worker = async (cursorState, staggerMs) => {
    if (!(await sleep(staggerMs, run))) return;
    while (!run.cancelled && queue.length > 0) {
      const target = nextAvailableTarget();
      if (!target) {
        if (!(await sleep(160, run))) return;
        continue;
      }
      await animateCursorBuild(cursorState, target, layer, run);
    }
    cursorState.el.style.opacity = "0";
  };

  // Start workers for visible elements; auto-complete off-screen elements after scroll or timeout
  const finishRemainingTimer = setTimeout(() => {
    if (!run.cancelled && queue.length > 0) {
      while (queue.length > 0) {
        const el = queue.shift();
        el.classList.remove("swarm-hidden");
        el.classList.add("swarm-built");
      }
    }
  }, 6500);

  await Promise.all(cursors.map((c, idx) => worker(c, idx * 65)));
  clearTimeout(finishRemainingTimer);

  if (!run.cancelled) {
    stopSwarmIntro();
  }
}

function initSwarmControls() {
  const replayBtn = document.querySelector("#swarm-replay-btn");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      if (activeRun) {
        stopSwarmIntro();
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => startSwarmIntro({ markSeen: true }), 180);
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
    // Wait briefly so dynamic content (guns, blog, updates) is in the DOM
    setTimeout(() => {
      startSwarmIntro({ markSeen: true });
    }, 320);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSwarmControls);
} else {
  initSwarmControls();
}
