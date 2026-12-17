(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var menu = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".primary-nav");
  var canvas = document.getElementById("data-sphere");
  var form = document.getElementById("contact-form");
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

  document.querySelectorAll("[data-modal]").forEach(function (button) {
    button.addEventListener("click", function () {
      var dialog = document.getElementById(button.getAttribute("data-modal"));
      if (dialog && dialog.showModal) dialog.showModal();
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach(function (button) {
    button.addEventListener("click", function () {
      var dialog = button.closest("dialog");
      if (dialog) dialog.close();
    });
  });

  document.querySelectorAll("dialog.modal").forEach(function (dialog) {
    dialog.addEventListener("click", function (event) {
      var rect = dialog.getBoundingClientRect();
      var inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) dialog.close();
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

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var note = document.getElementById("form-note");
      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      var email = String(data.get("email") || "").trim();
      var topic = String(data.get("topic") || "").trim();
      var message = String(data.get("message") || "").trim();
      var consent = form.querySelector('[name="consent"]');
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !email || !topic || !message || !consent.checked) {
        note.textContent = "필수 항목을 입력해 주세요.";
        if (!name) form.name.focus();
        else if (!email) form.email.focus();
        else if (!topic) form.topic.focus();
        else if (!message) form.message.focus();
        else consent.focus();
        return;
      }
      if (!emailOk) {
        note.textContent = "이메일 주소를 확인해 주세요.";
        form.email.focus();
        return;
      }

      var subject = "퓨처워크 홈페이지 문의 - " + topic;
      var body =
        "성함: " +
        name +
        "\n이메일: " +
        email +
        "\n문의 분야: " +
        topic +
        "\n\n문의 내용\n" +
        message;
      note.textContent = "이메일 작성창에서 내용을 확인한 뒤 보내기를 완료해 주세요.";
      window.location.href =
        "mailto:help@ftwk.co.kr?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
    });
  }

  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.hidden = true;
    return;
  }

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var width = 0;
  var height = 0;
  var points = [];
  var rotation = 0;
  var pointer = { x: 0, y: 0 };
  var rafId = 0;
  var heroVisible = true;
  var pageVisible = true;

  function pointCount() {
    var viewport = window.innerWidth;
    if (viewport <= 480) return 48;
    if (viewport <= 767) return 72;
    return 128;
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    var nextW = Math.max(1, Math.floor(rect.width));
    var nextH = Math.max(1, Math.floor(rect.height));
    var count = pointCount();
    if (nextW === width && nextH === height && points.length === count) return;
    width = nextW;
    height = nextH;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    points = [];
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < count; i++) {
      var y = 1 - (i / (count - 1)) * 2;
      var radius = Math.sqrt(1 - y * y);
      var theta = golden * i;
      points.push({
        x: Math.cos(theta) * radius,
        y: y,
        z: Math.sin(theta) * radius,
      });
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
    return {
      x: width / 2 + xx * width * 0.29 * perspective,
      y: height / 2 + yy * height * 0.38 * perspective,
      z: z,
      perspective: perspective,
    };
  }

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);
    if (!width || !height) return;
    if (!reduceMotion && heroVisible && pageVisible) rotation += 0.0027;
    var tiltX = allowTilt && !reduceMotion ? pointer.y * 0.11 : 0;
    var tiltY = allowTilt && !reduceMotion ? pointer.x * 0.13 : 0;
    var rx = 0.3 + tiltX;
    var ry = rotation + tiltY;
    var rz = -0.18;
    var projected = points.map(function (p) {
      return project(p, rx, ry, rz);
    });
    var links = [];
    var limit = 2800;
    for (var i = 0; i < projected.length; i++) {
      var nearest = [];
      for (var j = 0; j < projected.length; j++) {
        if (i === j) continue;
        var dx = projected[i].x - projected[j].x;
        var dy = projected[i].y - projected[j].y;
        var dist = dx * dx + dy * dy;
        if (dist < limit) nearest.push({ j: j, d: dist });
      }
      nearest.sort(function (a, b) {
        return a.d - b.d;
      });
      nearest.slice(0, 2).forEach(function (n) {
        var key = Math.min(i, n.j) + ":" + Math.max(i, n.j);
        if (links.indexOf(key) === -1) links.push(key);
      });
    }
    links.forEach(function (link) {
      var ids = link.split(":").map(Number);
      var a = projected[ids[0]];
      var b = projected[ids[1]];
      var alpha = Math.max(0.035, 0.18 + (a.z + b.z) * 0.085);
      ctx.strokeStyle = "rgba(98,220,211," + alpha + ")";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });
    projected.forEach(function (p, index) {
      var alpha = 0.18 + Math.max(0, p.z) * 0.62;
      var r = (p.z > -0.25 ? 1.45 : 0.8) * p.perspective;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle =
        index % 13 === 0
          ? "rgba(159,255,234," + alpha + ")"
          : "rgba(107,214,207," + alpha + ")";
      ctx.fill();
    });
    var center = project({ x: 0, y: 0, z: 0 }, rx, ry, rz);
    ctx.beginPath();
    ctx.arc(center.x, center.y, Math.max(20, width * 0.065), 0, Math.PI * 2);
    var glow = ctx.createRadialGradient(
      center.x,
      center.y,
      2,
      center.x,
      center.y,
      width * 0.12
    );
    glow.addColorStop(0, "rgba(144,255,230,.28)");
    glow.addColorStop(0.34, "rgba(61,203,195,.16)");
    glow.addColorStop(1, "rgba(25,91,112,0)");
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(center.x, center.y, Math.max(14, width * 0.043), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(9,33,47,.8)";
    ctx.fill();
    ctx.strokeStyle = "rgba(144,245,224,.78)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#b8fff0";
    ctx.font = "600 9px Pretendard, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("FW", center.x, center.y);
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
