(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var menu = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".primary-nav");
  var canvas = document.getElementById("data-sphere");
  var year = document.getElementById("year");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var allowTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var mobileNav = window.matchMedia("(max-width: 1023px)");

  if (year) year.textContent = String(new Date().getFullYear());

  function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.querySelectorAll('a[href="#top"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  function closeMenu() {
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "메뉴 열기");
    nav.classList.remove("open");
    syncNav();
  }

  function syncNav() {
    var mobile = mobileNav.matches;
    var open = menu.getAttribute("aria-expanded") === "true";
    if (!mobile) {
      nav.classList.remove("open");
      nav.removeAttribute("inert");
      return;
    }
    if (open) nav.removeAttribute("inert");
    else nav.setAttribute("inert", "");
  }

  menu.addEventListener("click", function () {
    var open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    nav.classList.toggle("open", open);
    syncNav();
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", function (event) {
    if (!nav.classList.contains("open")) return;
    if (nav.contains(event.target) || menu.contains(event.target)) return;
    closeMenu();
  });

  mobileNav.addEventListener("change", function () {
    if (!mobileNav.matches) closeMenu();
    else syncNav();
  });
  syncNav();

  var faq = document.querySelector(".ai-faq");
  if (faq) {
    faq.classList.add("faq-ready");
    faq.querySelectorAll("details").forEach(function (item) {
      var summary = item.querySelector("summary");
      var panel = item.querySelector(".faq-panel");
      if (!summary || !panel) return;

      var closeTimer = 0;
      var onCloseEnd = null;

      function clearClose() {
        if (onCloseEnd) {
          panel.removeEventListener("transitionend", onCloseEnd);
          onCloseEnd = null;
        }
        if (closeTimer) {
          window.clearTimeout(closeTimer);
          closeTimer = 0;
        }
      }

      function finishClose() {
        clearClose();
        if (!item.classList.contains("is-open")) item.open = false;
      }

      summary.addEventListener("click", function (event) {
        event.preventDefault();
        clearClose();

        if (item.classList.contains("is-open")) {
          item.classList.remove("is-open");
          if (reduceMotion) {
            item.open = false;
            return;
          }
          onCloseEnd = function (endEvent) {
            if (endEvent.target !== panel) return;
            if (endEvent.propertyName && endEvent.propertyName !== "grid-template-rows") return;
            finishClose();
          };
          panel.addEventListener("transitionend", onCloseEnd);
          closeTimer = window.setTimeout(finishClose, 500);
          return;
        }

        item.open = true;
        if (reduceMotion) {
          item.classList.add("is-open");
          return;
        }
        void panel.offsetHeight;
        item.classList.add("is-open");
      });
    });
  }

  document.querySelectorAll(".fold-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      var panel = document.getElementById(button.getAttribute("aria-controls"));
      var open = button.getAttribute("aria-expanded") === "true";
      var next = !open;
      button.setAttribute("aria-expanded", String(next));
      var mark = button.querySelector("span");
      if (mark) mark.textContent = next ? "−" : "+";
      if (panel) panel.setAttribute("aria-hidden", String(!next));
    });
  });

  document.querySelectorAll(".detail-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      var expanded = button.getAttribute("aria-expanded") === "true";
      var card = button.closest(".project-card");
      var panel = document.getElementById(button.getAttribute("aria-controls"));
      var next = !expanded;
      button.setAttribute("aria-expanded", String(next));
      button.querySelector("span").textContent = next ? "−" : "+";
      panel.setAttribute("aria-hidden", String(!next));
      card.classList.toggle("expanded", next);
    });
  });

  var revealItems = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("in-view");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.13, rootMargin: "0px 0px -35px 0px" }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  if (allowTilt && !reduceMotion) {
    document.querySelectorAll(".topic-card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width;
        var py = (event.clientY - rect.top) / rect.height;
        var ry = (px - 0.5) * 12;
        var rx = (0.5 - py) * 12;
        card.style.transitionDelay = "0s";
        card.style.transition = "transform 0.12s linear, box-shadow 0.35s, border-color 0.35s";
        card.style.transform = "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        card.classList.add("is-tilting");
      });
      card.addEventListener("pointerleave", function () {
        card.style.transition = "transform 0.45s cubic-bezier(0.22, 1.2, 0.36, 1), box-shadow 0.35s, border-color 0.35s";
        card.style.transform = "";
        card.classList.remove("is-tilting");
      });
    });
  }

  var contactEmail = document.getElementById("contact-email");
  var copyButton = document.getElementById("contact-copy-button");
  var copyStatus = document.getElementById("contact-copy-status");

  if (contactEmail && copyButton && copyStatus) {
    copyButton.hidden = false;
    copyButton.addEventListener("click", async function () {
      copyStatus.textContent = "";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(contactEmail.textContent.trim());
          copyStatus.textContent = "이메일 주소를 복사했습니다.";
          return;
        }
      } catch {
        // If clipboard access is blocked, select the address for manual copying.
      }

      var selection = window.getSelection();
      if (selection) {
        var range = document.createRange();
        range.selectNodeContents(contactEmail);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      copyStatus.textContent = "주소를 직접 복사해 주세요.";
    });
  }

  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.hidden = true;
    return;
  }

  var centerMark = new Image();
  centerMark.onload = function () {
    renderFrame();
  };
  centerMark.src = "src/img/fw-mark.png";
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var width = 0;
  var height = 0;
  var points = [];
  var shellPoints = [];
  var ringParticles = [];
  var pulseEdges = [];
  var wireLinks = [];
  var flowChains = [];
  var labelNodes = [
    document.querySelector(".label-rail"),
    document.querySelector(".label-mes"),
    document.querySelector(".label-public"),
  ];
  var labelFlowColors = [
    { r: 94, g: 182, b: 255 },
    { r: 231, g: 162, b: 58 },
    { r: 183, g: 156, b: 255 },
  ];
  var flowColor = { r: 255, g: 255, b: 255 };
  labelNodes.forEach(function (label, index) {
    if (!label) return;
    label.addEventListener("pointerenter", function () {
      flowColor = labelFlowColors[index];
    });
    label.addEventListener("pointerleave", function () {
      if (flowColor === labelFlowColors[index]) flowColor = { r: 255, g: 255, b: 255 };
    });
  });
  var rotation = 0;
  var ringSpin = 0;
  var motionTime = 0;
  var pointer = { x: 0, y: 0 };
  var rafId = 0;
  var heroVisible = true;
  var pageVisible = true;

  function pointCount() {
    var viewport = window.innerWidth;
    if (viewport <= 480) return 64;
    if (viewport <= 767) return 100;
    return 180;
  }

  function ringCount() {
    return window.innerWidth <= 767 ? 48 : 96;
  }

  function fibonacciSphere(count, scale) {
    var list = [];
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < count; i++) {
      var y = 1 - (i / (count - 1)) * 2;
      var radius = Math.sqrt(1 - y * y) * scale;
      var theta = golden * i;
      list.push({
        x: Math.cos(theta) * radius,
        y: y * scale,
        z: Math.sin(theta) * radius,
      });
    }
    return list;
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    var nextW = Math.max(1, Math.floor(rect.width));
    var nextH = Math.max(1, Math.floor(rect.height));
    var count = pointCount();
    var rings = ringCount();
    if (
      nextW === width &&
      nextH === height &&
      points.length === count &&
      ringParticles.length === rings
    ) {
      return;
    }
    width = nextW;
    height = nextH;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    points = fibonacciSphere(count, 1);
    shellPoints = [];
    ringParticles = [];
    var ringTilt = 1.05;
    for (var i = 0; i < rings; i++) {
      var angle = (i / rings) * Math.PI * 2;
      var rad = 1.24;
      var x = Math.cos(angle) * rad;
      var z = Math.sin(angle) * rad;
      var y2 = -z * Math.sin(ringTilt);
      var z2 = z * Math.cos(ringTilt);
      ringParticles.push({ x: x, y: y2, z: z2, kind: "ring" });
    }
    var neighbors = points.map(function () {
      return [];
    });
    wireLinks = [];
    for (var i = 0; i < points.length; i++) {
      var nearest = [];
      for (var j = 0; j < points.length; j++) {
        if (i === j) continue;
        var dx = points[i].x - points[j].x;
        var dy = points[i].y - points[j].y;
        var dz = points[i].z - points[j].z;
        nearest.push({ j: j, d: dx * dx + dy * dy + dz * dz });
      }
      nearest.sort(function (a, b) {
        return a.d - b.d;
      });
      nearest.slice(0, 2).forEach(function (n) {
        var a = Math.min(i, n.j);
        var b = Math.max(i, n.j);
        var key = a + ":" + b;
        if (wireLinks.indexOf(key) !== -1) return;
        wireLinks.push(key);
        neighbors[a].push(b);
        neighbors[b].push(a);
      });
    }
    var order = points.map(function (p, index) {
      return { i: index, y: p.y, x: p.x };
    });
    order.sort(function (a, b) {
      return a.y - b.y;
    });
    var xPref = [0.35, -0.6, 0.05, 0.7, -0.25];
    flowChains = [];
    for (var k = 0; k < 5; k++) {
      var bandStart = Math.floor((k * order.length) / 5);
      var bandEnd = Math.max(bandStart + 1, Math.floor(((k + 1) * order.length) / 5));
      var band = order.slice(bandStart, bandEnd);
      var goal = xPref[k];
      band.sort(function (a, b) {
        return Math.abs(a.x - goal) - Math.abs(b.x - goal);
      });
      var fromId = band[0].i;
      var firstHop = neighbors[fromId][0];
      if (firstHop == null) continue;
      var chain = [fromId, firstHop];
      var seen = {};
      seen[fromId] = true;
      seen[firstHop] = true;
      var prevId = fromId;
      var currentId = firstHop;
      for (var step = 0; step < 10; step++) {
        var options = neighbors[currentId].filter(function (id) {
          return !seen[id];
        });
        if (!options.length) break;
        var ox = points[currentId].x - points[prevId].x;
        var oy = points[currentId].y - points[prevId].y;
        var oz = points[currentId].z - points[prevId].z;
        var bestId = options[0];
        var bestScore = -Infinity;
        options.forEach(function (id) {
          var score =
            (points[id].x - points[currentId].x) * ox +
            (points[id].y - points[currentId].y) * oy +
            (points[id].z - points[currentId].z) * oz;
          if (score > bestScore) {
            bestScore = score;
            bestId = id;
          }
        });
        seen[bestId] = true;
        chain.push(bestId);
        prevId = currentId;
        currentId = bestId;
      }
      flowChains.push({ ids: chain, seed: (k * 0.19 + 0.08) % 1 });
    }
    pulseEdges = [];
    var step = Math.max(1, Math.floor(points.length / 6));
    for (var p = 0; p < points.length && pulseEdges.length < 6; p += step) {
      var best = -1;
      var bestDist = Infinity;
      for (var q = 0; q < points.length; q++) {
        if (p === q) continue;
        var ex = points[p].x - points[q].x;
        var ey = points[p].y - points[q].y;
        var ez = points[p].z - points[q].z;
        var edgeDist = ex * ex + ey * ey + ez * ez;
        if (edgeDist < bestDist) {
          bestDist = edgeDist;
          best = q;
        }
      }
      if (best >= 0) pulseEdges.push([p, best]);
    }
    if (!rafId) renderFrame();
  }

  function project(p, rx, ry, rz) {
    var x = p.x * Math.cos(ry) - p.z * Math.sin(ry);
    var z = p.x * Math.sin(ry) + p.z * Math.cos(ry);
    var y = p.y * Math.cos(rx) - z * Math.sin(rx);
    z = p.y * Math.sin(rx) + z * Math.cos(rx);
    var xx = x * Math.cos(rz) - y * Math.sin(rz);
    var yy = x * Math.sin(rz) + y * Math.cos(rz);
    var perspective = 3.3 / (3.3 - z * 0.47);
    var span = Math.min(width * 0.29, height * 0.38);
    return {
      x: width / 2 + xx * span * perspective,
      y: height / 2 + yy * span * perspective,
      z: z,
      perspective: perspective,
    };
  }

  function ringPath(tilt) {
    var path = [];
    var steps = 72;
    for (var i = 0; i <= steps; i++) {
      var angle = (i / steps) * Math.PI * 2;
      var x = Math.cos(angle) * 0.98;
      var y = 0;
      var z = Math.sin(angle) * 0.98;
      var y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
      var z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
      path.push({ x: x, y: y2, z: z2 });
    }
    return path;
  }

  function strokeRing(path, rx, ry, rz) {
    var drawn = path.map(function (p) {
      return project(p, rx, ry, rz);
    });
    for (var i = 1; i < drawn.length; i++) {
      var a = drawn[i - 1];
      var b = drawn[i];
      var depth = (a.z + b.z) / 2;
      ctx.strokeStyle = "rgba(126,226,214," + Math.max(0.04, 0.07 + depth * 0.14) + ")";
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }

  function labelConnector(label, canvasRect, center, sphereRx, sphereRy) {
    var rect = label.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    var left = rect.left - canvasRect.left;
    var top = rect.top - canvasRect.top;
    var right = left + rect.width;
    var bottom = top + rect.height;
    var dx = (left + right) / 2 - center.x;
    var dy = (top + bottom) / 2 - center.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 1) return null;
    var ux = dx / dist;
    var uy = dy / dist;
    var edge = 1 / Math.sqrt((ux / sphereRx) * (ux / sphereRx) + (uy / sphereRy) * (uy / sphereRy));
    var hits = [];
    if (Math.abs(ux) > 0.0001) {
      [left, right].forEach(function (x) {
        var t = (x - center.x) / ux;
        var y = center.y + uy * t;
        if (t > 0 && y >= top - 0.5 && y <= bottom + 0.5) hits.push(t);
      });
    }
    if (Math.abs(uy) > 0.0001) {
      [top, bottom].forEach(function (y) {
        var t = (y - center.y) / uy;
        var x = center.x + ux * t;
        if (t > 0 && x >= left - 0.5 && x <= right + 0.5) hits.push(t);
      });
    }
    if (!hits.length) return null;
    var entry = Math.min.apply(null, hits);
    if (entry < edge * 0.96 + 8) return null;
    var endT = entry - 6;
    if (endT <= edge * 0.94) return null;
    return {
      x0: center.x + ux * edge * 0.94,
      y0: center.y + uy * edge * 0.94,
      x1: center.x + ux * endT,
      y1: center.y + uy * endT,
    };
  }

  var orbitRings = [ringPath(0), ringPath(1.05), ringPath(-0.72)];

  function flowPoint(x0, y0, x1, y1, u) {
    return {
      x: x0 + (x1 - x0) * u,
      y: y0 + (y1 - y0) * u,
    };
  }

  function drawFlowSamples(samples, alpha) {
    if (samples.length < 2) return;
    var tip = samples[samples.length - 1];
    function trace() {
      ctx.beginPath();
      ctx.moveTo(samples[0].x, samples[0].y);
      for (var i = 1; i < samples.length; i++) ctx.lineTo(samples[i].x, samples[i].y);
    }
    var glow = "rgba(" + flowColor.r + "," + flowColor.g + "," + flowColor.b + ",";
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = glow + alpha + ")";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = glow + alpha * 0.65 + ")";
    ctx.lineWidth = 2.6;
    trace();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = glow + alpha + ")";
    ctx.lineWidth = 1.05;
    trace();
    ctx.stroke();
    ctx.shadowBlur = 16;
    ctx.shadowColor = glow + Math.min(1, alpha + 0.15) + ")";
    ctx.fillStyle = glow + Math.min(1, alpha + 0.2) + ")";
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function flowPresence(t) {
    var edge = 0.2;
    var amount = t < edge ? t / edge : t > 1 - edge ? (1 - t) / edge : 1;
    amount = Math.max(0, Math.min(1, amount));
    return amount * amount * (3 - 2 * amount);
  }

  function drawFlow(x0, y0, x1, y1, t, alpha, span) {
    var tail = Math.max(0, t - (span || 0.22));
    drawFlowSamples([flowPoint(x0, y0, x1, y1, tail), flowPoint(x0, y0, x1, y1, t)], alpha);
  }

  function flowChainSamples(pts, t) {
    var lengths = [];
    var total = 0;
    for (var i = 1; i < pts.length; i++) {
      var len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      lengths.push(len);
      total += len;
    }
    if (total < 2) return [];
    function at(dist) {
      var acc = 0;
      for (var i = 0; i < lengths.length; i++) {
        if (acc + lengths[i] >= dist || i === lengths.length - 1) {
          var u = lengths[i] ? Math.max(0, Math.min(1, (dist - acc) / lengths[i])) : 0;
          return {
            x: pts[i].x + (pts[i + 1].x - pts[i].x) * u,
            y: pts[i].y + (pts[i + 1].y - pts[i].y) * u,
          };
        }
        acc += lengths[i];
      }
      return pts[pts.length - 1];
    }
    var headDist = t * total;
    var tailDist = Math.max(0, headDist - Math.min(total * 0.24, 78));
    var samples = [at(tailDist)];
    var acc = 0;
    for (var n = 0; n < lengths.length; n++) {
      var next = acc + lengths[n];
      if (next > tailDist + 0.5 && next < headDist - 0.5) samples.push(pts[n + 1]);
      acc = next;
    }
    samples.push(at(headDist));
    return samples;
  }

  function outerRingSamples(rx, ry, rz, travel) {
    var steps = 90;
    var tilt = 1.05;
    var rad = 1.244;
    var spinC = Math.cos(ringSpin);
    var spinS = Math.sin(ringSpin);
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var angle = (i / steps) * Math.PI * 2;
      var x = Math.cos(angle) * rad;
      var z = Math.sin(angle) * rad;
      var y2 = -z * Math.sin(tilt);
      var z2 = z * Math.cos(tilt);
      pts.push(project({
        x: x * spinC - z2 * spinS,
        y: y2,
        z: x * spinS + z2 * spinC,
      }, rx, ry, rz));
    }
    var lengths = [];
    var total = 0;
    for (var n = 1; n < pts.length; n++) {
      var len = Math.hypot(pts[n].x - pts[n - 1].x, pts[n].y - pts[n - 1].y);
      lengths.push(len);
      total += len;
    }
    if (total < 8) return [];
    function at(dist) {
      dist = ((dist % total) + total) % total;
      var acc = 0;
      for (var i = 0; i < lengths.length; i++) {
        if (acc + lengths[i] >= dist || i === lengths.length - 1) {
          var u = lengths[i] ? (dist - acc) / lengths[i] : 0;
          var a = pts[i];
          var b = pts[i + 1];
          return {
            x: a.x + (b.x - a.x) * u,
            y: a.y + (b.y - a.y) * u,
            z: a.z + (b.z - a.z) * u,
          };
        }
        acc += lengths[i];
      }
      return pts[0];
    }
    var head = (((travel % 1) + 1) % 1) * total;
    var span = Math.min(40, total * 0.06);
    var samples = [];
    for (var s = 0; s <= 7; s++) samples.push(at(head - span + span * (s / 7)));
    return samples;
  }

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);
    if (!width || !height) return;
    var moving = !reduceMotion && heroVisible && pageVisible;
    if (moving) {
      rotation += 0.0027;
      ringSpin += 0.0046;
      motionTime += 0.016;
    }
    var tiltX = allowTilt && !reduceMotion ? pointer.y * 0.11 : 0;
    var tiltY = allowTilt && !reduceMotion ? pointer.x * 0.13 : 0;
    var rx = 0.3 + tiltX;
    var ry = rotation + tiltY;
    var rz = -0.18;
    var center = project({ x: 0, y: 0, z: 0 }, rx, ry, rz);
    var sphereRx = Math.min(width * 0.29, height * 0.38);
    var sphereRy = sphereRx;
    var shadowY = Math.min(height - 22, center.y + sphereRy * 1.14);
    var shadowRx = sphereRx * 1.08;
    var shadowRy = Math.max(22, sphereRy * 0.28);
    var shadow = ctx.createRadialGradient(center.x, shadowY, shadowRx * 0.02, center.x, shadowY, shadowRx);
    shadow.addColorStop(0, "rgba(0,4,10,0.28)");
    shadow.addColorStop(0.42, "rgba(0,6,12,0.14)");
    shadow.addColorStop(1, "rgba(0,6,12,0)");
    ctx.save();
    ctx.shadowColor = "rgba(0,4,10,0.55)";
    ctx.shadowBlur = Math.max(28, sphereRx * 0.22);
    ctx.beginPath();
    ctx.ellipse(center.x, shadowY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = shadow;
    ctx.fill();
    ctx.restore();
    var lit = ctx.createRadialGradient(
      center.x - sphereRx * 0.32,
      center.y - sphereRy * 0.36,
      sphereRx * 0.05,
      center.x,
      center.y,
      Math.max(sphereRx, sphereRy)
    );
    lit.addColorStop(0, "rgba(214,255,248,0.55)");
    lit.addColorStop(0.24, "rgba(96,224,212,0.32)");
    lit.addColorStop(0.58, "rgba(24,98,114,0.24)");
    lit.addColorStop(0.86, "rgba(6,24,38,0.36)");
    lit.addColorStop(1, "rgba(3,14,24,0.08)");
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, sphereRx * 0.98, sphereRy * 0.98, 0, 0, Math.PI * 2);
    ctx.fillStyle = lit;
    ctx.fill();
    orbitRings.forEach(function (path) {
      strokeRing(path, rx, ry, rz);
    });
    var cloud = ringParticles.map(function (p) {
      var x = p.x;
      var z = p.z;
      if (p.kind === "ring") {
        var c = Math.cos(ringSpin);
        var s = Math.sin(ringSpin);
        x = p.x * c - p.z * s;
        z = p.x * s + p.z * c;
      }
      var view = project({ x: x, y: p.y, z: z }, rx, ry, rz);
      view.kind = p.kind;
      return view;
    });
    cloud.sort(function (a, b) {
      return a.z - b.z;
    });
    function stampDot(x, y, alpha, color) {
      ctx.beginPath();
      ctx.arc(Math.round(x) + 0.5, Math.round(y) + 0.5, 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + color + "," + alpha + ")";
      ctx.fill();
    }
    cloud.forEach(function (p) {
      var depth = Math.max(0, Math.min(1, (p.z + 1) / 2));
      stampDot(p.x, p.y, 0.78 + depth * 0.16, "186,255,244");
    });
    var projected = points.map(function (p) {
      return project(p, rx, ry, rz);
    });
    wireLinks.forEach(function (link) {
      var ids = link.split(":").map(Number);
      var a = projected[ids[0]];
      var b = projected[ids[1]];
      var alpha = Math.max(0.08, 0.28 + (a.z + b.z) * 0.12);
      ctx.strokeStyle = "rgba(98,220,211," + alpha + ")";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });
    projected.forEach(function (p) {
      var depth = Math.max(0, Math.min(1, (p.z + 1) / 2));
      var alpha = 0.78 + depth * 0.16;
      stampDot(p.x, p.y, alpha, "107,214,207");
    });
    if (moving) {
      flowChains.forEach(function (chain) {
        var chainPoints = chain.ids.map(function (id) {
          return projected[id];
        });
        var depthZ = 0;
        chainPoints.forEach(function (p) {
          depthZ += p.z;
        });
        depthZ /= chainPoints.length || 1;
        var depthFade = Math.max(0, Math.min(1, (depthZ + 0.85) / 0.7));
        depthFade = depthFade * depthFade * (3 - 2 * depthFade);
        var travel = (motionTime * 0.09 + chain.seed) % 1;
        var presence = depthFade * flowPresence(travel);
        if (presence < 0.04) return;
        var depth = (0.78 + Math.max(0, depthZ) * 0.22) * presence;
        drawFlowSamples(flowChainSamples(chainPoints, travel), depth);
      });
      var band = outerRingSamples(rx, ry, rz, motionTime * 0.08);
      if (band.length >= 2) {
        var bandZ = 0;
        band.forEach(function (p) { bandZ += p.z; });
        bandZ /= band.length;
        var bandFade = Math.max(0, Math.min(1, (bandZ + 0.45) / 0.85));
        bandFade = bandFade * bandFade * (3 - 2 * bandFade);
        if (bandFade >= 0.04) {
          drawFlowSamples(band, (0.7 + Math.max(0, bandZ) * 0.3) * bandFade);
        }
      }
    }
    var breathe = moving ? (Math.sin(motionTime * 1.4) + 1) / 2 : 0;
    var canvasRect = canvas.getBoundingClientRect();
    labelNodes.forEach(function (label, index) {
      if (!label) return;
      var line = labelConnector(label, canvasRect, center, sphereRx, sphereRy);
      if (!line) return;
      var tone = labelFlowColors[index];
      var toneCss = "rgba(" + tone.r + "," + tone.g + "," + tone.b + ",";
      var grad = ctx.createLinearGradient(line.x0, line.y0, line.x1, line.y1);
      grad.addColorStop(0, toneCss + "0.12)");
      grad.addColorStop(1, toneCss + "0.9)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(line.x0, line.y0);
      ctx.lineTo(line.x1, line.y1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(line.x1, line.y1, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = toneCss + "0.95)";
      ctx.shadowColor = toneCss + "0.9)";
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
      if (moving) {
        var outTravel = (motionTime * 0.075 + index * 0.33) % 1;
        var startX = center.x + (line.x1 - center.x) * 0.28;
        var startY = center.y + (line.y1 - center.y) * 0.28;
        drawFlow(startX, startY, line.x1, line.y1, outTravel, 0.95 * flowPresence(outTravel), 0.28);
      }
    });
    var halo = Math.max(28, width * 0.09) * (1 + breathe * 0.08);
    ctx.beginPath();
    ctx.arc(center.x, center.y, halo, 0, Math.PI * 2);
    var glow = ctx.createRadialGradient(center.x, center.y, 2, center.x, center.y, halo);
    glow.addColorStop(0, "rgba(184,255,242," + (0.5 + breathe * 0.22) + ")");
    glow.addColorStop(0.28, "rgba(80,214,204," + (0.28 + breathe * 0.12) + ")");
    glow.addColorStop(1, "rgba(25,91,112,0)");
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(center.x, center.y, Math.max(18, width * 0.055) * (1.15 + breathe * 0.12), 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(144,245,224," + (0.28 + breathe * 0.28) + ")";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(center.x, center.y, Math.max(14, width * 0.043), 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "rgba(184,255,242," + (0.82 + breathe * 0.18) + ")";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    if (centerMark.complete && centerMark.naturalWidth) {
      var coreR = Math.max(14, width * 0.043);
      var markW = coreR * 1.55;
      var markH = markW * (centerMark.naturalHeight / centerMark.naturalWidth);
      ctx.drawImage(centerMark, center.x - markW / 2, center.y - markH / 2, markW, markH);
    }
  }

  function shouldRun() {
    return !reduceMotion && heroVisible && pageVisible;
  }

  function loop() {
    renderFrame();
    if (shouldRun()) rafId = requestAnimationFrame(loop);
    else rafId = 0;
  }

  function kick() {
    if (rafId || !shouldRun()) return;
    rafId = requestAnimationFrame(loop);
  }

  if (allowTilt) {
    canvas.addEventListener("pointermove", function (event) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width - 0.5;
      pointer.y = (event.clientY - rect.top) / rect.height - 0.5;
    });
    canvas.addEventListener("pointerleave", function () {
      pointer.x = 0;
      pointer.y = 0;
    });
  }

  if ("IntersectionObserver" in window) {
    var heroObserver = new IntersectionObserver(
      function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) kick();
      },
      { threshold: 0.02 }
    );
    heroObserver.observe(canvas.parentElement || canvas);
  }

  document.addEventListener("visibilitychange", function () {
    pageVisible = !document.hidden;
    if (pageVisible) kick();
  });

  window.addEventListener("resize", resize);
  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(canvas.parentElement || canvas);
  }
  resize();
  if (reduceMotion) renderFrame();
  else kick();
})();
