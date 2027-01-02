/* Vedica — Lightweight Christmas Theme with persistent On/Off toggle */
(() => {
  const KEY = "vedica_xmas_theme";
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
      width: 5px;
      height: 5px;
      border-radius: 50%;
      margin-top: 2px;
      opacity: 0.85;
    }
    .vx-bulb.c1 { background: #22d3ee; }
    .vx-bulb.c2 { background: #f43f5e; }
    .vx-bulb.c3 { background: #fbbf24; }
    .vx-bulb.c4 { background: #10b981; }

    .vx-snow {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 55;
      overflow: hidden;
      contain: strict;
    }
    .vx-flake {
      position: absolute;
      top: -12px;
      border-radius: 50%;
      background: rgba(235, 245, 255, 0.55);
      animation: vxFall linear infinite;
    }
    @keyframes vxFall {
      0% { transform: translate3d(0, -16px, 0); }
      100% { transform: translate3d(var(--drift, 18px), 104vh, 0); }
    }
    @media (prefers-reduced-motion: reduce) {
      .vx-snow { display: none; }
    }

    body.vx-off .vx-snow,
    body.vx-off .vx-garland { display: none; }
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
    for (let i = 0; i < 8; i++) {
      const f = document.createElement("span");
      f.className = "vx-flake";
      const size = 2 + Math.random() * 2.5;
      f.style.width = `${size}px`;
      f.style.height = `${size}px`;
      f.style.left = `${Math.random() * 100}%`;
      f.style.opacity = `${0.2 + Math.random() * 0.28}`;
      f.style.setProperty("--drift", `${(Math.random() * 36 - 18).toFixed(0)}px`);
      f.style.animationDuration = `${14 + Math.random() * 12}s`;
      f.style.animationDelay = `${-Math.random() * 20}s`;
      snow.appendChild(f);
    }

    const select = document.getElementById('seasonV');
    try {select.value = localStorage.getItem(KEY) || 'auto'} catch {}
    function apply(){
      const active = select.value === 'on' || (select.value === 'auto' && new Date().getMonth()===11);
      document.body.classList.toggle('vx-off', !active);
    }
    select.onchange = () => {
      apply();
      try {localStorage.setItem(KEY,select.value)} catch {}
    };
    document.body.appendChild(garland);
    document.body.appendChild(snow);

    apply();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
