/* ==========================================================================
   Purposeful Interactive 3D Canvas & Tactile 3D Animations (Zero Dependencies)
   - Stage 0: 3D Clinical Feature-Space Point Cloud & Separating Hyperplane
   - Stage 3: Morphing 3D Classifier Decision Surface (7 Model Families)
   - Stage 4: Live 3D Probability Surface + Moving Threshold Cutting Plane
   - Stage 0/7: Restrained 3D Card Tilt & 3D Artifact Flip Cards
   ========================================================================== */
(function () {
  "use strict";

  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Deterministic PRNG so 3D scatter points are 100% reproducible (SEED = 2026)
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getPalette() {
    const cs = getComputedStyle(document.documentElement);
    const get = (name, fallback) => (cs.getPropertyValue(name) || "").trim() || fallback;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark" ||
      (!document.documentElement.classList.contains("light") && get("--bg", get("--background", "#ffffff")).startsWith("#0"));
    return {
      isDark,
      bg: get("--surface", get("--card", "#ffffff")),
      subtle: get("--surface-subtle", get("--content", "#f3f4f1")),
      border: get("--border", get("--card-border", "#dfe2dc")),
      text: get("--text", get("--foreground", "#14191f")),
      muted: get("--text-muted", get("--muted-foreground", "#4b5563")),
      c1: get("--chart-1", "#0f766e"),
      c2: get("--chart-2", "#c2410c"),
      c3: get("--chart-3", "#1e4d7b"),
      c4: get("--chart-4", "#b45309"),
      success: get("--success", "#15803d"),
      warning: get("--warning", "#b45309"),
      error: get("--error", "#b91c1c")
    };
  }

  function hexOrRgbToRgba(color, alpha) {
    const c = color.trim();
    if (c.startsWith("#")) {
      let hex = c.slice(1);
      if (hex.length === 3) hex = hex.split("").map((ch) => ch + ch).join("");
      const num = parseInt(hex, 16);
      if (!Number.isNaN(num)) {
        return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
      }
    }
    if (c.startsWith("rgb(")) {
      return c.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
    }
    return c;
  }

  // 3D rotation & perspective projection helper
  function project3D(x, y, z, yaw, pitch, cx, cy, scale, fov) {
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    // Rotate around Y (vertical axis)
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    // Rotate around X (pitch)
    const y2 = y * cosP - z1 * sinP;
    const z2 = y * sinP + z1 * cosP;
    const d = fov / (fov + z2 + 3.4);
    return {
      sx: cx + x1 * scale * d,
      sy: cy - y2 * scale * d,
      depth: z2,
      scale: d
    };
  }

  function setupHiDPICanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width || canvas.clientWidth || 420));
    const h = Math.max(200, Math.round(rect.height || canvas.clientHeight || 280));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function attachOrbitControls(canvas, state) {
    let dragging = false;
    let lastX = 0, lastY = 0;

    function onDown(clientX, clientY) {
      dragging = true;
      lastX = clientX;
      lastY = clientY;
      canvas.style.cursor = "grabbing";
    }
    function onMove(clientX, clientY) {
      if (!dragging) return;
      const dx = clientX - lastX;
      const dy = clientY - lastY;
      lastX = clientX;
      lastY = clientY;
      state.yaw += dx * 0.0085;
      state.pitch = Math.max(-1.05, Math.min(1.05, state.pitch + dy * 0.007));
      state.needsRedraw = true;
    }
    function onUp() {
      dragging = false;
      canvas.style.cursor = "grab";
    }

    canvas.style.cursor = "grab";
    canvas.addEventListener("mousedown", (e) => onDown(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => onMove(e.clientX, e.clientY));
    window.addEventListener("mouseup", onUp);

    canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        onDown(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    canvas.addEventListener("touchmove", (e) => {
      if (dragging && e.touches.length === 1) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    canvas.addEventListener("touchend", onUp);

    return () => dragging;
  }

  function isVisible(el) {
    return !!(el && el.offsetParent !== null && !document.hidden);
  }

  // =========================================================================
  // 1. HERO 3D CLINICAL FEATURE SPACE & LOGISTIC HYPERPLANE
  // =========================================================================
  function initHero3D() {
    const canvas = document.getElementById("hero3dCanvas");
    if (!canvas) return;

    const rand = mulberry32(2026);
    const points = [];
    // Generate 84 realistic normalized clinical points representing the 3 top axes:
    // X = Specialist defect/vessel index (ca/thal), Y = Exercise ST depression (oldpeak), Z = Max heart rate inverted (-thalach)
    for (let i = 0; i < 84; i++) {
      const pos = i < 38;
      const u1 = (rand() + rand() + rand()) / 3 - 0.5;
      const u2 = (rand() + rand() + rand()) / 3 - 0.5;
      const u3 = (rand() + rand() + rand()) / 3 - 0.5;
      const x = (pos ? 0.42 : -0.44) + u1 * 1.15;
      const y = (pos ? 0.36 : -0.34) + u2 * 1.10;
      const z = (pos ? 0.32 : -0.34) + u3 * 1.10;
      points.push({ x, y, z, pos, r: pos ? 4.8 : 4.2 });
    }

    const state = {
      yaw: 0.62,
      pitch: 0.34,
      playing: !REDUCED_MOTION,
      showPlane: true,
      needsRedraw: true
    };
    const isDragging = attachOrbitControls(canvas, state);

    const togglePlayBtn = document.getElementById("hero3dPlayBtn");
    const togglePlaneBtn = document.getElementById("hero3dPlaneBtn");
    if (togglePlayBtn) {
      togglePlayBtn.textContent = state.playing ? "Pause Orbit" : "Play Orbit";
      togglePlayBtn.addEventListener("click", () => {
        state.playing = !state.playing;
        togglePlayBtn.textContent = state.playing ? "Pause Orbit" : "Play Orbit";
      });
    }
    if (togglePlaneBtn) {
      togglePlaneBtn.addEventListener("click", () => {
        state.showPlane = !state.showPlane;
        togglePlaneBtn.classList.toggle("active", state.showPlane);
        state.needsRedraw = true;
      });
    }

    function draw() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5, cy = h * 0.51;
      const scale = Math.min(w, h) * 0.39;
      const fov = 4.6;

      // Subtle 3D bounding axes
      const origin = project3D(-1.05, -0.95, -1.05, state.yaw, state.pitch, cx, cy, scale, fov);
      const axX = project3D(1.05, -0.95, -1.05, state.yaw, state.pitch, cx, cy, scale, fov);
      const axY = project3D(-1.05, 1.05, -1.05, state.yaw, state.pitch, cx, cy, scale, fov);
      const axZ = project3D(-1.05, -0.95, 1.05, state.yaw, state.pitch, cx, cy, scale, fov);

      ctx.lineWidth = 1.2;
      ctx.strokeStyle = hexOrRgbToRgba(pal.muted, 0.4);
      [[origin, axX, "ca / thal"], [origin, axY, "oldpeak"], [origin, axZ, "-thalach"]].forEach(([a, b, lbl]) => {
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
        ctx.fillStyle = pal.muted;
        ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillText(lbl, b.sx + (b.sx >= cx ? 4 : -46), b.sy + 4);
      });

      // Build renderables (plane quads + scatter points) for painter's depth sort
      const items = [];

      if (state.showPlane) {
        const steps = 6;
        for (let i = 0; i < steps; i++) {
          for (let j = 0; j < steps; j++) {
            const u0 = -0.95 + (1.9 * i) / steps;
            const u1 = -0.95 + (1.9 * (i + 1)) / steps;
            const v0 = -0.95 + (1.9 * j) / steps;
            const v1 = -0.95 + (1.9 * (j + 1)) / steps;
            // Tilted separating hyperplane: x + 0.65*y + 0.55*z = 0  =>  y = -(x + 0.55*z)/0.65
            const clampY = (x, z) => Math.max(-0.98, Math.min(0.98, -(x * 0.72 + z * 0.55)));
            const c00 = project3D(u0, clampY(u0, v0), v0, state.yaw, state.pitch, cx, cy, scale, fov);
            const c10 = project3D(u1, clampY(u1, v0), v0, state.yaw, state.pitch, cx, cy, scale, fov);
            const c11 = project3D(u1, clampY(u1, v1), v1, state.yaw, state.pitch, cx, cy, scale, fov);
            const c01 = project3D(u0, clampY(u0, v1), v1, state.yaw, state.pitch, cx, cy, scale, fov);
            const avgD = (c00.depth + c10.depth + c11.depth + c01.depth) / 4;
            items.push({ type: "quad", depth: avgD, pts: [c00, c10, c11, c01] });
          }
        }
      }

      points.forEach((p) => {
        const pr = project3D(p.x, p.y, p.z, state.yaw, state.pitch, cx, cy, scale, fov);
        items.push({ type: "dot", depth: pr.depth, pr, p });
      });

      items.sort((a, b) => b.depth - a.depth);

      items.forEach((it) => {
        if (it.type === "quad") {
          ctx.beginPath();
          ctx.moveTo(it.pts[0].sx, it.pts[0].sy);
          ctx.lineTo(it.pts[1].sx, it.pts[1].sy);
          ctx.lineTo(it.pts[2].sx, it.pts[2].sy);
          ctx.lineTo(it.pts[3].sx, it.pts[3].sy);
          ctx.closePath();
          ctx.fillStyle = hexOrRgbToRgba(pal.c3, pal.isDark ? 0.16 : 0.12);
          ctx.fill();
          ctx.strokeStyle = hexOrRgbToRgba(pal.c3, pal.isDark ? 0.34 : 0.28);
          ctx.lineWidth = 0.8;
          ctx.stroke();
        } else {
          const { pr, p } = it;
          const rad = Math.max(2.2, p.r * pr.scale * 0.85);
          const depthAlpha = Math.max(0.32, Math.min(1, 0.92 - pr.depth * 0.22));
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, rad, 0, Math.PI * 2);
          if (p.pos) {
            ctx.fillStyle = hexOrRgbToRgba(pal.c2, depthAlpha);
            ctx.fill();
            ctx.strokeStyle = hexOrRgbToRgba(pal.bg, 0.75);
            ctx.lineWidth = 0.9;
            ctx.stroke();
          } else {
            ctx.fillStyle = hexOrRgbToRgba(pal.c1, depthAlpha * 0.9);
            ctx.fill();
            ctx.strokeStyle = hexOrRgbToRgba(pal.bg, 0.75);
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      });
    }

    function loop() {
      if (isVisible(canvas)) {
        if (state.playing && !isDragging()) {
          state.yaw += 0.0042;
          state.needsRedraw = true;
        }
        if (state.needsRedraw) {
          draw();
          state.needsRedraw = false;
        }
      }
      requestAnimationFrame(loop);
    }

    window.addEventListener("resize", () => { state.needsRedraw = true; });
    window.addEventListener("themechange", () => { state.needsRedraw = true; });
    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) themeBtn.addEventListener("click", () => setTimeout(() => { state.needsRedraw = true; }, 30));

    draw();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // 2. STAGE 3: MORPHING 3D CLASSIFIER DECISION SURFACE (7 MODELS)
  // =========================================================================
  let model3dSetter = null;

  function surfaceHeight(modelKey, x, z) {
    // Returns probability in [0, 1] over normalized x, z in [-1, 1]
    if (modelKey === "lr") {
      const lin = 2.6 * x + 1.8 * z;
      return 1 / (1 + Math.exp(-lin));
    }
    if (modelKey === "dt") {
      if (x > 0.1) return z > -0.25 ? 0.88 : 0.62;
      return z > 0.35 ? 0.56 : 0.14;
    }
    if (modelKey === "rf") {
      const s1 = x > 0.0 ? 0.34 : 0.04;
      const s2 = z > 0.05 ? 0.24 : 0.04;
      const s3 = (x + z) > 0.15 ? 0.28 : 0.05;
      const s4 = x > 0.45 ? 0.12 : 0.0;
      return Math.min(0.96, s1 + s2 + s3 + s4);
    }
    if (modelKey === "xgb") {
      const base = 1 / (1 + Math.exp(-(2.1 * x + 1.4 * z)));
      const step = (x > 0.15 && z > -0.1 ? 0.11 : 0) - (x < -0.25 && z < 0.2 ? 0.08 : 0);
      return Math.max(0.04, Math.min(0.96, Math.round((base + step) * 8) / 8));
    }
    if (modelKey === "svm") {
      const d1 = Math.exp(-((x - 0.52) ** 2 + (z - 0.38) ** 2) * 1.45);
      const d2 = Math.exp(-((x + 0.55) ** 2 + (z + 0.42) ** 2) * 1.4);
      return Math.max(0.05, Math.min(0.96, 0.46 + 0.52 * d1 - 0.42 * d2));
    }
    if (modelKey === "knn") {
      // Smooth local voting ripples around neighborhood clusters
      const w1 = Math.exp(-((x - 0.45) ** 2 + (z - 0.3) ** 2) * 3.2);
      const w2 = Math.exp(-((x - 0.1) ** 2 + (z - 0.65) ** 2) * 3.5);
      const w3 = Math.exp(-((x + 0.4) ** 2 + (z + 0.35) ** 2) * 3.0);
      return Math.max(0.06, Math.min(0.95, 0.35 + 0.58 * w1 + 0.45 * w2 - 0.32 * w3));
    }
    // Dummy baseline: flat plane at training prevalence 0.456
    return 0.456;
  }

  function initModelSurface3D() {
    const canvas = document.getElementById("model3dCanvas");
    if (!canvas) return;

    const G = 12;
    const curGrid = [];
    const targetGrid = [];
    for (let i = 0; i <= G; i++) {
      curGrid[i] = [];
      targetGrid[i] = [];
      for (let j = 0; j <= G; j++) {
        const x = -1 + (2 * i) / G;
        const z = -1 + (2 * j) / G;
        const val = surfaceHeight("lr", x, z);
        curGrid[i][j] = val;
        targetGrid[i][j] = val;
      }
    }

    const state = {
      model: "lr",
      yaw: 0.72,
      pitch: 0.46,
      playing: !REDUCED_MOTION,
      morphing: false,
      needsRedraw: true
    };
    const isDragging = attachOrbitControls(canvas, state);

    model3dSetter = function (modelKey) {
      state.model = modelKey;
      for (let i = 0; i <= G; i++) {
        for (let j = 0; j <= G; j++) {
          const x = -1 + (2 * i) / G;
          const z = -1 + (2 * j) / G;
          targetGrid[i][j] = surfaceHeight(modelKey, x, z);
        }
      }
      state.morphing = true;
      state.needsRedraw = true;
    };

    function draw() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5, cy = h * 0.56;
      const scale = Math.min(w, h) * 0.44;
      const fov = 4.8;

      const quads = [];
      for (let i = 0; i < G; i++) {
        for (let j = 0; j < G; j++) {
          const x0 = -1 + (2 * i) / G, x1 = -1 + (2 * (i + 1)) / G;
          const z0 = -1 + (2 * j) / G, z1 = -1 + (2 * (j + 1)) / G;
          const h00 = curGrid[i][j], h10 = curGrid[i + 1][j], h11 = curGrid[i + 1][j + 1], h01 = curGrid[i][j + 1];
          const avgH = (h00 + h10 + h11 + h01) / 4;
          const p00 = project3D(x0, (h00 - 0.5) * 1.15, z0, state.yaw, state.pitch, cx, cy, scale, fov);
          const p10 = project3D(x1, (h10 - 0.5) * 1.15, z0, state.yaw, state.pitch, cx, cy, scale, fov);
          const p11 = project3D(x1, (h11 - 0.5) * 1.15, z1, state.yaw, state.pitch, cx, cy, scale, fov);
          const p01 = project3D(x0, (h01 - 0.5) * 1.15, z1, state.yaw, state.pitch, cx, cy, scale, fov);
          const depth = (p00.depth + p10.depth + p11.depth + p01.depth) / 4;
          quads.push({ depth, avgH, pts: [p00, p10, p11, p01] });
        }
      }

      quads.sort((a, b) => b.depth - a.depth);
      quads.forEach((q) => {
        ctx.beginPath();
        ctx.moveTo(q.pts[0].sx, q.pts[0].sy);
        ctx.lineTo(q.pts[1].sx, q.pts[1].sy);
        ctx.lineTo(q.pts[2].sx, q.pts[2].sy);
        ctx.lineTo(q.pts[3].sx, q.pts[3].sy);
        ctx.closePath();
        const isPos = q.avgH >= 0.5;
        const strength = 0.16 + Math.abs(q.avgH - 0.5) * 0.95;
        const fillCol = state.model === "dummy" ? pal.muted : (isPos ? pal.c2 : pal.c1);
        ctx.fillStyle = hexOrRgbToRgba(fillCol, Math.min(0.72, strength));
        ctx.fill();
        ctx.strokeStyle = hexOrRgbToRgba(pal.bg, 0.55);
        ctx.lineWidth = 0.7;
        ctx.stroke();
      });

      // Vertical Z label
      ctx.fillStyle = pal.muted;
      ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText("Height = P(disease_present)", 10, 18);
    }

    function loop() {
      if (isVisible(canvas)) {
        if (state.playing && !isDragging()) {
          state.yaw += 0.005;
          state.needsRedraw = true;
        }
        if (state.morphing) {
          let maxDiff = 0;
          for (let i = 0; i <= G; i++) {
            for (let j = 0; j <= G; j++) {
              const diff = targetGrid[i][j] - curGrid[i][j];
              curGrid[i][j] += diff * 0.16;
              if (Math.abs(diff) > maxDiff) maxDiff = Math.abs(diff);
            }
          }
          if (maxDiff < 0.002) state.morphing = false;
          state.needsRedraw = true;
        }
        if (state.needsRedraw) {
          draw();
          state.needsRedraw = false;
        }
      }
      requestAnimationFrame(loop);
    }

    window.addEventListener("resize", () => { state.needsRedraw = true; });
    window.addEventListener("themechange", () => { state.needsRedraw = true; });
    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) themeBtn.addEventListener("click", () => setTimeout(() => { state.needsRedraw = true; }, 30));

    draw();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // 3. STAGE 4: LIVE 3D PROBABILITY LANDSCAPE + MOVING THRESHOLD PLANE
  // =========================================================================
  let threshold3dSetter = null;

  function initThresholdPlane3D() {
    const canvas = document.getElementById("threshold3dCanvas");
    if (!canvas) return;

    const rand = mulberry32(42026);
    // 70 representative Dev OOF points (32 disease-present, 38 disease-absent) with realistic probability heights
    const pts = [];
    for (let i = 0; i < 70; i++) {
      const actual = i < 32 ? 1 : 0;
      const angle = rand() * Math.PI * 2;
      const radius = 0.18 + rand() * 0.72;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      let p;
      if (actual === 1) {
        p = Math.min(0.97, Math.max(0.11, 0.72 + (rand() - 0.35) * 0.56));
      } else {
        p = Math.min(0.84, Math.max(0.03, 0.21 + (rand() - 0.42) * 0.46));
      }
      pts.push({ x, z, p, actual });
    }

    const state = {
      threshold: 0.215,
      targetThreshold: 0.215,
      yaw: 0.58,
      pitch: 0.36,
      playing: !REDUCED_MOTION,
      needsRedraw: true
    };
    const isDragging = attachOrbitControls(canvas, state);

    threshold3dSetter = function (t) {
      state.targetThreshold = Number(t);
      state.needsRedraw = true;
    };

    function draw() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5, cy = h * 0.55;
      const scale = Math.min(w, h) * 0.44;
      const fov = 4.8;
      const tY = (state.threshold - 0.5) * 1.3;

      // Base floor grid at y = -0.65 (P = 0)
      const fl = [
        project3D(-1, -0.65, -1, state.yaw, state.pitch, cx, cy, scale, fov),
        project3D( 1, -0.65, -1, state.yaw, state.pitch, cx, cy, scale, fov),
        project3D( 1, -0.65,  1, state.yaw, state.pitch, cx, cy, scale, fov),
        project3D(-1, -0.65,  1, state.yaw, state.pitch, cx, cy, scale, fov)
      ];
      ctx.beginPath();
      ctx.moveTo(fl[0].sx, fl[0].sy);
      fl.slice(1).forEach((p) => ctx.lineTo(p.sx, p.sy));
      ctx.closePath();
      ctx.strokeStyle = hexOrRgbToRgba(pal.muted, 0.28);
      ctx.lineWidth = 1;
      ctx.stroke();

      // Depth-sorted stems, points, and translucent horizontal threshold plane
      const renderables = [];

      // Split threshold plane into 4x4 quads for proper 3D occlusion with points
      const S = 4;
      for (let i = 0; i < S; i++) {
        for (let j = 0; j < S; j++) {
          const x0 = -1 + (2 * i) / S, x1 = -1 + (2 * (i + 1)) / S;
          const z0 = -1 + (2 * j) / S, z1 = -1 + (2 * (j + 1)) / S;
          const c00 = project3D(x0, tY, z0, state.yaw, state.pitch, cx, cy, scale, fov);
          const c10 = project3D(x1, tY, z0, state.yaw, state.pitch, cx, cy, scale, fov);
          const c11 = project3D(x1, tY, z1, state.yaw, state.pitch, cx, cy, scale, fov);
          const c01 = project3D(x0, tY, z1, state.yaw, state.pitch, cx, cy, scale, fov);
          renderables.push({
            type: "plane",
            depth: (c00.depth + c10.depth + c11.depth + c01.depth) / 4,
            pts: [c00, c10, c11, c01]
          });
        }
      }

      pts.forEach((pt) => {
        const py = (pt.p - 0.5) * 1.3;
        const top = project3D(pt.x, py, pt.z, state.yaw, state.pitch, cx, cy, scale, fov);
        const base = project3D(pt.x, -0.65, pt.z, state.yaw, state.pitch, cx, cy, scale, fov);
        renderables.push({ type: "pt", depth: top.depth, top, base, pt });
      });

      renderables.sort((a, b) => b.depth - a.depth);

      renderables.forEach((r) => {
        if (r.type === "plane") {
          ctx.beginPath();
          ctx.moveTo(r.pts[0].sx, r.pts[0].sy);
          ctx.lineTo(r.pts[1].sx, r.pts[1].sy);
          ctx.lineTo(r.pts[2].sx, r.pts[2].sy);
          ctx.lineTo(r.pts[3].sx, r.pts[3].sy);
          ctx.closePath();
          ctx.fillStyle = hexOrRgbToRgba(pal.c1, pal.isDark ? 0.16 : 0.13);
          ctx.fill();
          ctx.strokeStyle = hexOrRgbToRgba(pal.c1, 0.36);
          ctx.lineWidth = 0.85;
          ctx.stroke();
        } else {
          const { top, base, pt } = r;
          const flagged = pt.p >= state.threshold;
          let col = pal.muted;
          if (pt.actual === 1 && flagged) col = pal.success;      // TP
          else if (pt.actual === 0 && flagged) col = pal.warning; // FP
          else if (pt.actual === 1 && !flagged) col = pal.error;  // FN
          else col = pal.c3;                                      // TN

          // Vertical stem from floor to probability height
          ctx.beginPath();
          ctx.moveTo(base.sx, base.sy);
          ctx.lineTo(top.sx, top.sy);
          ctx.strokeStyle = hexOrRgbToRgba(col, 0.28);
          ctx.lineWidth = 1;
          ctx.stroke();

          // Point sphere
          const rad = Math.max(2.6, (flagged ? 4.8 : 3.8) * top.scale * 0.82);
          ctx.beginPath();
          ctx.arc(top.sx, top.sy, rad, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          ctx.strokeStyle = pal.bg;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      });

      // Top-left live label
      ctx.fillStyle = pal.text;
      ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(`Cutting Plane: t = ${state.threshold.toFixed(3)}`, 10, 18);
      ctx.fillStyle = pal.muted;
      ctx.font = "500 12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText("Above plane = Flagged Positive", 10, 34);
    }

    function loop() {
      if (isVisible(canvas)) {
        if (state.playing && !isDragging()) {
          state.yaw += 0.004;
          state.needsRedraw = true;
        }
        if (Math.abs(state.targetThreshold - state.threshold) > 0.0008) {
          state.threshold += (state.targetThreshold - state.threshold) * 0.22;
          state.needsRedraw = true;
        }
        if (state.needsRedraw) {
          draw();
          state.needsRedraw = false;
        }
      }
      requestAnimationFrame(loop);
    }

    window.addEventListener("resize", () => { state.needsRedraw = true; });
    window.addEventListener("themechange", () => { state.needsRedraw = true; });
    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) themeBtn.addEventListener("click", () => setTimeout(() => { state.needsRedraw = true; }, 30));

    draw();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // 4. RESTRAINED 3D CARD TILT & STAGE 7 3D ARTIFACT FLIP CARDS
  // =========================================================================
  function initSubtleCardTilt() {
    if (REDUCED_MOTION) return;
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll(".roadmap-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5.5).toFixed(2)}deg) rotateY(${(x * 5.5).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  function initFlipCards() {
    document.querySelectorAll(".flip-card").forEach((card) => {
      const toggle = () => card.classList.toggle("is-flipped");
      card.addEventListener("click", toggle);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  // Expose clean hooks for app.js
  window.PML3D = {
    initAll() {
      initHero3D();
      initModelSurface3D();
      initThresholdPlane3D();
      initSubtleCardTilt();
      initFlipCards();
    },
    setModelSurface(key) {
      if (model3dSetter) model3dSetter(key);
    },
    setThresholdPlane(t) {
      if (threshold3dSetter) threshold3dSetter(t);
    }
  };
})();
