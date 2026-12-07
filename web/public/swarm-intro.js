import { uiText } from "./i18n.js?v=20261101-1";

const STORAGE_KEY = "mw4_swarm_intro_seen_v1";
const IDLE_FINISH_MS = 20000;

const AGENTS = [
  { name: "Skydeps1459", color: "#c7f36b" },
  { name: "TACZ-Core", color: "#6be4f3" },
  { name: "MeshLoader", color: "#f3c96b" },
  { name: "ShaderOps", color: "#a5a6ff" },
  { name: "SoundLab", color: "#7ee787" }
];

const TARGET_SELECTOR = [
  ".hero-copy .eyebrow", ".hero-copy h1", ".hero-copy .hero-lead", ".hero-actions",
  ".hero-stats > div", ".deployment-card", ".ticker", ".changelog-hero",
  ".section-heading", ".thanks-card", ".gun-card", ".blog-card", ".update-card",
  ".home-website-update", ".release-entry", ".steps > li", "footer"
].join(", ");

let activeRun = null;

const wait = (ms, run) => new Promise((r) => setTimeout(() => r(!run.cancelled), ms));

function createCursor(agent) {
  const el = document.createElement("div");
  el.className = "swarm-cursor";
  el.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 2l15 9.5-6.6 1.7-3.2 6.3z" fill="${agent.color}" stroke="#090b0a" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  const badge = document.createElement("span");
  badge.className = "swarm-badge";
  badge.textContent = agent.name;
  badge.style.backgroundColor = agent.color;
  el.append(badge);
  return el;
}

function moveCursor(c, x, y, ms) {
  c.el.style.transitionDuration = `${ms}ms, 260ms`;
  c.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  c.x = x;
  c.y = y;
}

function setButton(playing) {
  const btn = document.querySelector("#swarm-replay-btn");
  if (!btn) return;
  btn.dataset.playing = playing ? "true" : "false";
  const label = btn.querySelector(".swarm-btn-label");
  if (label) label.textContent = playing ? uiText("跳过动效", "Skip swarm") : uiText("重构动画", "Swarm FX");
}

function stopSwarmIntro() {
  const run = activeRun;
  if (!run) return;
  run.cancelled = true;
  run.observer?.disconnect();
  clearTimeout(run.idleTimer);
  run.waiters.splice(0).forEach((fn) => fn());
  for (const el of run.targets) el.classList.remove("swarm-hidden", "swarm-built");
  run.layer.classList.add("swarm-layer-out");
  setTimeout(() => run.layer.remove(), 320);
  activeRun = null;
  setButton(false);
}

async function build(c, target, run) {
  const rect = target.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // Element scrolled out of view before we reached it — just reveal it
  if (rect.bottom < 0 || rect.top > vh) {
    target.classList.replace("swarm-hidden", "swarm-built");
    return;
  }
  const sx = Math.max(6, rect.left - 2);
  const sy = Math.max(6, rect.top - 2);
  const ex = Math.min(vw - 110, rect.right);
  const ey = Math.min(vh - 30, rect.bottom);

  c.el.style.opacity = "1";
  const dist = Math.hypot(sx - c.x, sy - c.y);
  const travel = Math.min(620, 260 + dist * 0.35);
  moveCursor(c, sx, sy, travel);
  if (!(await wait(travel + 60, run))) return;

  const box = document.createElement("div");
  box.className = "swarm-drag-box";
  box.style.setProperty("--swarm-color", c.agent.color);
  Object.assign(box.style, { left: `${sx}px`, top: `${sy}px`, width: "0px", height: "0px" });
  run.layer.append(box);

  const dragMs = Math.min(720, 380 + (rect.width * rect.height) / 2600);
  box.getBoundingClientRect();
  box.style.transitionDuration = `${dragMs}ms`;
  box.style.width = `${Math.max(12, ex - sx)}px`;
  box.style.height = `${Math.max(12, ey - sy)}px`;
  moveCursor(c, ex, ey, dragMs);
  if (!(await wait(dragMs + 40, run))) return box.remove();

  target.classList.replace("swarm-hidden", "swarm-built");
  box.classList.add("swarm-drag-done");
  setTimeout(() => box.remove(), 420);
  await wait(180, run);
}

export function startSwarmIntro() {
  if (activeRun) return stopSwarmIntro();
  try { localStorage.setItem(STORAGE_KEY, "1"); } catch { /* ignore */ }

  const targets = [...new Set(document.querySelectorAll(TARGET_SELECTOR))].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width >= 8 && r.height >= 8 && r.bottom > -40;
  });
  if (!targets.length) return;

  const layer = document.createElement("div");
  layer.className = "swarm-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);

  const run = { cancelled: false, targets, layer, waiters: [], ready: [], pending: new Set(targets), idleTimer: 0 };
  activeRun = run;
  setButton(true);
  targets.forEach((el) => el.classList.add("swarm-hidden"));

  const wake = () => run.waiters.splice(0).forEach((fn) => fn());
  const bumpIdle = () => {
    clearTimeout(run.idleTimer);
    run.idleTimer = setTimeout(stopSwarmIntro, IDLE_FINISH_MS);
  };
  bumpIdle();

  // Queue elements in document order as they enter the viewport
  run.observer = new IntersectionObserver((entries) => {
    let added = false;
    for (const e of entries) {
      if (e.isIntersecting && run.pending.has(e.target)) {
        run.pending.delete(e.target);
        run.ready.push(e.target);
        run.observer.unobserve(e.target);
        added = true;
      }
    }
    if (added) {
      run.ready.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      bumpIdle();
      wake();
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  targets.forEach((el) => run.observer.observe(el));

  const count = window.innerWidth < 760 ? 2 : AGENTS.length;
  const cursors = AGENTS.slice(0, count).map((agent, i) => {
    const c = { agent, el: createCursor(agent), x: window.innerWidth * (0.2 + i * 0.15), y: -40 };
    c.el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
    layer.append(c.el);
    return c;
  });

  const worker = async (c, delay) => {
    if (!(await wait(delay, run))) return;
    while (!run.cancelled) {
      const target = run.ready.shift();
      if (target) {
        await build(c, target, run);
        continue;
      }
      if (!run.pending.size) break;
      c.el.style.opacity = "0";
      await new Promise((r) => run.waiters.push(r));
    }
    c.el.style.opacity = "0";
  };

  Promise.all(cursors.map((c, i) => worker(c, i * 180))).then(() => {
    if (activeRun === run) stopSwarmIntro();
  });
}

function init() {
  document.querySelector("#swarm-replay-btn")?.addEventListener("click", () => {
    if (activeRun) return stopSwarmIntro();
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => startSwarmIntro());
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeRun) stopSwarmIntro();
  });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let seen = false;
  try { seen = localStorage.getItem(STORAGE_KEY) === "1"; } catch { /* ignore */ }
  if (!seen) setTimeout(startSwarmIntro, 380);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
