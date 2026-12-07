import { uiText } from "./i18n.js?v=20261101-1";

const STORAGE_KEY = "mw4_swarm_intro_seen_v1";

const AGENTS = [
  { name: "Skydeps1459", color: "#c7f36b" },
  { name: "TACZ-Core", color: "#6be4f3" },
  { name: "MeshLoader", color: "#f3c96b" },
  { name: "ShaderOps", color: "#a5a6ff" },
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

function collectAllTargets() {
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
  if (activeRun.onScroll) {
    window.removeEventListener("scroll", activeRun.onScroll);
  }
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
  const startX = Math.max(8, rect.left + Math.min(20, rect.width * 0.14));
  const startY = Math.max(8, rect.top + Math.min(16, rect.height * 0.18));
  const endX = Math.min(window.innerWidth - 96, Math.max(startX + 16, rect.right - Math.min(14, rect.width * 0.1)));
  const endY = Math.min(window.innerHeight - 36, Math.max(startY + 12, rect.bottom - Math.min(10, rect.height * 0.15)));

  cursorState.el.style.opacity = "1";
  cursorState.el.style.transform = `translate3d(${startX}px, ${startY}px, 0)`;

  if (!(await sleep(220, run))) return;

  const box = document.createElement("div");
  box.className = "swarm-drag-box";
  box.style.setProperty("--swarm-color", cursorState.agent.color);
  box.style.left = `${Math.max(4, rect.left - 4)}px`;
  box.style.top = `${Math.max(4, rect.top - 4)}px`;
  box.style.width = "14px";
  box.style.height = "14px";
  layer.append(box);

  requestAnimationFrame(() => {
    if (run.cancelled) return;
    box.style.width = `${Math.max(18, rect.width + 8)}px`;
    box.style.height = `${Math.max(18, rect.height + 8)}px`;
    cursorState.el.style.transform = `translate3d(${endX}px, ${endY}px, 0)`;
  });

  if (!(await sleep(420, run))) {
    box.remove();
    return;
  }

  target.classList.remove("swarm-hidden");
  target.classList.add("swarm-built");
  box.classList.add("swarm-drag-done");

  await sleep(260, run);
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

  const targets = collectAllTargets();
  if (targets.length === 0) return;

  const layer = document.createElement("div");
  layer.className = "swarm-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);

  const queue = [];
  const pending = new Set();
  const vhInitial = window.innerHeight || 800;

  for (const el of targets) {
    const r = el.getBoundingClientRect();
    // Elements already scrolled above the current viewport stay visible
    if (r.bottom < -40) {
      el.classList.remove("swarm-hidden");
      el.classList.add("swarm-built");
    } else {
      el.classList.remove("swarm-built");
      el.classList.add("swarm-hidden");
      pending.add(el);
      queue.push(el);
    }
  }

  if (queue.length === 0) {
    layer.remove();
    return;
  }

  let wakeResolver = null;
  const wakeWorkers = () => {
    if (wakeResolver) {
      const fn = wakeResolver;
      wakeResolver = null;
      fn();
    }
  };

  const run = {
    cancelled: false,
    targets,
    layer,
    onScroll: wakeWorkers
  };
  activeRun = run;
  setReplayButtonState(true);
  window.addEventListener("scroll", wakeWorkers, { passive: true });

  const cursors = AGENTS.map((agent, index) => {
    const el = createCursorElement(agent);
    const initX = window.innerWidth * (0.16 + index * 0.15);
    const initY = Math.min(vhInitial * 0.28, 200) + (index % 2) * 30;
    el.style.transform = `translate3d(${initX}px, ${initY}px, 0)`;
    el.style.opacity = "0.9";
    layer.append(el);
    return { agent, el, index };
  });

  const claimNextVisible = () => {
    const vh = window.innerHeight || 800;
    for (let i = 0; i < queue.length; i += 1) {
      const el = queue[i];
      if (!pending.has(el)) continue;
      const r = el.getBoundingClientRect();
      // Reveal any element scrolled past above the viewport immediately
      if (r.bottom < -60) {
        pending.delete(el);
        el.classList.remove("swarm-hidden");
        el.classList.add("swarm-built");
        continue;
      }
      if (r.top <= vh + 90 && r.bottom >= -60) {
        pending.delete(el);
        return el;
      }
    }
    return null;
  };

  const parkCursorIdle = (cursorState) => {
    const vh = window.innerHeight || 800;
    const x = window.innerWidth * (0.16 + cursorState.index * 0.16);
    const y = Math.max(96, vh - 96 - (cursorState.index % 2) * 28);
    cursorState.el.style.opacity = "0.65";
    cursorState.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const worker = async (cursorState, staggerMs) => {
    if (!(await sleep(staggerMs, run))) return;
    while (!run.cancelled && pending.size > 0) {
      const target = claimNextVisible();
      if (!target) {
        parkCursorIdle(cursorState);
        await new Promise((resolve) => {
          wakeResolver = resolve;
          setTimeout(resolve, 260);
        });
        continue;
      }
      await animateCursorBuild(cursorState, target, layer, run);
      if (!(await sleep(110, run))) return;
    }
    cursorState.el.style.opacity = "0";
  };

  await Promise.all(cursors.map((c, idx) => worker(c, idx * 140)));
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
    }, 320);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSwarmControls);
} else {
  initSwarmControls();
}
