/**
 * MGAS — Interactive Floating Objects (Themed Per Page Hero Section)
 * Auto-initializes on any section with [data-float-theme] (or #our-agency-hero).
 * Zero external dependencies.
 *
 * Available themes:
 *   home       — Four-point stars, crescent arcs, warm gold motes
 *   agency     — Architectural rings, diamonds, arcs, hexagons, hairline lines, linked nodes
 *   solutions  — Shield outlines, delicate crosses, capsules, rings, dots
 *   careers    — Ascending chevrons, stepped bars, compass stars, thin diamonds, sparks
 *   resources  — Editorial page frames, leaf/book curves, bookmarks, subtle dots
 *   faq        — Ripple rings, speech arcs, tiny plus glyphs, diamonds, dots
 *   contact    — Signal wave arcs, pin outlines, envelope folds, linked dots
 *   privacy    — Lock-arch silhouettes, shields, square frames, concentric circles
 *   terms      — Document glyphs, corner brackets, balanced diamonds, squares
 */
(function () {
  "use strict";

  const THEMES = {
    home: {
      shapes: ["spark", "crescent", "dot", "ring", "diamond"],
      connectDots: false,
      driftY: -0.04,
      repelStrength: 0.6
    },
    agency: {
      shapes: ["ring", "diamond", "dot", "arc", "hex", "line"],
      connectDots: true,
      driftY: 0,
      repelStrength: 0.65
    },
    solutions: {
      shapes: ["shield", "cross", "capsule", "ring", "dot"],
      connectDots: true,
      driftY: 0,
      repelStrength: 0.62
    },
    careers: {
      shapes: ["chevron", "bars", "spark", "diamond", "dot"],
      connectDots: false,
      driftY: -0.1,
      repelStrength: 0.7
    },
    resources: {
      shapes: ["page", "leaf", "bookmark", "line", "dot"],
      connectDots: false,
      driftY: 0,
      repelStrength: 0.55
    },
    faq: {
      shapes: ["ripple", "speech", "cross", "diamond", "dot"],
      connectDots: true,
      driftY: 0,
      repelStrength: 0.64
    },
    contact: {
      shapes: ["signal", "pin", "envelope", "dot", "ring"],
      connectDots: true,
      driftY: 0,
      repelStrength: 0.66
    },
    privacy: {
      shapes: ["lock", "shield", "square", "ripple", "dot"],
      connectDots: false,
      driftY: 0,
      repelStrength: 0.5
    },
    terms: {
      shapes: ["doc", "bracket", "square", "diamond", "line"],
      connectDots: false,
      driftY: 0,
      repelStrength: 0.52
    }
  };

  const COLORS = [
    { r: 224, g: 195, b: 110 }, // champagne gold bright
    { r: 201, g: 168, b: 76 },  // metallic gold
    { r: 243, g: 239, b: 230 }, // soft ivory glint
    { r: 157, g: 126, b: 46 }   // deep antique gold
  ];

  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function initSection(section) {
    const themeName = section.getAttribute("data-float-theme") || "agency";
    const theme = THEMES[themeName] || THEMES.agency;

    let canvas = section.querySelector(".agency-float-canvas, .section-float-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "section-float-canvas";
      canvas.setAttribute("aria-hidden", "true");
      section.insertBefore(canvas, section.firstChild);
    }
    if (!canvas.getContext) return;

    section.classList.add("float-host");
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    let lastTime = 0;
    let particles = [];

    const pointer = { x: 0, y: 0, active: false };

    const REPEL_RADIUS = 175;
    const REPEL_STRENGTH = theme.repelStrength || 0.65;
    const DAMPING = 0.935;
    const MAX_SPEED = 5.5;
    const RETURN_EASE = 0.018;

    function getTargetCount() {
      if (width < 640) return 14;
      if (width < 1024) return 20;
      return themeName === "home" ? 32 : 26;
    }

    function createParticle(i, total) {
      const shape = theme.shapes[i % theme.shapes.length];
      const color = pick(COLORS);
      const isSmall = shape === "dot";
      const isLarge = shape === "ring" || shape === "hex" || shape === "ripple" || shape === "shield" || shape === "signal";
      const size = isSmall
        ? rand(2.4, 5.2)
        : isLarge
          ? rand(22, 46)
          : rand(14, 30);

      const pad = Math.min(size + 12, 54);
      let baseVx = rand(-0.24, 0.24);
      let baseVy = rand(-0.2, 0.2) + (theme.driftY || 0);

      const speedFloor = 0.09;
      const mag = Math.hypot(baseVx, baseVy) || 1;
      if (mag < speedFloor) {
        baseVx = (baseVx / mag) * speedFloor;
        baseVy = (baseVy / mag) * speedFloor;
      }

      // On the homepage hero, softly bias larger motifs slightly away from dense left headline text
      let startX = pad + ((i + 0.5) / total) * Math.max(width - pad * 2, 10) + rand(-36, 36);
      startX = Math.min(Math.max(startX, pad), Math.max(width - pad, pad));

      return {
        x: startX,
        y: rand(pad, Math.max(height - pad, pad + 10)),
        vx: baseVx,
        vy: baseVy,
        baseVx: baseVx,
        baseVy: baseVy,
        repelVx: 0,
        repelVy: 0,
        size: size,
        shape: shape,
        color: color,
        alpha: isSmall ? rand(0.32, 0.62) : rand(0.16, 0.36),
        lineWidth: rand(0.95, 1.55),
        angle: shape === "chevron" || shape === "bars" || shape === "pin" || shape === "lock" || shape === "doc" || shape === "envelope" || shape === "shield"
          ? rand(-0.28, 0.28)
          : rand(0, Math.PI * 2),
        rotSpeed: shape === "chevron" || shape === "bars" || shape === "pin" || shape === "lock" || shape === "doc" || shape === "envelope" || shape === "shield"
          ? rand(-0.0014, 0.0014)
          : rand(-0.0045, 0.0045),
        upright: shape === "chevron" || shape === "bars" || shape === "pin" || shape === "lock" || shape === "doc" || shape === "envelope" || shape === "shield",
        repelSpin: 0,
        swayPhase: rand(0, Math.PI * 2),
        swayFreq: rand(0.00045, 0.0011),
        swayAmp: rand(0.006, 0.018),
        depth: rand(0.65, 1.25)
      };
    }

    function buildParticles() {
      const count = getTargetCount();
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push(createParticle(i, count));
      }
    }

    function resize() {
      const rect = section.getBoundingClientRect();
      const nextW = Math.max(1, Math.floor(rect.width));
      const nextH = Math.max(1, Math.floor(rect.height));
      if (nextW === width && nextH === height) return;

      const prevW = width;
      const prevH = height;
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        buildParticles();
      } else if (prevW > 0 && prevH > 0) {
        const sx = width / prevW;
        const sy = height / prevH;
        particles.forEach((p) => {
          p.x = Math.min(Math.max(p.x * sx, p.size), width - p.size);
          p.y = Math.min(Math.max(p.y * sy, p.size), height - p.size);
        });
        if (Math.abs(particles.length - getTargetCount()) >= 6) {
          buildParticles();
        }
      }

      if (reducedMotionQuery && reducedMotionQuery.matches) {
        render();
      }
    }

    function drawParticle(p) {
      const { r, g, b } = p.color;
      const s = p.size * 0.5;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
      ctx.lineWidth = p.lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      switch (p.shape) {
        case "dot": {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.22})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 2.6, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "ring": {
          ctx.beginPath();
          ctx.arc(0, 0, s, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.65})`;
          ctx.beginPath();
          ctx.arc(s, 0, 1.7, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "ripple": {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.55})`;
          ctx.beginPath();
          ctx.arc(0, 0, s, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case "diamond": {
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.1);
          ctx.lineTo(s, 0);
          ctx.lineTo(0, s * 1.1);
          ctx.lineTo(-s, 0);
          ctx.closePath();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.14})`;
          ctx.fill();
          ctx.stroke();
          break;
        }
        case "arc": {
          ctx.beginPath();
          ctx.arc(0, 0, s * 1.1, 0, Math.PI * 1.2);
          ctx.stroke();
          break;
        }
        case "crescent": {
          ctx.beginPath();
          ctx.arc(0, 0, s, 0.3, Math.PI * 1.7);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(s * 0.32, 0, s * 0.72, 0.5, Math.PI * 1.5);
          ctx.stroke();
          break;
        }
        case "spark": {
          // Delicate four-point champagne star
          const outer = s * 1.15;
          const inner = s * 0.24;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const rad = k % 2 === 0 ? outer : inner;
            const a = (Math.PI / 4) * k;
            const px = Math.cos(a) * rad;
            const py = Math.sin(a) * rad;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.35})`;
          ctx.fill();
          ctx.stroke();
          break;
        }
        case "hex": {
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k;
            const px = Math.cos(a) * s;
            const py = Math.sin(a) * s;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.08})`;
          ctx.fill();
          ctx.stroke();
          break;
        }
        case "line": {
          ctx.beginPath();
          ctx.moveTo(-s * 1.25, 0);
          ctx.lineTo(s * 1.25, 0);
          ctx.stroke();
          break;
        }
        case "shield": {
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.85, -s * 0.6);
          ctx.lineTo(s * 0.85, s * 0.05);
          ctx.quadraticCurveTo(s * 0.72, s * 0.72, 0, s * 1.08);
          ctx.quadraticCurveTo(-s * 0.72, s * 0.72, -s * 0.85, s * 0.05);
          ctx.lineTo(-s * 0.85, -s * 0.6);
          ctx.closePath();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.1})`;
          ctx.fill();
          ctx.stroke();
          break;
        }
        case "cross": {
          const arm = s * 0.8;
          ctx.beginPath();
          ctx.moveTo(-arm, 0);
          ctx.lineTo(arm, 0);
          ctx.moveTo(0, -arm);
          ctx.lineTo(0, arm);
          ctx.stroke();
          break;
        }
        case "capsule": {
          const w = s * 1.3;
          const h = s * 0.6;
          ctx.beginPath();
          ctx.moveTo(-w * 0.5 + h * 0.5, -h * 0.5);
          ctx.lineTo(w * 0.5 - h * 0.5, -h * 0.5);
          ctx.arc(w * 0.5 - h * 0.5, 0, h * 0.5, -Math.PI / 2, Math.PI / 2);
          ctx.lineTo(-w * 0.5 + h * 0.5, h * 0.5);
          ctx.arc(-w * 0.5 + h * 0.5, 0, h * 0.5, Math.PI / 2, -Math.PI / 2);
          ctx.closePath();
          ctx.stroke();
          break;
        }
        case "chevron": {
          // Ascending double chevron (growth / careers)
          ctx.beginPath();
          ctx.moveTo(-s * 0.75, s * 0.25);
          ctx.lineTo(0, -s * 0.45);
          ctx.lineTo(s * 0.75, s * 0.25);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.55})`;
          ctx.beginPath();
          ctx.moveTo(-s * 0.55, s * 0.7);
          ctx.lineTo(0, s * 0.15);
          ctx.lineTo(s * 0.55, s * 0.7);
          ctx.stroke();
          break;
        }
        case "bars": {
          // Ascending progression bars
          ctx.beginPath();
          ctx.moveTo(-s * 0.7, s * 0.65);
          ctx.lineTo(-s * 0.7, s * 0.15);
          ctx.moveTo(0, s * 0.65);
          ctx.lineTo(0, -s * 0.2);
          ctx.moveTo(s * 0.7, s * 0.65);
          ctx.lineTo(s * 0.7, -s * 0.65);
          ctx.stroke();
          break;
        }
        case "page": {
          // Minimalist editorial sheet / card
          ctx.strokeRect(-s * 0.68, -s * 0.88, s * 1.36, s * 1.76);
          ctx.beginPath();
          ctx.moveTo(-s * 0.38, -s * 0.32);
          ctx.lineTo(s * 0.38, -s * 0.32);
          ctx.moveTo(-s * 0.38, 0);
          ctx.lineTo(s * 0.38, 0);
          ctx.moveTo(-s * 0.38, s * 0.32);
          ctx.lineTo(s * 0.15, s * 0.32);
          ctx.stroke();
          break;
        }
        case "leaf": {
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s);
          ctx.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.1})`;
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.65);
          ctx.lineTo(0, s * 0.85);
          ctx.stroke();
          break;
        }
        case "bookmark": {
          ctx.beginPath();
          ctx.moveTo(-s * 0.55, -s * 0.9);
          ctx.lineTo(s * 0.55, -s * 0.9);
          ctx.lineTo(s * 0.55, s * 0.85);
          ctx.lineTo(0, s * 0.38);
          ctx.lineTo(-s * 0.55, s * 0.85);
          ctx.closePath();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.1})`;
          ctx.fill();
          ctx.stroke();
          break;
        }
        case "speech": {
          ctx.beginPath();
          ctx.arc(0, -s * 0.1, s * 0.78, 0.35, Math.PI * 2 - 0.1);
          ctx.lineTo(-s * 0.1, s * 0.88);
          ctx.lineTo(-s * 0.35, s * 0.55);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, -s * 0.1, 1.5, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "signal": {
          ctx.beginPath();
          ctx.arc(0, s * 0.35, s * 0.32, -Math.PI * 0.8, -Math.PI * 0.2);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.75})`;
          ctx.beginPath();
          ctx.arc(0, s * 0.35, s * 0.68, -Math.PI * 0.8, -Math.PI * 0.2);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.45})`;
          ctx.beginPath();
          ctx.arc(0, s * 0.35, s * 1.04, -Math.PI * 0.8, -Math.PI * 0.2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, s * 0.35, 1.8, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "pin": {
          ctx.beginPath();
          ctx.arc(0, -s * 0.25, s * 0.55, Math.PI, 0, false);
          ctx.quadraticCurveTo(s * 0.55, s * 0.35, 0, s * 0.95);
          ctx.quadraticCurveTo(-s * 0.55, s * 0.35, -s * 0.55, -s * 0.25);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, -s * 0.25, s * 0.2, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case "envelope": {
          ctx.strokeRect(-s * 0.9, -s * 0.6, s * 1.8, s * 1.2);
          ctx.beginPath();
          ctx.moveTo(-s * 0.9, -s * 0.6);
          ctx.lineTo(0, s * 0.12);
          ctx.lineTo(s * 0.9, -s * 0.6);
          ctx.stroke();
          break;
        }
        case "lock": {
          ctx.strokeRect(-s * 0.65, -s * 0.1, s * 1.3, s * 0.98);
          ctx.beginPath();
          ctx.arc(0, -s * 0.1, s * 0.42, Math.PI, 0, false);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, s * 0.36, 1.7, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "square": {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.08})`;
          ctx.fillRect(-s * 0.72, -s * 0.72, s * 1.44, s * 1.44);
          ctx.strokeRect(-s * 0.72, -s * 0.72, s * 1.44, s * 1.44);
          break;
        }
        case "doc": {
          ctx.beginPath();
          ctx.moveTo(-s * 0.62, -s * 0.85);
          ctx.lineTo(s * 0.28, -s * 0.85);
          ctx.lineTo(s * 0.62, -s * 0.5);
          ctx.lineTo(s * 0.62, s * 0.85);
          ctx.lineTo(-s * 0.62, s * 0.85);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-s * 0.32, -s * 0.15);
          ctx.lineTo(s * 0.32, -s * 0.15);
          ctx.moveTo(-s * 0.32, s * 0.22);
          ctx.lineTo(s * 0.32, s * 0.22);
          ctx.stroke();
          break;
        }
        case "bracket": {
          // Architectural corner brackets
          const a = s * 0.78;
          ctx.beginPath();
          ctx.moveTo(-a, -a * 0.3);
          ctx.lineTo(-a, -a);
          ctx.lineTo(-a * 0.3, -a);
          ctx.moveTo(a * 0.3, a);
          ctx.lineTo(a, a);
          ctx.lineTo(a, a * 0.3);
          ctx.stroke();
          break;
        }
      }

      ctx.restore();
    }

    function drawSubtleConnections() {
      if (!theme.connectDots) return;
      const maxDist = 115;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        if (a.shape !== "dot") continue;
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          if (b.shape !== "dot") continue;
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.14;
            ctx.strokeStyle = `rgba(212, 175, 55, ${opacity.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    }

    function update(now, dt) {
      const step = Math.min(dt / 16.667, 2.2);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const swayX = Math.cos(now * p.swayFreq + p.swayPhase) * p.swayAmp;
        const swayY = Math.sin(now * p.swayFreq * 0.85 + p.swayPhase) * p.swayAmp;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = REPEL_RADIUS * (0.85 + p.depth * 0.2);

          if (dist < radius && dist > 0.001) {
            const force = Math.pow(1 - dist / radius, 1.8) * REPEL_STRENGTH * p.depth * step;
            const nx = dx / dist;
            const ny = dy / dist;
            p.repelVx += nx * force;
            p.repelVy += ny * force;
            if (!p.upright) {
              p.repelSpin += (nx * p.repelVy - ny * p.repelVx) * 0.0012;
            }
          }
        }

        const dampPow = Math.pow(DAMPING, step);
        p.repelVx *= dampPow;
        p.repelVy *= dampPow;
        p.repelSpin *= dampPow;

        p.vx += (p.baseVx + swayX - p.vx) * RETURN_EASE * step;
        p.vy += (p.baseVy + swayY - p.vy) * RETURN_EASE * step;

        let totalVx = p.vx + p.repelVx;
        let totalVy = p.vy + p.repelVy;
        const speed = Math.hypot(totalVx, totalVy);
        if (speed > MAX_SPEED) {
          const k = MAX_SPEED / speed;
          totalVx *= k;
          totalVy *= k;
        }

        p.x += totalVx * step;
        p.y += totalVy * step;
        p.angle += (p.rotSpeed + p.repelSpin) * step;

        // Keep upright glyphs softly tilted rather than spinning upside-down
        if (p.upright && Math.abs(p.angle) > 0.36) {
          p.rotSpeed = -Math.sign(p.angle) * Math.abs(p.rotSpeed);
          p.angle = Math.sign(p.angle) * 0.36;
        }

        const margin = p.shape === "dot" ? p.size + 4 : p.size * 0.65 + 4;
        if (p.x < margin) {
          p.x = margin;
          p.baseVx = Math.abs(p.baseVx);
          p.vx = Math.abs(p.vx);
          p.repelVx = Math.abs(p.repelVx) * 0.6;
        } else if (p.x > width - margin) {
          p.x = width - margin;
          p.baseVx = -Math.abs(p.baseVx);
          p.vx = -Math.abs(p.vx);
          p.repelVx = -Math.abs(p.repelVx) * 0.6;
        }

        if (p.y < margin) {
          p.y = margin;
          p.baseVy = Math.abs(p.baseVy);
          p.vy = Math.abs(p.vy);
          p.repelVy = Math.abs(p.repelVy) * 0.6;
        } else if (p.y > height - margin) {
          p.y = height - margin;
          p.baseVy = -Math.abs(p.baseVy);
          p.vy = -Math.abs(p.vy);
          p.repelVy = -Math.abs(p.repelVy) * 0.6;
        }
      }
    }

    function render() {
      ctx.clearRect(0, 0, width, height);
      drawSubtleConnections();
      for (let i = 0; i < particles.length; i++) {
        drawParticle(particles[i]);
      }
    }

    function tick(now) {
      if (!lastTime) lastTime = now;
      const dt = now - lastTime;
      lastTime = now;
      update(now, dt);
      render();
      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (reducedMotionQuery && reducedMotionQuery.matches) {
        render();
        return;
      }
      if (rafId === null && isVisible && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function stop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function onPointerMove(e) {
      if (reducedMotionQuery && reducedMotionQuery.matches) return;
      const rect = section.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerenter", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave, { passive: true });
    section.addEventListener("pointercancel", onPointerLeave, { passive: true });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((entry) => entry.isIntersecting);
          if (isVisible) start();
          else stop();
        },
        { threshold: 0.01 }
      );
      io.observe(section);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", () => {
        if (reducedMotionQuery.matches) {
          stop();
          pointer.active = false;
          render();
        } else {
          start();
        }
      });
    }

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => resize());
      ro.observe(section);
    } else {
      window.addEventListener("resize", resize, { passive: true });
    }

    resize();
    start();
  }

  const hosts = Array.from(document.querySelectorAll("[data-float-theme]"));
  const legacy = document.getElementById("our-agency-hero");
  if (legacy && hosts.indexOf(legacy) === -1) hosts.push(legacy);

  hosts.forEach(initSection);
})();
