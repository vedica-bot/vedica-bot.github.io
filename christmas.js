/* Vedica — Lightweight Christmas Theme with persistent On/Off toggle */
(() => {
  const KEY = "vedica_xmas_theme";
  const isEnabled = () => {
    const saved = localStorage.getItem(KEY);
    return saved === null ? true : saved === "on";
  };

  const style = document.createElement("style");
  style.textContent = `
    .vx-garland {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 12px;
      pointer-events: none;
      z-index: 60;
      display: flex;
      justify-content: space-around;
      align-items: flex-start;
      overflow: hidden;
      opacity: 0.9;
    }
    .vx-bulb {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      margin-top: 2px;
      animation: vxGlow 2.4s ease-in-out infinite;
    }
    .vx-bulb.c1 { background: #22d3ee; box-shadow: 0 0 8px #22d3ee; }
    .vx-bulb.c2 { background: #f43f5e; box-shadow: 0 0 8px #f43f5e; animation-delay: 0.6s; }
    .vx-bulb.c3 { background: #fbbf24; box-shadow: 0 0 8px #fbbf24; animation-delay: 1.2s; }
    .vx-bulb.c4 { background: #10b981; box-shadow: 0 0 8px #10b981; animation-delay: 1.8s; }
    @keyframes vxGlow {
      0%, 100% { opacity: 0.55; transform: scale(0.9); }
      50% { opacity: 1; transform: scale(1.15); }
    }

    .vx-snow {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 55;
      overflow: hidden;
    }
    .vx-flake {
      position: absolute;
      top: -16px;
      border-radius: 50%;
      background: rgba(235, 245, 255, 0.85);
      will-change: transform;
      animation: vxFall linear infinite;
    }
    @keyframes vxFall {
      0% { transform: translate3d(0, -16px, 0); }
      100% { transform: translate3d(var(--drift, 24px), 104vh, 0); }
    }

    .vx-toggle {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 70;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid rgba(34, 211, 238, 0.35);
      background: rgba(10, 15, 24, 0.92);
      color: #e2e8f0;
      font: 600 12.5px/1 "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
      transition: border-color 0.2s ease, transform 0.15s ease, color 0.2s ease;
    }
    .vx-toggle:hover {
      border-color: #22d3ee;
      transform: translateY(-1px);
      color: #ffffff;
    }
    .vx-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10b981;
    }
    body.vx-off .vx-dot { background: #64748b; }
    body.vx-off .vx-snow,
    body.vx-off .vx-garland { display: none; }
    body.vx-on {
      background-image:
        radial-gradient(880px 380px at 14% 0%, rgba(244, 63, 94, 0.06), transparent 58%),
        radial-gradient(760px 340px at 86% 0%, rgba(16, 185, 129, 0.07), transparent 58%) !important;
    }
  `;
  document.head.appendChild(style);

  function mount() {
    const garland = document.createElement("div");
    garland.className = "vx-garland";
    garland.setAttribute("aria-hidden", "true");
    const cols = ["c1", "c2", "c3", "c4"];
    const bulbCount = Math.max(12, Math.min(28, Math.floor(window.innerWidth / 64)));
    for (let i = 0; i < bulbCount; i++) {
      const b = document.createElement("span");
      b.className = `vx-bulb ${cols[i % cols.length]}`;
      garland.appendChild(b);
    }

    const snow = document.createElement("div");
    snow.className = "vx-snow";
    snow.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 28; i++) {
      const f = document.createElement("span");
      f.className = "vx-flake";
      const size = 2 + Math.random() * 3.5;
      f.style.width = `${size}px`;
      f.style.height = `${size}px`;
      f.style.left = `${Math.random() * 100}%`;
      f.style.opacity = `${0.35 + Math.random() * 0.5}`;
      f.style.setProperty("--drift", `${(Math.random() * 60 - 30).toFixed(0)}px`);
      f.style.animationDuration = `${8 + Math.random() * 9}s`;
      f.style.animationDelay = `${-Math.random() * 14}s`;
      snow.appendChild(f);
    }

    const btn = document.createElement("button");
    btn.className = "vx-toggle";
    btn.type = "button";
    btn.setAttribute("aria-label", "Toggle Christmas theme");

    const apply = (on) => {
      document.body.classList.toggle("vx-on", on);
      document.body.classList.toggle("vx-off", !on);
      btn.innerHTML = `<span class="vx-dot"></span><span>Christmas: ${on ? "ON" : "OFF"}</span>`;
      btn.setAttribute("aria-pressed", String(on));
    };

    btn.addEventListener("click", () => {
      const next = !isEnabled();
      localStorage.setItem(KEY, next ? "on" : "off");
      apply(next);
    });

    document.body.appendChild(garland);
    document.body.appendChild(snow);
    document.body.appendChild(btn);
    apply(isEnabled());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
